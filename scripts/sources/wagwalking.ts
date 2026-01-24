import { PlaywrightCrawler, createPlaywrightRouter, type PlaywrightLaunchContext, type PlaywrightCrawlingContext } from "crawlee";
import { RawBreed } from "./types";

const DIRECTORY_URL = "https://wagwalking.com/breed";

export async function discover() {
  const results: Array<{ name: string; url: string }> = [];
  const router = createPlaywrightRouter();
  router.addDefaultHandler(async ({ page, request, log }) => {
    // Ensure full content loads; scroll and try to expand any lazy lists
    await page.waitForLoadState("domcontentloaded");
    await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});
    for (let i = 0; i < 8; i++) {
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(400);
      // Try to click any 'Load more' buttons if present
      const candidates = await page.$$("button, a");
      for (const el of candidates) {
        const txt = (await el.textContent())?.trim().toLowerCase();
        if (txt && /(load more|show more|more breeds|view more)/i.test(txt)) {
          await el.click().catch(() => {});
          await page.waitForTimeout(600);
        }
      }
    }
    const items = await page.evaluate((directoryUrl: string) => {
      const anchors = Array.from(document.querySelectorAll("a[href*='/breed/']"));
      const out: Array<{ name: string; url: string }> = [];
      const seen = new Set<string>();
      for (const a of anchors) {
        const el = a as HTMLAnchorElement;
        const href = el.getAttribute("href") || "";
        if (!href.includes("/breed/")) continue;
        // Skip generic directory links like '/breed', '/breed?*', '/breed#*'
        try {
          const base = ((globalThis as unknown) as { location?: { origin?: string } }).location?.origin ??
            "https://wagwalking.com";
          const u = new URL(href, base);
          const isDirectoryPath = u.pathname === '/breed' || u.pathname === '/breed/';
          const abs = u.toString();
          if (isDirectoryPath) continue;
          if (abs === directoryUrl) continue;
          if (abs.startsWith(directoryUrl + '?')) continue;
          if (abs.startsWith(directoryUrl + '#')) continue;
          // Skip known non-detail hub pages like '/breed/all-dog-breeds' or similar
          const pathAfter = u.pathname.replace(/^\/breed\/?/, '').toLowerCase();
          if (!pathAfter) continue;
          if (/(^|\b)(all|all-dog-breeds|dog-breeds|all-breeds)(\b|\/|$)/i.test(pathAfter)) continue;
        } catch {}
        if (/\/breed\/?$/i.test(href)) continue;
        let url: string;
        try {
          const base = ((globalThis as unknown) as { location?: { origin?: string } }).location?.origin ??
            "https://wagwalking.com";
          url = new URL(href, base).toString();
        } catch {
          continue;
        }
        if (seen.has(url)) continue;
        seen.add(url);
        const name = (el.textContent || "").replace(/\s+/g, " ").trim();
        if (!name) continue;
        const lower = name.toLowerCase();
        if (lower.includes('all dog breeds')) continue; // skip generic directory chips
        out.push({ name, url });
      }
      return out;
    }, DIRECTORY_URL);
    results.push(...items);
    log.info(`Discovered ${items.length} links from ${request.loadedUrl || request.url}`);
  });

  const blockHeavy = Boolean(process.env.UPDATE_FIELDS && !/images/i.test(process.env.UPDATE_FIELDS));
  const crawler = new PlaywrightCrawler({
    requestHandler: router,
    maxRequestsPerMinute: 120,
    maxConcurrency: 1,
    headless: true,
    useSessionPool: false,
    browserPoolOptions: {
      preLaunchHooks: [async (_pageId: string, launchContext: PlaywrightLaunchContext) => {
        launchContext.launchOptions ??= {};
        const existingArgs = launchContext.launchOptions.args ?? [];
        launchContext.launchOptions.args = [
          ...existingArgs,
          "--disable-background-networking",
          "--disable-renderer-backgrounding",
          "--disable-background-timer-throttling",
        ];
      }],
    },
    preNavigationHooks: [async ({ page }) => {
      if (!blockHeavy) return;
      try {
        await page.route('**/*', (route) => {
          const type = route.request().resourceType();
          if (type === 'image' || type === 'media' || type === 'font') return route.abort();
          return route.continue();
        });
      } catch {}
    }],
  });
  await crawler.run([{ url: DIRECTORY_URL }]);

  // De-duplicate by URL
  const unique = Array.from(new Map(results.map((r) => [r.url, r])).values());
  return unique;
}

async function extractOne({ page, request, log }: PlaywrightCrawlingContext): Promise<RawBreed | null> {
  let output: RawBreed | null = null;
    // In update-mode (we only need text/DOM), block heavy resources to speed up
    try {
      if (process.env.UPDATE_FIELDS && !/images/i.test(process.env.UPDATE_FIELDS)) {
        await page.route("**/*", (route) => {
          const type = route.request().resourceType();
          if (type === "image" || type === "media" || type === "font") return route.abort();
          return route.continue();
        });
      }
    } catch {}
    await page.waitForLoadState("domcontentloaded");

    const hybridOnly = process.env.WAG_ONLY_HYBRID === "1";

    const data = await page.evaluate((onlyHybrid: boolean) => {
      const fields: Record<string, unknown> = {};

      function addField(k?: string | null, v?: unknown) {
        if (!k) return;
        const key = String(k).replace(/\s+/g, " ").trim().toLowerCase();
        if (!key) return;
        if (v == null) return;
        const val = typeof v === "string" ? v.replace(/\s+/g, " ").trim() : v;
        if (val === "") return;
        fields[key] = val;
      }

      function abs(u: string) {
        try {
          const base = ((globalThis as unknown) as { location?: { origin?: string } }).location?.origin;
          return new URL(u, base).toString();
        } catch {
          return u;
        }
      }

      // Try JSON-LD first (skip in hybrid-only mode)
      if (!onlyHybrid) {
        const ld: unknown[] = [];
        document.querySelectorAll("script[type='application/ld+json']").forEach((s) => {
          try {
            const json = JSON.parse(s.textContent || "{}");
            if (Array.isArray(json)) ld.push(...json);
            else ld.push(json);
          } catch {}
        });
        for (const obj of ld) {
          if (obj && typeof obj === "object") {
            const anyObj = obj as Record<string, unknown>;
            if (typeof anyObj.name === "string") addField("name_ld", anyObj.name);
            if (typeof anyObj.alternateName === "string") addField("alternate_name_ld", anyObj.alternateName);
            if (typeof anyObj.description === "string") addField("description_ld", anyObj.description);
          }
        }
      }

      const original_name =
        (document.querySelector("h1")?.textContent || "").replace(/\s+/g, " ").trim() ||
        (fields["name_ld"] as string | undefined) || "";

      const imageCandidates = onlyHybrid ? [] : Array.from(
        document.querySelectorAll(
          "meta[property='og:image'][content], article img[src], main article img[src], img[srcset]",
        ),
      )
        .map((el) => {
          const metaContent = (el as HTMLMetaElement).content;
          const src = (el as HTMLImageElement).getAttribute?.("src");
          const srcset = (el as HTMLImageElement).getAttribute?.("srcset") || "";
          const firstSrcset = srcset.split(/\s|,/)[0] || "";
          return (metaContent || src || firstSrcset || "").trim();
        })
        .filter(Boolean)
        .map(abs);
      const images = imageCandidates.filter((u) => {
        if (u.startsWith("data:")) return false;
        if (/\.(svg)(\?|$)/i.test(u)) return false;
        if (/\b(icon|logo)\b/i.test(u)) return false;
        return /\.(jpe?g|png|webp)(\?|$)/i.test(u);
      });
      // Explicit overview block
      if (!onlyHybrid) {
        const overviewText = (document.querySelector('.overview .rich-text')?.textContent || '')
          .replace(/\s+/g, ' ').trim();
        if (overviewText) addField('breed overview', overviewText);
      }

      // dl/dt/dd pattern
      if (!onlyHybrid) document.querySelectorAll("dl").forEach((dl) => {
        const dts = Array.from(dl.querySelectorAll("dt"));
        const dds = Array.from(dl.querySelectorAll("dd"));
        if (dts.length && dds.length && dts.length === dds.length) {
          for (let i = 0; i < dts.length; i++) {
            const k = (dts[i].textContent || "").replace(/\s+/g, " ").trim();
            const v = (dds[i].textContent || "").replace(/\s+/g, " ").trim();
            addField(k, v);
          }
        }
      });

      // tables with two columns
      if (!onlyHybrid) document.querySelectorAll("table").forEach((t) => {
        const rows = Array.from(t.querySelectorAll("tr"));
        rows.forEach((tr) => {
          const cells = Array.from(tr.querySelectorAll("th,td"));
          if (cells.length === 2) {
            const k = (cells[0].textContent || "").replace(/\s+/g, " ").trim();
            const v = (cells[1].textContent || "").replace(/\s+/g, " ").trim();
            addField(k, v);
          }
        });
      });

      // list items with label: value
      if (!onlyHybrid) document.querySelectorAll("li").forEach((li) => {
        const txt = (li.textContent || "").replace(/\s+/g, " ").trim();
        const m = txt.match(/^(.*?):\s*(.*)$/);
        if (m && m[1] && m[2] && m[1].length < 40) {
          addField(m[1], m[2]);
        }
        const strong = li.querySelector("strong, b");
        if (strong) {
          const k = (strong.textContent || "").replace(/\s+/g, " ").trim();
          const v = txt.replace(k, "").replace(/^[:\s-]+/, "").trim();
          if (k && v) addField(k, v);
        }
      });

      // Eye/Nose color possibilities blocks
      const titles = onlyHybrid ? [] : Array.from(document.querySelectorAll(".section-title"));
      function readChips(sectionEl: Element): string[] {
        const container = sectionEl.closest(".section");
        if (!container) return [];
        return Array.from(container.querySelectorAll(".section-col > div"))
          .map((d) => (d.textContent || "").replace(/\s+/g, " ").trim())
          .filter(Boolean);
      }
      const eyeTitle = titles.find((el) => /eye color possibilities/i.test(el.textContent || ""));
      if (eyeTitle) {
        const items = readChips(eyeTitle);
        if (items.length) addField("eye colors", Array.from(new Set(items)));
      }
      const noseTitle = titles.find((el) => /nose color possibilities/i.test(el.textContent || ""));
      if (noseTitle) {
        const items = readChips(noseTitle);
        if (items.length) addField("nose colors", Array.from(new Set(items)));
      }

      const coatColorTitle = titles.find((el) => /coat color possibilities/i.test(el.textContent || ""));
      if (coatColorTitle) {
        const chips = readChips(coatColorTitle);
        if (chips.length) addField("coat colors", Array.from(new Set(chips)));
      }

      // Coat properties via class markers and descriptive text
      const coatTexturePin = document.querySelector(".coat-texture-pin");
      if (coatTexturePin) {
        const cls = coatTexturePin.className || "";
        const m2 = cls.match(/coat-texture-(straight|wavy|curly)/i);
        if (m2) addField("coat texture", m2[1]);
      }

      // Brushes and brushing frequency
      const brushesTitle = titles.find((el) => /brushes for/i.test(el.textContent || ""));
      if (brushesTitle) {
        const names = Array.from((brushesTitle.parentElement || document).querySelectorAll(".tool-name"))
          .map((n) => (n.textContent || "").replace(/\s+/g, " ").trim())
          .filter(Boolean);
        if (names.length) addField("brushes", Array.from(new Set(names)));
      }
      const freqTitle = titles.find((el) => /brushing frequency/i.test(el.textContent || ""));
      if (freqTitle) {
        const pin = (freqTitle.parentElement || document).querySelector(
          ".icon-pin-weekly, .icon-pin-daily, .icon-pin-monthly",
        );
        if (pin) {
          const cls = (pin as HTMLElement).className || "";
          const freq = cls.match(/icon-pin-(weekly|daily|monthly)/i)?.[1];
          if (freq) addField("brushing frequency", freq);
        }
      }

      // Sliders (Coat Length / Density): map pin position (1-5) to nearest label
      function readSlider(sectionTitleRe: RegExp, fieldKey: string) {
        const title = titles.find((el) => sectionTitleRe.test(el.textContent || ""));
        if (!title) return;
        const container = title.closest(".section");
        if (!container) return;
        const pin = container.querySelector(".slider-bar .icon-pin[class*='icon-pin-']");
        const tags = Array.from(container.querySelectorAll(".slider-bar .description .tag"))
          .map((t) => (t.textContent || "").replace(/\s+/g, " ").trim())
          .filter(Boolean);
        const m = (pin?.className || "").match(/icon-pin-(\d)/);
        const pos = m ? parseInt(m[1]!, 10) : 3; // 1..5
        if (!tags.length) return;
        const idx = Math.max(0, Math.min(tags.length - 1, Math.round((pos - 1) * (tags.length - 1) / 4)));
        addField(fieldKey, tags[idx].toLowerCase());
      }
      if (!onlyHybrid) {
        readSlider(/coat length/i, "coat length");
        readSlider(/coat density/i, "coat density");
      }

      // Temperament section content (use the article section header + rich-text)
      if (!onlyHybrid) {
        const tempH3 = Array.from(document.querySelectorAll('h3.breed-article-section-title'))
          .find((h) => /temperament/i.test(h.textContent || ''));
        if (tempH3) {
          const container = (tempH3.closest('.content-block') || tempH3.parentElement || document) as Element;
          const rich = (container.querySelector('.rich-text')?.textContent || '')
            .replace(/\s+/g, ' ').trim();
          if (rich) addField('temperament', rich);
        }
      }
      // Breed history rich text
      if (!onlyHybrid) {
        const historyText = (document.querySelector('#breed-history-section .rich-text')?.textContent || '')
          .replace(/\s+/g, ' ').trim();
        if (historyText) addField('breed history', historyText);
      }
      // Breed appearance rich text
      if (!onlyHybrid) {
        const appearanceText = (document.querySelector('#breed-appearance-section .rich-text')?.textContent || '')
          .replace(/\s+/g, ' ').trim();
        if (appearanceText) addField('breed appearance', appearanceText);
      }

      // Activity group (level + mileage/week + minutes/day)
      if (!onlyHybrid) {
        const activityTitle = titles.find((el) => /activity level/i.test(el.textContent || ""));
        if (activityTitle) {
          const sec = activityTitle.closest(".col") || activityTitle.parentElement;
          const pinClass = sec?.querySelector(".slider-bar .icon-pin")?.className || "";
          const level = pinClass.match(/icon-pin-(low|medium|high)/i)?.[1] || undefined;
          if (level) addField("activity level", level);
        }
        const walkTitle = titles.find((el) => /rec\.\s*walk mileage per week/i.test(el.textContent || ""));
        if (walkTitle) {
          const val = (walkTitle.parentElement || document).querySelector(".item-title")?.textContent || "";
          addField("rec walk mileage per week", val);
        }
        const minutesTitle = titles.find((el) => /minutes of activity per day/i.test(el.textContent || ""));
        if (minutesTitle) {
          const val = (minutesTitle.parentElement || document).querySelector(".item-title")?.textContent || "";
          addField("minutes of activity per day", val);
        }
        // Activity requirements long text
        const activityReqHeader = Array.from(document.querySelectorAll('#breed-activity-section .breed-article-section-title'))
          .find((h) => /activity requirements/i.test(h.textContent || ''));
        if (activityReqHeader) {
          const block = activityReqHeader.closest('.content-block') || activityReqHeader.parentElement;
          const rich = (block?.querySelector('.rich-text')?.textContent || '').replace(/\s+/g, ' ').trim();
          if (rich) addField('activity requirements', rich);
        }
      }

      // Similar Maintenance and Similarly Sized (scope strictly to each section)
      function extractSimilar(sectionTitleRe: RegExp, outKey: string) {
        const header = Array.from(document.querySelectorAll('h3.breed-article-section-title')).find((h) =>
          sectionTitleRe.test((h.textContent || '').trim())
        );
        if (!header) return;
        // Find the first slider/list that follows this specific header
        let probe: Element | null = header.nextElementSibling;
        let listScope: Element | null = null;
        while (probe) {
          // Stop if we reached another section header at same level
          if ((probe as HTMLElement).matches && (probe as HTMLElement).matches('h2, h3')) break;
          const slides = probe.querySelector?.('.slides.js_slides');
          if (slides) { listScope = slides; break; }
          probe = probe.nextElementSibling;
        }
        if (!listScope) {
          const section = (header.closest('.breed-section') as HTMLElement) || (header.parentElement as HTMLElement);
          listScope = section?.querySelector?.('.slides.js_slides') || null;
        }
        if (!listScope) return;
        const items = Array.from(listScope.querySelectorAll('li.breed-block')) as HTMLElement[];
        const byName = new Map<string, { name: string; similarity?: number }>();
        for (const li of items) {
          const name = (li.querySelector('.breed-name')?.textContent || '').replace(/\s+/g, ' ').trim();
          const simText = (li.querySelector('.similar-score')?.textContent || '').replace(/\s+/g, ' ').trim();
          const simMatch = simText.match(/(\d+)\s*%/);
          const similarity = simMatch ? Number(simMatch[1]) : undefined;
          if (!name) continue;
          const key = name.toLowerCase();
          if (!byName.has(key)) byName.set(key, { name, similarity });
        }
        const arr = Array.from(byName.values());
        if (arr.length) addField(outKey, arr);
      }
      extractSimilar(/similar maintenance breeds/i, 'similar maintenance breeds');
      extractSimilar(/similarly sized breeds/i, 'similarly sized breeds');

      // Header details
      const details = Array.from(document.querySelectorAll(".detail-row .detail-container .detail-text"))
        .map((n) => (n.textContent || "").replace(/\s+/g, " ").trim());
      if (details[0]) addField("weight range", details[0]);
      if (details[1]) addField("height range", details[1]);
      if (details[2]) addField("origin regions", details[2]);

      // Highlights
      document.querySelectorAll(".highlights .highlights-col").forEach((col) => {
        const label = (col.querySelector(".highlights-icon-label")?.textContent || "").trim().toLowerCase();
        const value = (col.querySelector(".highlights-title")?.textContent || "").replace(/\s+/g, " ").trim();
        if (label && value) addField(label, value);
      });

      // Growth tables under Height & Weight
      const hwHeader = Array.from(document.querySelectorAll("h3.breed-article-section-title")).find((h) =>
        /height\s*&\s*weight/i.test(h.textContent || ""),
      );
      if (hwHeader) {
        const sections = Array.from((hwHeader.parentElement || document).querySelectorAll(".section-title"));
        const stages: Array<{ stage: string; male: string; female: string }> = [];
        sections.forEach((st) => {
          const title = (st.textContent || "").trim();
          if (!title) return;
          const block = st.closest(".col") || st.parentElement;
          if (!block) return;
          const male = (block.querySelector("[alt*='Male']")?.parentElement?.textContent || "").replace(/\s+/g, " ").trim();
          const female = (block.querySelector("[alt*='Female']")?.parentElement?.textContent || "").replace(/\s+/g, " ").trim();
          if (male || female) stages.push({ stage: title, male, female });
        });
        if (stages.length) addField("growth_by_month", stages);
      }
      // Food consumption (cups per day)
      const cupsEl = Array.from(document.querySelectorAll(".item-title")).find((el) => /cups/i.test(el.textContent || ""));
      if (cupsEl) addField("food consumption", (cupsEl.textContent || "").replace(/\s+/g, " ").trim());

      // icon-driven facts (lifespan, energy, trainability, friendliness, grooming, shedding)
      const iconMap: Record<string, string> = {
        lifespan: "icon-lifespan",
        energy: "icon-energy",
        trainability: "icon-trainability",
        friendliness: "icon-friendliness",
        grooming: "icon-grooming",
        shedding: "icon-shedding",
      };

      Object.entries(iconMap).forEach(([key, token]) => {
        const el = document.querySelector(`img[src*='${token}']`);
        if (!el) return;
        const container = (el.closest("li,div,section,article") as HTMLElement) || (el.parentElement as HTMLElement);
        if (!container) return;
        const txt = (container.textContent || "").replace(/\s+/g, " ").trim();
        if (!txt) return;
        // Try to trim the label from the text
        const cleaned = txt.replace(new RegExp(`^${key}[:\s-]*`, "i"), "").trim();
        const val = cleaned.split(" ").slice(0, 8).join(" "); // keep it short
        if (val) addField(key, val);
      });

      // specific key pull from common labels if present
      const labelSelectors = [
        "lifespan",
        "life span",
        "life expectancy",
        "weight",
        "height",
        "energy",
        "friendliness",
        "trainability",
        "grooming",
        "shedding",
        "eye color",
        "eye colours",
        "nose color",
        "coat color",
        "coat colours",
        "coat length",
        "coat density",
        "coat texture",
        "brushing frequency",
        "brushes",
        "temperament",
        "activity level",
        "recommended walking mileage per week",
        "minutes of activity per day",
        "food consumption",
        "country of origin",
      ];
      const textNodes = Array.from(document.querySelectorAll("*:not(script):not(style)"))
        .slice(0, 2000)
        .map((el) => (el.textContent || "").replace(/\s+/g, " ").trim())
        .filter(Boolean);
      for (const label of labelSelectors) {
        const hit = textNodes.find((t) => t.toLowerCase().startsWith(label + ":"));
        if (hit) {
          const val = hit.slice(label.length + 1).trim();
          addField(label, val);
        }
      }

      // Food section (cups per day, daily cost, monthly cost)
      try {
        const foodSec = document.querySelector('#breed-food-section.food-section.breed-section') as HTMLElement | null
          || document.querySelector('.food-section.breed-section') as HTMLElement | null;
        if (foodSec) {
          const map: Record<string, string> = {};
          const cols = Array.from(foodSec.querySelectorAll('.col')) as HTMLElement[];
          for (const col of cols) {
            const title = (col.querySelector('.section-title')?.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
            const value = (col.querySelector('.item-title')?.textContent || '').replace(/\s+/g, ' ').trim();
            if (!title || !value) continue;
            if (/cups per day/i.test(title)) map['cups_per_day'] = value;
            else if (/daily cost/i.test(title)) map['daily_cost'] = value;
            else if (/monthly cost/i.test(title)) map['monthly_cost'] = value;
          }
          if (Object.keys(map).length) addField('food', map);
        }
      } catch {}

      // Health risks: scoped map of overview and subheadings inside the risks section
      let healthRisksSection: HTMLElement | null = null;
      try {
        const riskHeader = Array.from(document.querySelectorAll('h2, h3, h4')).find((h) => /health risks?/i.test((h.textContent || '').trim()));
        if (riskHeader) {
          healthRisksSection = (riskHeader.closest('.breed-section') as HTMLElement) || (riskHeader.parentElement as HTMLElement) || null;
          const risks: Record<string, string> = {};
          if (healthRisksSection) {
            // Overview: gather first rich-text or paragraphs until next heading
            let overview = '';
            let sib: Element | null = riskHeader.nextElementSibling;
            let steps = 0;
            while (sib && steps < 6) {
              if ((sib as HTMLElement).matches && (sib as HTMLElement).matches('h2, h3, h4, h5, h6')) break;
              if (sib.matches && sib.matches('.rich-text, p')) {
                const t = (sib.textContent || '').replace(/\s+/g, ' ').trim();
                if (t) overview += (overview ? ' ' : '') + t;
              }
              sib = sib.nextElementSibling;
              steps++;
            }
            if (overview) risks['overview'] = overview;
            // Sub-risk entries by list items with bold label
            const riskLis = Array.from(healthRisksSection.querySelectorAll('li')) as HTMLElement[];
            for (const li of riskLis) {
              const strong = li.querySelector('strong, b');
              const key = (strong?.textContent || '').replace(/\s+/g, ' ').trim().replace(/:$/, '');
              const full = (li.textContent || '').replace(/\s+/g, ' ').trim();
              const val = strong ? full.replace((strong.textContent || '').trim(), '').replace(/^[:\s-]+/, '').trim() : '';
              if (key && val) risks[key.toLowerCase()] = val;
            }
            // Sub-risk entries by paragraphs with leading bold labels
            const paras = Array.from(healthRisksSection.querySelectorAll('p')) as HTMLElement[];
            for (const pEl of paras) {
              const strong = pEl.querySelector('strong, b');
              if (!strong) continue;
              const label = (strong.textContent || '').replace(/\s+/g, ' ').trim().replace(/:$/, '');
              if (!label) continue;
              const full = (pEl.textContent || '').replace(/\s+/g, ' ').trim();
              const val = full.replace((strong.textContent || '').trim(), '').replace(/^[:\s-]+/, '').trim();
              if (val) risks[label.toLowerCase()] = val;
            }
            // Fallback: paragraphs with pattern 'Label: text' without bold markup
            const paras2 = Array.from(healthRisksSection.querySelectorAll('p')) as HTMLElement[];
            for (const pEl of paras2) {
              const txt = (pEl.textContent || '').replace(/\s+/g, ' ').trim();
              const m = txt.match(/^([A-Za-z][A-Za-z &\-]{2,60}):\s+(.+)/);
              if (!m) continue;
              const label = m[1].trim();
              const val = m[2].trim();
              if (/^health risks?/i.test(label)) continue;
              const key = label.toLowerCase();
              if (!risks[key] && val) risks[key] = val;
            }
            // Sub-risk entries: headings inside this section (h4/h5)
            const subHeads = Array.from(healthRisksSection.querySelectorAll('h2, h3, h4, h5')) as HTMLElement[];
            for (const sh of subHeads) {
              if (/health risks?/i.test((sh.textContent || '').trim())) continue;
              const key = (sh.textContent || '').replace(/\s+/g, ' ').trim();
              if (!key) continue;
              let txt = '';
              let s: Element | null = sh.nextElementSibling;
              let depth = 0;
              while (s && depth < 8) {
                if ((s as HTMLElement).matches && (s as HTMLElement).matches('h2, h3, h4, h5, h6')) break;
                if (s.matches && s.matches('p, ul, ol, .rich-text')) {
                  const t = (s.textContent || '').replace(/\s+/g, ' ').trim();
                  if (t) txt += (txt ? ' ' : '') + t;
                }
                s = s.nextElementSibling;
                depth++;
              }
              if (txt) risks[key.toLowerCase()] = txt;
            }
          }
          if (Object.keys(risks).length) addField('health risks', risks);
        }
      } catch {}

      // Headed sections: use heading text as field key for the combined paragraph
      const headings = Array.from(document.querySelectorAll("h2, h3"));
      headings.forEach((h) => {
        const k = (h.textContent || "").replace(/\s+/g, " ").trim();
        // Skip headings that live inside the health risks section to avoid duplicating flattened keys
        if (healthRisksSection && (h as HTMLElement).closest('.breed-section') === healthRisksSection) return;
        let sib = h.nextElementSibling;
        const parts: string[] = [];
        let steps = 0;
        while (sib && steps < 5) {
          if (sib.matches("p, ul, ol")) {
            parts.push((sib.textContent || "").replace(/\s+/g, " ").trim());
          }
          if ((sib as HTMLElement).tagName?.match(/^H[1-6]$/)) break;
          sib = sib.nextElementSibling;
          steps++;
        }
        if (!k || !parts.length) return;
        // Special-case: ensure health risks stays as an object map
        if (/^health risks?/i.test(k)) {
          const overview = parts.join(" \n");
          try {
            const existing = (fields["health risks"] as Record<string, unknown> | string | undefined);
            if (existing && typeof existing === 'object') {
              if (!existing.overview && overview) existing.overview = overview;
              fields["health risks"] = existing;
            } else {
              fields["health risks"] = overview ? { overview } : existing;
            }
          } catch {
            fields["health risks"] = { overview: parts.join(" \n") };
          }
          return;
        }
        addField(k, parts.join(" \n"));
      });

      // Similar breeds lists under headings containing 'similar'
      headings
        .filter((h) => /similar/i.test(h.textContent || ""))
        .forEach((h) => {
          const links = Array.from((h.parentElement || document).querySelectorAll("a[href*='/breed/']"))
            .slice(0, 50)
            .map((a) => (a as HTMLAnchorElement).textContent || "")
            .map((t) => t.replace(/\s+/g, " ").trim())
            .filter((t) => t && t.length < 50);
          if (links.length) addField("similar_breeds", Array.from(new Set(links)));
        });

      // Growth tables by month (height/weight)
      if (!onlyHybrid) document.querySelectorAll("table").forEach((t) => {
        const header = Array.from(t.querySelectorAll("th, thead td, thead th")).map((c) =>
          (c.textContent || "").replace(/\s+/g, " ").trim().toLowerCase(),
        );
        if (!header.join(" ").match(/month|age/)) return;
        const rows = Array.from(t.querySelectorAll("tbody tr, tr"));
        const out: Array<Record<string, string>> = [];
        rows.forEach((tr) => {
          const cells = Array.from(tr.querySelectorAll("th,td")).map((c) =>
            (c.textContent || "").replace(/\s+/g, " ").trim(),
          );
          if (cells.length >= 2) {
            const rec: Record<string, string> = {};
            for (let i = 0; i < Math.min(header.length, cells.length); i++) {
              rec[header[i] || `col${i}`] = cells[i];
            }
            out.push(rec);
          }
        });
        if (out.length) addField("growth_by_month", out);
      });

      // Top breeders structured section (preferred)
      try {
        const topContainer = document.querySelector('.container.top-breeders') as HTMLElement | null;
        if (topContainer) {
          const items = Array.from(topContainer.querySelectorAll('.top-breeder')) as HTMLElement[];
          const out: Array<{ name: string; location?: string }> = [];
          for (const el of items) {
            const name = (el.querySelector('.breeder-name')?.textContent || '').replace(/\s+/g, ' ').trim();
            const location = (el.querySelector('.breeder-location')?.textContent || '').replace(/\s+/g, ' ').trim();
            if (name) out.push({ name, location: location || undefined });
          }
          if (out.length) addField('top_breeders', out);
        } else {
          // Fallback: older pages with heading and links
          const breederSection = headings.find((h) => /top breeder/i.test(h.textContent || ""));
          if (breederSection) {
            const names = Array.from((breederSection.parentElement || document).querySelectorAll("a"))
              .map((a) => (a as HTMLAnchorElement).textContent || "")
              .map((t) => t.replace(/\s+/g, " ").trim())
              .filter((t) => /breeder/i.test(t) || (t && t.length < 60));
            if (names.length) addField("top_breeders", Array.from(new Set(names)).map((n) => ({ name: n })));
          }
        }
      } catch {}

      // main text content
      const paragraphs = onlyHybrid ? [] : Array.from(document.querySelectorAll("article p, main article p, main p"))
        .map((p) => (p.textContent || "").replace(/\s+/g, " ").trim())
        .filter((t) => t && t.length > 30);
      const text = paragraphs.join("\n\n");

      // Breed average details: male/female height/weight
      try {
        const avg = document.querySelector('.breed-average-details') as HTMLElement | null;
        if (avg) {
          const genderBlocks = Array.from(avg.querySelectorAll('.gender-details')) as HTMLElement[];
          const out: Record<'male'|'female', { height?: string; weight?: string }> = { male: {}, female: {} };
          for (const block of genderBlocks) {
            const iconEl = block.querySelector('.gender-icon') as HTMLImageElement | null;
            const iconSrc = iconEl?.src || '';
            const alt = (iconEl?.alt || '').toLowerCase();
            let gender: 'male'|'female' = 'male';
            if (/icon-female/i.test(iconSrc) || /\bfemale\b/i.test(alt)) gender = 'female';
            else if (/icon-male/i.test(iconSrc) || /\bmale\b/i.test(alt)) gender = 'male';
            const stats = Array.from(block.querySelectorAll('.gender-stats .gender-stat')) as HTMLElement[];
            for (const s of stats) {
              const raw = (s.textContent || '').replace(/\s+/g, ' ').trim();
              const mH = raw.match(/height:\s*(.*)$/i);
              const mW = raw.match(/weight:\s*(.*)$/i);
              if (mH && mH[1]) out[gender].height = mH[1].trim();
              if (mW && mW[1]) out[gender].weight = mW[1].trim();
            }
          }
          if (out.male.height || out.male.weight || out.female.height || out.female.weight) {
            addField('average size', out);
          }
        }
      } catch {}

      // Size section by ages (6, 12, 18 months etc.) with male/female height/weight
      try {
        const sizeSec = document.querySelector('#breed-size-section.size-section.breed-section') as HTMLElement | null
          || document.querySelector('.size-section.breed-section') as HTMLElement | null;
        if (sizeSec) {
          const rows = Array.from(sizeSec.querySelectorAll('.row > .col')) as HTMLElement[];
          const out: Array<{ age: string; male?: { height?: string; weight?: string }; female?: { height?: string; weight?: string } }> = [];
          for (const col of rows) {
            const age = (col.querySelector('.section-title')?.textContent || '').replace(/\s+/g, ' ').trim();
            if (!age) continue;
            const entry: { age: string; male?: { height?: string; weight?: string }; female?: { height?: string; weight?: string } } = { age };
            const genderBlocks = Array.from(col.querySelectorAll('.gender-details')) as HTMLElement[];
            for (const block of genderBlocks) {
              const iconEl = block.querySelector('.gender-icon') as HTMLImageElement | null;
              const iconSrc = iconEl?.src || '';
              const alt = (iconEl?.alt || '').toLowerCase();
              let gender: 'male'|'female' = 'male';
              if (/icon-female/i.test(iconSrc) || /\bfemale\b/i.test(alt)) gender = 'female';
              else if (/icon-male/i.test(iconSrc) || /\bmale\b/i.test(alt)) gender = 'male';
              const stats: { height?: string; weight?: string } = {};
              Array.from(block.querySelectorAll('.gender-stats .gender-stat')).forEach((s) => {
                const raw = (s.textContent || '').replace(/\s+/g, ' ').trim();
                const mH = raw.match(/height:\s*(.*)$/i);
                const mW = raw.match(/weight:\s*(.*)$/i);
                if (mH && mH[1]) stats.height = mH[1].trim();
                if (mW && mW[1]) stats.weight = mW[1].trim();
              });
              if (gender === 'male') entry.male = stats; else entry.female = stats;
            }
            if (entry.male || entry.female) out.push(entry);
          }
          if (out.length) {
            const prev = (fields['growth_by_month'] as unknown) as Array<unknown> | undefined;
            const merged = Array.isArray(prev) ? [...prev, ...out] : out;
            fields['growth_by_month'] = merged;
          }
        }
      } catch {}

      // Hybrid (mix) parents section: only capture top-level hybrid info, not popularity tiles
      try {
        const hybridSections = Array.from(document.querySelectorAll('.hybrid-section')) as HTMLElement[];
        const nonPopularity = hybridSections.filter((sec) => !sec.closest('.popularity-section'));
        const parents: Array<{ name: string; image?: string; role?: 'primary'|'secondary' }> = [];
        for (const sec of nonPopularity) {
          const names = Array.from(sec.querySelectorAll('.hybrid-name'))
            .map((n) => (n.textContent || '').replace(/\s+/g, ' ').trim())
            .filter(Boolean);
          const imgs = Array.from(sec.querySelectorAll('.hybrid-breed-img'))
            .map((el) => (el.getAttribute('style') || '').match(/background-image:\s*url\(["']?([^"')]+)["']?\)/i)?.[1] || '')
            .filter(Boolean)
            .map(abs);
          if (names.length >= 2) {
            parents.push({ name: names[0], image: imgs[0] || undefined, role: 'primary' });
            parents.push({ name: names[1], image: imgs[1] || undefined, role: 'secondary' });
            break; // only first defining mix-of section
          }
        }
        if (parents.length) addField('mix_of', parents);
      } catch {}

      // Popular hybrids/mixes tiles section (if present)
      try {
        const pop = document.querySelector('.breed-section.popularity-section') as HTMLElement | null;
        if (pop) {
          const tiles = Array.from(pop.querySelectorAll('.similar-hybrids .hybrid-tile')) as HTMLElement[];
          const items: Array<{ name: string; url?: string; parents?: Array<{ name: string; role?: 'primary'|'secondary'; image?: string }> }> = [];
          for (const tile of tiles) {
            const name = (tile.querySelector('.hybrid-name.name')?.textContent || '').replace(/\s+/g, ' ').trim();
            const url = (tile.querySelector('a.hybrid-img, a.hybrid-img-mobile') as HTMLAnchorElement | null)?.href || undefined;
            const sec = tile.querySelector('.hybrid-section') as HTMLElement | null;
            const parents: Array<{ name: string; role?: 'primary'|'secondary'; image?: string }> = [];
            if (sec) {
              const names = Array.from(sec.querySelectorAll('.hybrid-name')).map((n) => (n.textContent || '').replace(/\s+/g, ' ').trim());
              const imgs = Array.from(sec.querySelectorAll('.hybrid-breed-img')).map((el) => (el.getAttribute('style') || '').match(/background-image:\s*url\(["']?([^"')]+)["']?\)/i)?.[1] || '');
              if (names[0]) parents.push({ name: names[0], role: 'primary', image: imgs[0] || undefined });
              if (names[1]) parents.push({ name: names[1], role: 'secondary', image: imgs[1] || undefined });
            }
            if (name) items.push({ name, url, parents: parents.length ? parents : undefined });
          }
          if (items.length) addField('popular_mixes', items);
        }
      } catch {}

      // alt names if available in fields
      const alt_names: string[] | undefined = (() => {
        const candidates = [fields["also known as"], fields["aliases"], fields["other names"]];
        const raw = candidates.find((v) => typeof v === "string" && v.length > 0);
        if (!raw) return undefined;
        return String(raw)
          .split(/,|;|\//)
          .map((s) => s.trim())
          .filter(Boolean);
      })();

      return { original_name, images, fields, text, alt_names };
    }, hybridOnly);

    // Post-process fields into a more organized structure
    const fields = { ...(data.fields || {}) } as Record<string, unknown>;

    // Normalize key to 'breed overview' without altering text content
    const breedName = (data.original_name || "").toLowerCase();
    for (const k of Object.keys(fields)) {
      if (/breed overview/i.test(k)) {
        const val = String(fields[k] || "").replace(/\s{2,}/g, " ").trim();
        fields["breed overview"] = val;
        if (k !== "breed overview") delete fields[k];
      }
    }

    // Structure similar lists into objects with similarity percent
    function normalizeSimilar(arr?: unknown[]) {
      if (!Array.isArray(arr)) return undefined;
      const out: Array<{ name: string; similarity?: number }> = [];
      for (const item of arr) {
        if (typeof item === 'string') {
          const m = item.match(/^(.*?)(?:\s+(\d+))?%?Similar?$/i);
          if (m) {
            const name = m[1].trim();
            const similarity = m[2] ? Number(m[2]) : undefined;
            out.push(similarity != null ? { name, similarity } : { name });
          } else {
            out.push({ name: item });
          }
        } else if (item && typeof item === 'object') {
          const obj = item as { name?: unknown; similarity?: unknown };
          const name = typeof obj.name === 'string' ? obj.name : String(obj.name || '').trim();
          const similarity = typeof obj.similarity === 'number'
            ? obj.similarity
            : typeof obj.similarity === 'string' && /\d+/.test(obj.similarity)
              ? Number(obj.similarity)
              : undefined;
          if (name) out.push(similarity != null ? { name, similarity } : { name });
        }
      }
      return out;
    }
    if (Array.isArray(fields["similar maintenance breeds"])) {
      fields["similar maintenance breeds"] = normalizeSimilar(fields["similar maintenance breeds"] as unknown[]);
    }
    if (Array.isArray(fields["similarly sized breeds"])) {
      fields["similarly sized breeds"] = normalizeSimilar(fields["similarly sized breeds"] as unknown[]);
    }

    // Remove legacy duplicates we don't want to keep
    delete fields["similar_breeds"];

    // Move long-form descriptive items into key_details map
    const allowedKeys = new Set([
      "eye colors",
      "nose colors",
      "coat colors",
      "coat texture",
      "brushes",
      "brushing frequency",
      "coat length",
      "coat density",
      "activity level",
      "rec walk mileage per week",
      "minutes of activity per day",
      "similar maintenance breeds",
      "similarly sized breeds",
      "weight range",
      "height range",
      "origin regions",
      "purpose",
      "date of origin",
      "ancestry",
      "food consumption",
      "breed overview",
      "growth_by_month",
      // Keep some generic metadata if present
      "lifespan",
      "weight",
      "height",
    ]);

    const keyDetails: Record<string, string> = {};
    // Promote specific long-text fields into key details explicitly
    const promoteToKeyDetails = [
      'breed history',
      'breed appearance',
      'temperament',
      'activity requirements',
    ];
    for (const k of promoteToKeyDetails) {
      const v = fields[k];
      if (typeof v === 'string' && v.trim().length > 0) {
        keyDetails[k] = String(v).trim();
        delete (fields as Record<string, unknown>)[k];
      }
    }
    // Consolidate health risks map from scattered keys if present
    (function consolidateHealthRisks() {
      const risks: Record<string, string> = {};
      const existing = fields['health risks'];
      if (typeof existing === 'string' && existing.trim()) risks['overview'] = existing.trim();
      else if (existing && typeof existing === 'object') Object.assign(risks, existing as Record<string, string>);
      const moveIf = (key: string) => {
        const val = fields[key];
        if (typeof val === 'string' && val.trim()) {
          risks[key.toLowerCase()] = val.trim();
          delete (fields as Record<string, unknown>)[key];
        }
      };
      ['bloat', 'hip and elbow dysplasia', 'hip dysplasia', 'elbow dysplasia', 'histiocytosis'].forEach(moveIf);
      if (Object.keys(risks).length) fields['health risks'] = risks;
    })();

    for (const [k, v] of Object.entries(fields)) {
      if (allowedKeys.has(k)) continue;
      if (typeof v === "string" && v.length > 80) {
        const breedRe = new RegExp(breedName.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&"), "ig");
        let cleanedKey = k
          .replace(breedRe, "")
          .replace(/\s{2,}/g, " ")
          .replace(/^[-–—:\s]+/, "")
          .trim();
        // Normalize some common headings
        if (/what[’']?s\s+the\s+best\s+food\s+for\s+a\s*\??/i.test(cleanedKey)) cleanedKey = 'food';
        const cleanedVal = String(v).replace(/\s{2,}/g, " ").trim();
        keyDetails[cleanedKey || k] = cleanedVal;
        delete (fields as Record<string, unknown>)[k];
      }
    }
    if (Object.keys(keyDetails).length) fields["key details"] = keyDetails;

    output = {
      source: "wagwalking",
      url: request.loadedUrl || request.url,
      original_name: data.original_name || "",
      images: Array.from(new Set(data.images || [])),
      fields,
      text: data.text || "",
    };
    // Prefer a single primary hero image if present
    const hero = output.images.find((u) => /\/hero\//i.test(u));
    if (hero) output.images = [hero];
  log.info(`Extracted ${output.original_name || "(no name)"}`);
  return output;
}

export async function extractMany(
  urls: string[],
  options: { maxConcurrency?: number; maxRPM?: number; onProgress?: (done: number, total: number, name?: string) => void } = {},
): Promise<RawBreed[]> {
  const router = createPlaywrightRouter();
  const results = new Map<string, RawBreed>();
  const total = urls.length;
  let done = 0;

  router.addDefaultHandler(async (ctx) => {
    const rb = await extractOne(ctx);
    const url = ctx.request.loadedUrl || ctx.request.url;
    if (rb) results.set(url, rb);
    done += 1;
    options.onProgress?.(done, total, rb?.original_name);
  });

  const blockHeavy = Boolean(process.env.UPDATE_FIELDS && !/images/i.test(process.env.UPDATE_FIELDS));
  const crawler = new PlaywrightCrawler({
    requestHandler: router,
    maxRequestsPerMinute: Math.max(60, Number(options.maxRPM ?? 240)),
    maxConcurrency: Math.max(1, Number(options.maxConcurrency ?? 6)),
    headless: true,
    useSessionPool: false,
    browserPoolOptions: {
      preLaunchHooks: [async (_pageId: string, launchContext: PlaywrightLaunchContext) => {
        launchContext.launchOptions ??= {};
        const existingArgs = launchContext.launchOptions.args ?? [];
        launchContext.launchOptions.args = [
          ...existingArgs,
          "--disable-background-networking",
          "--disable-renderer-backgrounding",
          "--disable-background-timer-throttling",
        ];
      }],
    },
    preNavigationHooks: [async ({ page }, gotoOptions) => {
      if (blockHeavy) {
        try {
          await page.route("**/*", (route) => {
            const type = route.request().resourceType();
            if (type === "image" || type === "media" || type === "font" || type === "stylesheet") return route.abort();
            return route.continue();
          });
        } catch {}
      }
      gotoOptions.waitUntil = "domcontentloaded";
    }],
  });

  await crawler.run(urls.map((u) => ({ url: u })));
  // Return in the same order as input URLs
  return urls.map((u) => results.get(u)!).filter(Boolean);
}



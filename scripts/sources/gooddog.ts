import { PlaywrightCrawler, createPlaywrightRouter } from "crawlee";
import pLimit from "p-limit";
import fs from "node:fs/promises";
import path from "node:path";
import { RawBreed } from "./types";

const DIRECTORY_URL = "https://www.gooddog.com/breeds/";

export async function discover() {
  const results: Array<{ name: string; url: string }> = [];
  const router = createPlaywrightRouter();
  router.addDefaultHandler(async ({ page, request, log }) => {
    await page.waitForLoadState("domcontentloaded");
    await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});
    // Nudge potential lazy sections
    for (let i = 0; i < 4; i++) {
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(300);
    }
    const items = await page.evaluate((directoryUrl: string) => {
      const anchors = Array.from(document.querySelectorAll("a[href]"));
      const out: Array<{ name: string; url: string }> = [];
      const seen = new Set<string>();
      function titleFromSlug(u: string): string {
        try {
          const url = new URL(u);
          const parts = url.pathname.split('/').filter(Boolean);
          const slug = parts[0] === 'breeds' ? (parts[1] || '') : (parts[0] || '');
          const words = slug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1));
          return words.join(' ');
        } catch {
          return '';
        }
      }
      for (const a of anchors) {
        const href = (a as HTMLAnchorElement).getAttribute('href') || '';
        let abs = '';
        try {
          const base = ((globalThis as unknown) as { location?: { origin?: string } }).location?.origin || 'https://www.gooddog.com';
          const u = new URL(href, base);
          // Only accept top-level breed pages: /breeds/<slug>
          const parts = u.pathname.split('/').filter(Boolean);
          if (parts[0] !== 'breeds' || parts.length !== 2) continue;
          abs = u.toString();
        } catch { continue; }
        if (seen.has(abs)) continue;
        seen.add(abs);
        let name = (a.textContent || '').replace(/\s+/g, ' ').trim();
        if (!name || name.length > 60) name = titleFromSlug(abs) || name;
        if (!name) continue;
        // Avoid obvious non-breed anchors
        if (/learn about|find|shop|guide|testing|issues|health/i.test(name)) continue;
        out.push({ name, url: abs });
      }
      // De-duplicate by URL
      return Array.from(new Map(out.map((r) => [r.url, r])).values());
    }, DIRECTORY_URL);
    results.push(...items);
    log.info(`Discovered ${items.length} breed links from ${request.loadedUrl || request.url}`);
  });
  const crawler = new PlaywrightCrawler({
    requestHandler: router,
    maxRequestsPerMinute: 120,
    maxConcurrency: 1,
    headless: true,
    useSessionPool: false,
  });
  await crawler.run([{ url: "https://www.gooddog.com/directory/breeds" }]);
  // Unique by URL
  const unique = Array.from(new Map(results.map((r) => [r.url, r])).values());
  return unique;
}

async function saveRawHtml(slug: string, html: string) {
  const targetDir = path.join(process.cwd(), "data", ".cache");
  await fs.mkdir(targetDir, { recursive: true });
  const file = path.join(targetDir, `gooddog_${slug}.html`);
  await fs.writeFile(file, html);
}

export async function extractBreed(url: string): Promise<RawBreed | null> {
  let output: RawBreed | null = null;

  const router = createPlaywrightRouter();
  router.addDefaultHandler(async ({ page, request, log }) => {
    await page.waitForLoadState("domcontentloaded");
    // Let client-side sections hydrate and any data fetches complete.
    await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});
    // Scroll to the bottom to trigger lazy loading of related breeds components, then a small settle delay
    for (let i = 0; i < 3; i++) {
      await page.evaluate(() => {
        window.scrollTo(0, document.body.scrollHeight);
      });
      await page.waitForTimeout(400);
    }
    // Ensure related sections are in view to trigger IntersectionObservers
    await page.evaluate(() => {
      const rel = document.querySelector('.RelatedBreedsList');
      if (rel) (rel as HTMLElement).scrollIntoView({ behavior: 'instant', block: 'center' as ScrollLogicalPosition });
      const links = document.querySelector('.BreedRelatedLinks');
      if (links) (links as HTMLElement).scrollIntoView({ behavior: 'instant', block: 'center' as ScrollLogicalPosition });
    });
    await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
    // Horizontally scroll the related breeds list to force lazy-loading of all cards
    await page.evaluate(async () => {
      const root = document.querySelector('.RelatedBreedsList') as HTMLElement | null;
      if (!root) return;
      const scrollers = [root, ...(Array.from(root.querySelectorAll('[class*="scroll"], .row, .col')) as HTMLElement[])];
      for (const el of scrollers) {
        try {
          if (el.scrollWidth > el.clientWidth) {
            let pos = 0;
            const max = el.scrollWidth - el.clientWidth;
            while (pos < max) {
              pos = Math.min(max, pos + Math.max(200, Math.floor(el.clientWidth * 0.6)));
              el.scrollTo({ left: pos, behavior: 'auto' });
              await new Promise((r) => setTimeout(r, 200));
            }
          }
        } catch {}
      }
    });
    await page.waitForSelector('.RelatedBreedsList', { timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(700);

    // Save raw HTML for analysis (slug from last segment)
    try {
      const slug = (request.url.split("/").filter(Boolean).pop() || "breed").toLowerCase();
      const html = await page.content();
      await saveRawHtml(slug, html);
    } catch (err) {
      log.debug(`Failed saving raw html: ${String(err)}`);
    }

    const data = await page.evaluate(() => {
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

      const original_name = (document.querySelector("h1")?.textContent || "").replace(/\s+/g, " ").trim();

      // JSON-LD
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
          if (typeof anyObj.description === "string") addField("description_ld", anyObj.description);
          if (typeof anyObj.breed === "string") addField("breed_ld", anyObj.breed);
        }
      }

      const currentSlug = (location.pathname.split('/').filter(Boolean).pop() || '').toLowerCase();

      function isInRelated(node: Element | null): boolean {
        if (!node) return false;
        return Boolean(node.closest('.RelatedBreedsList') || node.closest('.BreedRelatedLinks'));
      }

      function extractUrlFromImg(el: Element): string {
        const metaContent = (el as HTMLMetaElement).content;
        const src = (el as HTMLImageElement).getAttribute?.('src');
        const srcset = (el as HTMLImageElement).getAttribute?.('srcset') || '';
        const firstSrcset = srcset.split(/\s|,/)[0] || '';
        return (metaContent || src || firstSrcset || '').trim();
      }

      // Collect image candidates with element context, then filter out those inside related-breeds sections
      const baseNodeImages = Array.from(
        document.querySelectorAll("meta[property='og:image'][content], article img[src], main img[src], img[srcset]")
      )
        .filter((el) => !isInRelated(el))
        .map((el) => ({ url: extractUrlFromImg(el), el }));

      // Background-image URLs (e.g., SmartImage__image)
      const bgStyleImages = Array.from(document.querySelectorAll("[style*='background-image']"))
        .filter((el) => !isInRelated(el))
        .map((el) => {
          const style = (el as HTMLElement).getAttribute('style') || '';
          const m = style.match(/background-image:\s*url\(["']?([^"')]+)["']?\)/i);
          return { url: m ? m[1] : '', el };
        })
        .filter((x) => Boolean(x.url));

      // Images accompanied by an `Img:` label inside the same <a> (likely breed photos)
      const labeledAnchors = Array.from(document.querySelectorAll('a'))
        .filter((a) => (a.textContent || '').includes('Img:'))
        .filter((a) => !isInRelated(a));
      const labeledImages = labeledAnchors
        .map((a) => {
          const bg = a.querySelector('.SmartImage__image') as HTMLElement | null;
          if (bg) {
            const style = bg.getAttribute('style') || '';
            const m = style.match(/background-image:\s*url\(["']?([^"')]+)["']?\)/i);
            return { url: m ? m[1] : '', el: a };
          }
          const img = a.querySelector('img[src]') as HTMLImageElement | null;
          return { url: img?.getAttribute('src') || '', el: a };
        })
        .filter((x) => Boolean(x.url));

      // Combine, filter out anchors that clearly reference other breeds
      const nodeCandidates = [...labeledImages, ...bgStyleImages, ...baseNodeImages]
        .filter(({ el }) => {
          const anchor = (el.closest('a[href]') as HTMLAnchorElement | null);
          if (!anchor) return true;
          try {
            const u = new URL(anchor.href);
            const parts = u.pathname.split('/').filter(Boolean);
            if (parts[0] === 'breeds' && parts.length >= 2) {
              const slug = parts[1].toLowerCase();
              // Drop if anchor points to a different breed page
              if (slug && slug !== currentSlug) return false;
            }
          } catch {}
          return true;
        });

      const allCandidates = nodeCandidates.map((x) => abs(x.url));
      const imagesRaw = Array.from(new Set(allCandidates)).filter((u) => {
        const hasImageExt = /\.(jpe?g|png|webp)(\?|$)/i.test(u);
        const isGoodDogCdn = /gooddog\.com\/images\//i.test(u);
        if (!hasImageExt && !isGoodDogCdn) return false;
        if (/\b(icon|logo)\b/i.test(u)) return false;
        // Exclude author avatars and non-breed assets
        if (u.includes("/assets/packs/static/src/assets/overview_pages/")) return false;
        return true;
      });

      // Deduplicate by canonical base (strip query). Prefer URL without query when both exist.
      const baseToBest = new Map<string, string>();
      for (const url of imagesRaw) {
        const base = url.split("?")[0];
        const existing = baseToBest.get(base);
        if (!existing) {
          baseToBest.set(base, url.includes("?") ? base : url);
        } else {
          const existingHasQuery = existing.includes("?");
          const currentHasQuery = url.includes("?");
          if (existingHasQuery && !currentHasQuery) baseToBest.set(base, url);
        }
      }
      const images = Array.from(baseToBest.values());

      // Generic key-value extraction
      document.querySelectorAll("dl").forEach((dl) => {
        const dts = Array.from(dl.querySelectorAll("dt"));
        const dds = Array.from(dl.querySelectorAll("dd"));
        if (dts.length && dds.length && dts.length === dds.length) {
          for (let i = 0; i < dts.length; i++) {
            const k = (dts[i].textContent || "").replace(/\s+/g, " ").trim();
            const v = (dds[i].textContent || "").replace(/\s+/g, " ").trim();
            if (k && v) addField(k, v);
          }
        }
      });
      document.querySelectorAll("table").forEach((t) => {
        const rows = Array.from(t.querySelectorAll("tr"));
        rows.forEach((tr) => {
          const cells = Array.from(tr.querySelectorAll("th,td"));
          if (cells.length === 2) {
            const k = (cells[0].textContent || "").replace(/\s+/g, " ").trim();
            const v = (cells[1].textContent || "").replace(/\s+/g, " ").trim();
            if (k && v) addField(k, v);
          }
        });
      });

      // Section titles and content (Good Dog specific blocks)
      const headings = Array.from(document.querySelectorAll("h2, h3"));

      function extractSectionByHeading(title: string): string | undefined {
        const h = headings.find((x) => x.textContent?.trim().toLowerCase() === title.toLowerCase());
        if (!h) return undefined;
        const container = (h.closest(".BreedOverviewSection") as HTMLElement) || (h.parentElement as HTMLElement);
        if (!container) return undefined;
        const chunks = Array.from(container.querySelectorAll(".pre-wrap, .font-16-mobile, p"))
          .map((el) => (el.textContent || "").replace(/\s+/g, " ").trim())
          .filter((t) => t && t.length > 0);
        return chunks.join(" \n");
      }

      const appearance = extractSectionByHeading("Appearance");
      if (appearance) addField("appearance", appearance);

      const grooming = extractSectionByHeading("Grooming");
      if (grooming) addField("grooming", grooming);

      const temperament = extractSectionByHeading("Temperament");
      if (temperament) addField("breed temperament and characteristics", temperament);

      const exercise = extractSectionByHeading("Exercise");
      if (exercise) addField("exercise", exercise);

      const training = extractSectionByHeading("Training");
      if (training) addField("training", training);

      const diet = extractSectionByHeading("Diet and nutrition");
      if (diet) addField("diet and nutrition", diet);

      const history = extractSectionByHeading("History");
      if (history) addField("history", history);

      // Health issues: capture narrative + structured list of (title, text)
      const healthText = extractSectionByHeading("Health issues");
      if (healthText) addField("health issues", healthText);
      const healthContainer = headings.find((x) => x.textContent?.trim().toLowerCase() === "health issues")?.closest(".BreedOverviewSection") as HTMLElement | null;
      if (healthContainer) {
        const issueBlocks = Array.from(healthContainer.querySelectorAll(".font-16-mobile.f3-md.mb6"));
        const issues: Array<{ title: string; text: string }> = [];
        issueBlocks.forEach((blk) => {
          const title = (blk.querySelector(".fw-medium.mb2")?.textContent || "").replace(/\s+/g, " ").trim();
          const text = Array.from(blk.querySelectorAll("p"))
            .map((p) => (p.textContent || "").replace(/\s+/g, " ").trim())
            .filter(Boolean)
            .join(" ");
          if (title || text) issues.push({ title, text });
        });
        if (issues.length) addField("health_issues_details", issues);
      }

      // Related breeds (client-rendered). Prefer the explicit RelatedBreedsList; fallback to section by heading text.
      // Gather related breeds links.
      // Prefer the explicit RelatedBreedsList; otherwise, fall back to a section with a "Related breeds" heading.
      // Prefer the explicit RelatedBreedsList cards; extract per-card info reliably (internal smart-link or external Learn about link)
      const relatedListRoot = document.querySelector('.RelatedBreedsList') as HTMLElement | null;

      function titleFromSlug(u: string): string {
        try {
          const url = new URL(u);
          const parts = url.pathname.split('/').filter(Boolean);
          const slug = parts[0] === 'breeds' ? (parts[1] || '') : (parts[0] || '');
          const words = slug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1));
          return words.join(' ');
        } catch {
          return '';
        }
      }

      function buildBreedUrlFromHref(href: string): string | null {
        try {
          // href can be "/slug" (internal smart-link) or full "/breeds/slug" or absolute
          if (!href) return null;
          if (/^https?:/i.test(href)) {
            const u = new URL(href);
            if (!u.pathname.includes('/breeds/')) {
              // convert from /slug to /breeds/slug
              const slug = u.pathname.replace(/^\/+/, '');
              return new URL(`/breeds/${slug}`, location.origin).toString();
            }
            return u.toString();
          }
          // relative path
          const parts = href.split('/').filter(Boolean);
          const slug = parts[0] === 'breeds' ? (parts[1] || '') : (parts[0] || '');
          if (!slug) return null;
          return new URL(`/breeds/${slug}`, location.origin).toString();
        } catch {
          return null;
        }
      }

      function cleanName(raw: string): string {
        return raw.replace(/^\s*Learn(?:\s+more)?\s+about\s+/i, '').trim();
      }

      let related: Array<{ name: string; url: string }> = [];
      if (relatedListRoot) {
        const cardNodes = Array.from(relatedListRoot.querySelectorAll('.no-outline')) as HTMLElement[];
        const cards = cardNodes.length ? cardNodes : Array.from(relatedListRoot.querySelectorAll('a[data-test-id="smart-link"]')).map((a) => a.parentElement as HTMLElement).filter(Boolean);
        for (const card of cards) {
          const smart = card.querySelector('a[data-test-id="smart-link"]') as HTMLAnchorElement | null;
          const learn = card.querySelector('a[href*="/breeds/"]') as HTMLAnchorElement | null;
          const url = buildBreedUrlFromHref((learn?.href || smart?.getAttribute('href') || '').trim());
          if (!url) continue;
          const heading = (card.querySelector('h1,h2,h3,h4,h5,.title,[class*="title"],.f6,.f7') as HTMLElement | null);
          let name = cleanName(heading?.textContent || learn?.textContent || smart?.textContent || '') || titleFromSlug(url) || '';
          name = cleanName(name);
          if (!name) continue;
          related.push({ name, url });
        }
      }
      if (!related.length) {
        // fallback: anchors within the list root
        const anchors = Array.from((relatedListRoot || document).querySelectorAll('.RelatedBreedsList a')) as HTMLAnchorElement[];
        for (const a of anchors) {
          const url = buildBreedUrlFromHref(a.getAttribute('href') || a.href || '');
          if (!url) continue;
          let name = cleanName(a.textContent || '') || titleFromSlug(url) || '';
          name = cleanName(name);
          if (!name) continue;
          related.push({ name, url });
        }
      }

      // Keep only top-level breed pages: /breeds/<slug>
      related = related.filter((item) => {
        try {
          const u = new URL(item.url);
          const parts = u.pathname.split('/').filter(Boolean);
          if (parts[0] !== 'breeds') return false;
          if (parts.length !== 2) return false; // exclude subpages like /breeds/x/health-testing-guide
          if (!item.name || /health|testing|guide|issues/i.test(item.name)) return false;
          return true;
        } catch {
          return false;
        }
      });
      // Exclude the current breed itself if linked
      related = related.filter((item) => !/\bgolden retriever\b/i.test(item.name));

      // Dedupe related breeds by slug (do not cap; page can have variable count)
      const seenSlugs = new Set<string>();
      const dedupedRelated: Array<{ name: string; url: string }> = [];
      for (const r of related) {
        try {
          const u = new URL(r.url);
          const parts = u.pathname.split('/').filter(Boolean);
          const slug = parts[1];
          if (!slug || seenSlugs.has(slug)) continue;
          seenSlugs.add(slug);
          dedupedRelated.push(r);
        } catch {}
      }
      if (!related.length) {
        const relatedHeader = Array.from(document.querySelectorAll('h2,h3')).find((h) => /related breeds/i.test(h.textContent || ''));
        const container = (relatedHeader?.closest('.BreedOverviewPage') as HTMLElement) || relatedHeader?.parentElement || null;
        if (container) {
          const links = Array.from(container.querySelectorAll('a[href*="/breeds/"]')) as HTMLAnchorElement[];
          related = links.map((a) => {
            const raw = (a.textContent || '').replace(/\s+/g, ' ').trim();
            const name = raw.replace(/^\s*Learn about\s+/i, '').trim();
            return { name, url: a.href };
          });
        }
      }
      // Filter out empty and dedupe by URL
      const seen = new Set<string>();
      const relatedUnique = (dedupedRelated.length ? dedupedRelated : related).filter((r) => {
        if (!r.name || /Img:/i.test(r.name)) return false;
        if (seen.has(r.url)) return false;
        seen.add(r.url);
        return true;
      });
      if (relatedUnique.length) addField('related_breeds', relatedUnique);

      // Embedded breedData JSON (contains at_a_glance and scorecard)
      function extractObjectAfter(marker: string): unknown | null {
        const html = document.documentElement.innerHTML;
        const idx = html.indexOf(marker);
        if (idx === -1) return null;
        const start = html.indexOf("{", idx);
        if (start === -1) return null;
        let depth = 0;
        for (let i = start; i < html.length; i++) {
          const ch = html[i];
          if (ch === "{") depth++;
          else if (ch === "}") {
            depth--;
            if (depth === 0) {
              const jsonStr = html.slice(start, i + 1);
              try {
                return JSON.parse(jsonStr);
              } catch {
                return null;
              }
            }
          }
        }
        return null;
      }

      const bd = extractObjectAfter("breedData:") as null | {
        id: number;
        name: string;
        pluralized_name?: string;
        breed_slug?: string;
        life_span_low?: number;
        life_span_high?: number;
        at_a_glance?: Record<string, { category: string; score?: number; description: string; icon_name?: string }>;
        scorecard?: Record<string, unknown>;
      };
      if (bd) {
        if (typeof bd.life_span_low === "number" && typeof bd.life_span_high === "number") {
          addField("lifespan_years_range", [bd.life_span_low, bd.life_span_high]);
        }
        if (bd.at_a_glance) addField("at_a_glance", bd.at_a_glance);
        if (bd.scorecard) {
          const sc = bd.scorecard as Record<string, unknown>;
          addField("scorecard", sc);
          const temp = sc["temperament"];
          if (typeof temp === "string") {
            addField(
              "temperament_list",
              temp
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
            );
          }
        }
      }

      return { original_name, images, fields };
    });

    const fields = { ...(data.fields as Record<string, unknown>) };

    // Normalize overview
    const breedName = (data.original_name || "").toLowerCase();
    for (const k of Object.keys(fields)) {
      if (/overview/i.test(k)) {
        const val = String(fields[k] || "");
        fields["breed overview"] = val.replace(new RegExp(breedName, "ig"), "").replace(/\s{2,}/g, " ").trim();
        if (k !== "breed overview") delete fields[k];
      }
    }

    // Parse and normalize "At a glance" text if present as a flat string
    const glanceText = (fields["at a glance"] as string | undefined) ?? undefined;
    if (glanceText && typeof glanceText === "string") {
      // Example: "Energy levelHigh EnergyGroomingLow MaintenanceSizeLargeTemperamentCheerful, kind, friendlyLifespan10-12 yearsTrainingHighly TrainableBarkingMedium Vocality"
      const map: Record<string, string> = {};
      const parts = glanceText.split(/(?=Energy level|Grooming|Size|Temperament|Lifespan|Training|Barking)/g);
      parts.forEach((p) => {
        const m = p.match(/^(Energy level|Grooming|Size|Temperament|Lifespan|Training|Barking)(.*)$/);
        if (m) map[m[1].trim().toLowerCase()] = m[2].trim();
      });
      fields["at_a_glance"] = {
        energy_level: map["energy level"],
        grooming: map["grooming"],
        size: map["size"],
        temperament: map["temperament"],
        lifespan: map["lifespan"],
        training: map["training"],
        barking: map["barking"],
      };
      delete fields["at a glance"];
    }

    // Key details consolidation from section headings
    const keyDetails: Record<string, unknown> = (fields["key details"] as Record<string, unknown> | undefined) ?? {};

    function extractToKey(regexes: RegExp[], targetKey: string) {
      for (const [k, v] of Object.entries(fields)) {
        if (typeof v !== "string") continue;
        if (v.length < 40) continue;
        if (regexes.some((re) => re.test(k))) {
          const cleaned = v.replace(new RegExp(breedName, "ig"), "").replace(/\s{2,}/g, " ").trim();
          keyDetails[targetKey] = cleaned;
          delete (fields as Record<string, unknown>)[k];
          return;
        }
      }
    }

    extractToKey([/why people love/i, /why .* love/i, /get to know/i, /about the breed/i], "why people love the breed");
    extractToKey([/^appearance$/i, /breed appearance/i], "appearance");
    extractToKey([/^grooming$/i, /maintenance/i, /coat & grooming/i], "grooming");
    extractToKey([/temperament/i, /characteristics/i], "breed temperament and characteristics");
    extractToKey([/^exercise$/i, /activity/i], "exercise");
    extractToKey([/^training$/i], "training");
    extractToKey([/diet/i, /nutrition/i, /food/i], "diet and nutrition");
    extractToKey([/health/i, /health issues/i], "health issues");
    extractToKey([/^history$/i, /breed history/i], "history");

    // Move structured health issues details into key details if present
    if ((fields as Record<string, unknown>)["health_issues_details"]) {
      keyDetails["health_issues_details"] = (fields as Record<string, unknown>)["health_issues_details"]; 
      delete (fields as Record<string, unknown>)["health_issues_details"]; 
    }

    if (Object.keys(keyDetails).length) {
      fields["key details"] = keyDetails;
    }

    output = {
      source: "gooddog",
      url: request.loadedUrl || request.url,
      original_name: data.original_name || "",
      images: Array.from(new Set(data.images || [])),
      fields,
      text: "",
    };
    log.info(`Extracted ${output.original_name || "(no name)"}`);
  });

  const crawler = new PlaywrightCrawler({
    requestHandler: router,
    maxRequestsPerMinute: 60,
    maxConcurrency: 1,
    headless: true,
    useSessionPool: false,
    navigationTimeoutSecs: 30,
    preNavigationHooks: [async ({ page, session }, gotoOptions) => {
      // Set UA via context route headers to avoid TS mismatch
      await page.context().setExtraHTTPHeaders({
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      });
      Object.assign(gotoOptions, { waitUntil: "domcontentloaded" as const });
    }],
  });
  await crawler.run([{ url }]);

  return output;
}

export async function extractMany(
  urls: string[],
  options: { maxConcurrency?: number; maxRPM?: number; onProgress?: (done: number, total: number, name?: string) => void } = {},
): Promise<RawBreed[]> {
  const limit = pLimit(Math.max(1, Number(options.maxConcurrency ?? 4)));
  const total = urls.length;
  let done = 0;
  const results = new Map<string, RawBreed>();
  await Promise.all(
    urls.map((u) =>
      limit(async () => {
        const rb = await extractBreed(u);
        if (rb) results.set(u, rb);
        done += 1;
        options.onProgress?.(done, total, rb?.original_name);
      }),
    ),
  );
  return urls.map((u) => results.get(u)!).filter(Boolean);
}



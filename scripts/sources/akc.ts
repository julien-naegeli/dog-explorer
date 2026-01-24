import { PlaywrightCrawler, createPlaywrightRouter } from "crawlee";
import pLimit from "p-limit";
import fs from "node:fs/promises";
import path from "node:path";
import { RawBreed } from "./types";

async function saveRawHtml(slug: string, html: string) {
  const targetDir = path.join(process.cwd(), "data", ".cache");
  await fs.mkdir(targetDir, { recursive: true });
  const file = path.join(targetDir, `akc_${slug}.html`);
  await fs.writeFile(file, html);
}

export async function discover() {
  const DIRECTORY_URL = "https://www.akc.org/dog-breeds/";
  const results: Array<{ name: string; url: string }> = [];
  const router = createPlaywrightRouter();
  router.addDefaultHandler(async (ctx) => {
    const { page, request, log } = ctx as unknown as { page: import('playwright').Page; request: { url: string; loadedUrl?: string }; log: Console; } & { enqueueLinks?: (opts: { urls: string[] }) => Promise<void> };
    await page.waitForLoadState("domcontentloaded");
    await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});
    for (let i = 0; i < 6; i++) {
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(300);
    }
    // Prefer explicit pagination via "Load More" href (page/2, page/3, ...)
    const data = await page.evaluate((directoryUrl: string) => {
      const grid = document.querySelector('.contents-grid-group') || document.body;
      const anchors = Array.from(grid.querySelectorAll("a[href]"));
      const out: Array<{ name: string; url: string }> = [];
      const seen = new Set<string>();
      function titleFromSlug(u: string): string {
        try {
          const url = new URL(u);
          const parts = url.pathname.split('/').filter(Boolean);
          const slugIdx = parts.findIndex((p) => p === 'dog-breeds');
          const slug = slugIdx >= 0 ? (parts[slugIdx + 1] || '') : '';
          const words = slug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1));
          return words.join(' ');
        } catch { return ''; }
      }
      const rejectSlug = (slug: string) => {
        const s = slug.toLowerCase();
        // Exclude groups, classes, and editorial/category pages
        if (/group|class/.test(s)) return true;
        if (/breeds?|dogs?/.test(s) && /best|for|smallest|largest|apartment|hypoallergenic|guard|kids|family|smartest|hairless/.test(s)) return true;
        if (/non-sporting|working|hound|sporting|terrier|herding|toy|foundation-stock-service|miscellaneous/.test(s)) return true;
        return false;
      };
      for (const a of anchors) {
        const href = (a as HTMLAnchorElement).getAttribute('href') || '';
        let abs = '';
        try {
          const base = ((globalThis as unknown) as { location?: { origin?: string } }).location?.origin || 'https://www.akc.org';
          const u = new URL(href, base);
          const parts = u.pathname.split('/').filter(Boolean);
          // Only top-level breed detail pages: /dog-breeds/<slug>/
          const idx = parts.findIndex((p) => p === 'dog-breeds');
          if (idx === -1) continue;
          if (parts.length !== idx + 2) continue; // exclude subpages
          const slug = parts[idx + 1] || '';
          if (!slug || rejectSlug(slug)) continue;
          abs = u.toString();
        } catch { continue; }
        if (seen.has(abs)) continue;
        seen.add(abs);
        let name = (a.textContent || '').replace(/\s+/g, ' ').trim();
        if (!name || name.length > 60) name = titleFromSlug(abs) || name;
        if (!name) continue;
        out.push({ name, url: abs });
      }
      const nextEl = (document.querySelector('a[data-js-component="breedLoadMore"], #load-more-btn, a.button.button--centered[href*="/dog-breeds/page/"]') as HTMLAnchorElement | null);
      let nextHref = '';
      if (nextEl && !nextEl.classList.contains('is-disabled')) {
        const h = (nextEl.getAttribute('href') || '').trim();
        if (h) {
          try {
            const base = ((globalThis as unknown) as { location?: { origin?: string } }).location?.origin || 'https://www.akc.org';
            nextHref = new URL(h, base).toString();
          } catch { nextHref = h; }
        }
      }
      return { items: Array.from(new Map(out.map((r) => [r.url, r])).values()), nextHref };
    }, DIRECTORY_URL);
    results.push(...data.items);
    if (data.nextHref) {
      try {
        // Queue next directory page
        // @ts-ignore
        if (typeof (ctx as any).enqueueLinks === 'function') {
          // @ts-ignore
          await (ctx as any).enqueueLinks({ urls: [data.nextHref] });
        }
      } catch {}
    }
    log.info(`Discovered ${data.items.length} breed links from ${request.loadedUrl || request.url}`);
  });
  const crawler = new PlaywrightCrawler({ requestHandler: router, headless: true, maxRequestsPerMinute: 120, maxConcurrency: 1, useSessionPool: false });
  await crawler.run([{ url: DIRECTORY_URL }]);
  return Array.from(new Map(results.map((r) => [r.url, r])).values());
}

export async function extractBreed(url: string): Promise<RawBreed | null> {
  let output: RawBreed | null = null;

  const router = createPlaywrightRouter();
  router.addDefaultHandler(async ({ page, request, log }) => {
    await page.goto(url, { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});

    // Scroll to bottom to trigger any lazy sections (e.g., Explore Other Breeds)
    for (let i = 0; i < 3; i++) {
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(400);
    }
    await page.waitForSelector('.breed-page__related-breeds__wrapper', { timeout: 3000 }).catch(() => {});

    // Save raw HTML for analysis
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

      const original_name = (
        document.querySelector("h1")?.textContent ||
        (document.querySelector('meta[property="og:title"]') as HTMLMetaElement | null)?.content ||
        ""
      )
        .replace(/\s+/g, " ")
        .trim();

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
          if (typeof (anyObj as { image?: string }).image === "string") addField("image_ld", (anyObj as { image?: string }).image);
        }
      }

      // Images: og:image + in-article images + background-images
      const imgCandidates = Array.from(
        document.querySelectorAll(
          "meta[property='og:image'][content], article img[src], main img[src], img[srcset]"
        )
      )
        .map((el) => {
          const metaContent = (el as HTMLMetaElement).content;
          const src = (el as HTMLImageElement).getAttribute?.("src");
          const srcset = (el as HTMLImageElement).getAttribute?.("srcset") || "";
          const firstSrcset = srcset.split(/\s|,/)[0] || "";
          return (metaContent || src || firstSrcset || "").trim();
        })
        .filter(Boolean)
        .map(abs)
        .filter((u) => !/\b(icon|logo|sprite|placeholder)\b/i.test(u))
        // Prefer actual breed photos hosted on AKC uploads, avoid akctv placeholders and cookie SVGs
        .filter((u) => /akc\.org\/wp-content\/uploads\//i.test(u))
        .filter((u) => /\.(jpe?g|png|webp)(\?|$)/i.test(u));

      // Background images (hero sections)
      const bgImages = Array.from(document.querySelectorAll("[style*='background-image']"))
        .map((el) => (el as HTMLElement).getAttribute("style") || "")
        .map((style) => {
          const m = style.match(/background-image:\s*url\(["']?([^"')]+)["']?\)/i);
          return m ? m[1] : "";
        })
        .filter(Boolean)
        .map(abs)
        .filter((u) => /akc\.org\/wp-content\/uploads\//i.test(u))
        .filter((u) => /\.(jpe?g|png|webp)(\?|$)/i.test(u));

      const allImages = Array.from(new Set([...imgCandidates, ...bgImages]));
      // Dedup by base URL (strip query)
      const baseToBest = new Map<string, string>();
      for (const u of allImages) {
        const base = u.split("?")[0];
        const existing = baseToBest.get(base);
        if (!existing) baseToBest.set(base, u.includes("?") ? base : u);
        else if (existing.includes("?") && !u.includes("?")) baseToBest.set(base, u);
      }
      const images = Array.from(baseToBest.values());

      // Generic key-value: dl/dt/dd
      document.querySelectorAll("dl").forEach((dl) => {
        const dts = Array.from(dl.querySelectorAll("dt"));
        const dds = Array.from(dl.querySelectorAll("dd"));
        if (dts.length && dds.length) {
          const len = Math.min(dts.length, dds.length);
          for (let i = 0; i < len; i++) {
            const k = (dts[i].textContent || "").replace(/\s+/g, " ").trim();
            const v = (dds[i].textContent || "").replace(/\s+/g, " ").trim();
            if (k && v) addField(k, v);
          }
        }
      });

      // Tables th/td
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

      // Parse embedded props JSON for rich structured data
      const propsEl = document.querySelector('[data-js-component="breedPage"]') as HTMLElement | null;
      const propsRaw = propsEl?.getAttribute('data-js-props') || '';
      function stripHtml(html: string): string {
        const div = document.createElement('div');
        div.innerHTML = html;
        return div.textContent || div.innerText || '';
      }
      try {
        type AnyRecord = Record<string, unknown>;
        type Props = {
          settings?: {
            current_breed?: string;
            current_breed_group?: { name?: string };
            basics?: Record<string, AnyRecord>;
            traits?: Record<string, AnyRecord>;
            breed_data?: { health?: Record<string, AnyRecord> };
            description?: Record<string, AnyRecord>;
            standards?: Record<string, AnyRecord>;
            colors?: Record<string, AnyRecord>;
            breed?: { media?: { gallery?: Array<{ src?: string }> } };
          };
        };
        const propsUnknown = JSON.parse(propsRaw || '{}') as unknown;
        const props = (propsUnknown as Props) || {};
        const slug = props?.settings?.current_breed || '';
        const basics = props?.settings?.basics?.[slug] as AnyRecord | undefined;
        const traits = props?.settings?.traits?.[slug] as AnyRecord | undefined;
        const healthBlocks = props?.settings?.breed_data?.health?.[slug] as AnyRecord | undefined;
        const desc = props?.settings?.description?.[slug] as AnyRecord | undefined;
        const standards = props?.settings?.standards?.[slug] as AnyRecord | undefined;
        const colorsObj = props?.settings?.colors?.[slug] as AnyRecord | undefined;
        const groupInfo = props?.settings?.current_breed_group as { name?: string } | undefined;

        if (groupInfo?.name) addField('group', groupInfo.name);

        if (basics) {
          const basicsOut: Record<string, unknown> = {};
          const keys = ['origin', 'breed_group', 'year_recognized', 'life_expectancy', 'related_breeds'];
          keys.forEach((k) => {
            if (basics[k] != null) basicsOut[k] = basics[k];
          });
          if (Array.isArray(basics.related_breeds_items_url)) basicsOut['related_breeds_slugs'] = basics.related_breeds_items_url;
          if (basics.related_breeds_items && typeof basics.related_breeds_items === 'object') basicsOut['related_breeds_items'] = basics.related_breeds_items;
          addField('basics', basicsOut);
          // Derive lifespan years range if possible
          if (typeof basics.life_expectancy === 'string') {
            const m = basics.life_expectancy.match(/(\d+)\s*[-–]\s*(\d+)/);
            if (m) addField('lifespan_years_range', [Number(m[1]), Number(m[2])]);
          }
        }

        if (traits) {
          addField('traits_raw', traits);
          const traitsMap = (traits as { traits?: Record<string, AnyRecord> }).traits;
          if (traitsMap) addField('traits', traitsMap);
          // Build normalized "all traits" array with labels and scores
          try {
            const entries = traitsMap ? Object.entries(traitsMap as Record<string, AnyRecord>) : [];
            const allTraits = entries.map(([key, t]) => {
              const rec = (t || {}) as AnyRecord;
              const type = (rec['type'] as string) || null;
              const score = typeof rec['score'] === 'number' ? (rec['score'] as number) : null;
              const title = typeof rec['traits'] === 'string' ? (rec['traits'] as string) : key;
              const description = typeof rec['description'] === 'string' ? (rec['description'] as string) : '';
              const low_label = typeof rec['low_value_1'] === 'string' ? (rec['low_value_1'] as string) : null;
              const mid_label = typeof rec['middle_value_3'] === 'string' ? (rec['middle_value_3'] as string) : null;
              const high_label = typeof rec['high_value_5'] === 'string' ? (rec['high_value_5'] as string) : null;
              const choicesVal = rec['choices'];
              const choices = Array.isArray(choicesVal)
                ? (choicesVal as unknown[]).map((c) => (typeof c === 'string' ? c : String(c)))
                : undefined;
              const selectedVal = rec['selected'];
              const selected = Array.isArray(selectedVal)
                ? (selectedVal as unknown[]).map((c) => (typeof c === 'string' ? c : String(c)))
                : undefined;
              return { id: key, title, type, score, description, low_label, mid_label, high_label, choices, selected };
            });
            addField('traits_all', allTraits);
          } catch {}
          const temperament = (traits as AnyRecord)['temperament'];
          if (typeof temperament === 'string') addField('temperament_text', temperament);
        }

        if (healthBlocks) {
          const healthOut: Record<string, unknown> = {};
          if (healthBlocks.parent_club_health_statement_link) healthOut['parent_club_health_statement_link'] = healthBlocks.parent_club_health_statement_link;
          if (healthBlocks.tests_pipe_delimited_list) healthOut['recommended_tests'] = String(healthBlocks.tests_pipe_delimited_list).split('|').map((s) => s.trim()).filter(Boolean);
          // Only keep link + tests in health_sections; move narratives into key details
          addField('health_sections', healthOut);

          // Surface all akc_org_* sections under a consolidated "key details" block
          const keyDetails: Record<string, unknown> = (fields['key details'] as Record<string, unknown> | undefined) ?? {};
          if (typeof healthBlocks.akc_org_health === 'string') keyDetails['health'] = stripHtml(healthBlocks.akc_org_health);
          if (typeof healthBlocks.akc_org_nutrition === 'string') keyDetails['nutrition'] = stripHtml(healthBlocks.akc_org_nutrition);
          if (typeof healthBlocks.akc_org_grooming === 'string') keyDetails['grooming'] = stripHtml(healthBlocks.akc_org_grooming);
          if (typeof healthBlocks.akc_org_exercise === 'string') keyDetails['exercise'] = stripHtml(healthBlocks.akc_org_exercise);
          if (typeof healthBlocks.akc_org_training === 'string') keyDetails['training'] = stripHtml(healthBlocks.akc_org_training);
          if (Object.keys(keyDetails).length) addField('key details', keyDetails);
        }

        if (desc) {
          const descOut: Record<string, unknown> = {};
          if (typeof desc.akc_org_blurb === 'string') descOut['blurb'] = stripHtml(desc.akc_org_blurb);
          if (typeof desc.akc_org_about === 'string') descOut['about'] = stripHtml(desc.akc_org_about);
          if (typeof desc.mp_description === 'string') descOut['mp_description'] = stripHtml(desc.mp_description);
          addField('description_sections', descOut);
        }

        if (standards) {
          const stdOut: Record<string, unknown> = {};
          const mapKeys = ['height_min', 'height_max', 'weight_min', 'weight_max', 'height_display', 'weight_display', 'size', 'breed_standard_PDF'];
          mapKeys.forEach((k) => {
            if (standards[k] != null) stdOut[k] = standards[k];
          });
          addField('standards', stdOut);
        }

        if (colorsObj?.colors && Array.isArray(colorsObj.colors)) {
          addField('colors', colorsObj.colors);
        }

        // Add gallery images from props
        const gallery = props?.settings?.breed?.media?.gallery;
        if (Array.isArray(gallery)) {
          const galleryUrls = (gallery as Array<unknown>)
            .map((g) => (typeof g === 'object' && g && 'src' in (g as AnyRecord) && typeof (g as AnyRecord)['src'] === 'string' ? ((g as AnyRecord)['src'] as string) : ''))
            .filter((u): u is string => typeof u === 'string' && u.length > 0);
          if (galleryUrls.length) addField('gallery_images', galleryUrls);
        }
      } catch {}

      // DOM extraction for All Traits tab (robust, not fallback)
      try {
        const traitBlocks = Array.from(document.querySelectorAll('.breed-trait-group__trait-all')) as HTMLElement[];
        const traitsAll: Array<{ id: string; title: string; type: 'radio'|'checkbox'|'unknown'; score: number|null; description: string; low_label?: string; high_label?: string; choices?: string[]; selected?: string[] }> = [];
        for (const block of traitBlocks) {
          const title = (block.querySelector('.breed-trait-group__header')?.textContent || '').replace(/\s+/g, ' ').trim();
          const desc = (block.parentElement?.querySelector('.breed-trait-group__description-all')?.textContent || '').replace(/\s+/g, ' ').trim();
          // Score-based (5 units)
          const unitWrap = block.querySelector('.breed-trait-score__score-wrap');
          const units = unitWrap ? Array.from(unitWrap.querySelectorAll('.breed-trait-score__score-unit')) : [];
          const filled = unitWrap ? Array.from(unitWrap.querySelectorAll('.breed-trait-score__score-unit--filled')).length : 0;
          const labelSpans = block.querySelectorAll('.breed-trait-score__score-label span');
          const lowLabel = labelSpans.item(0)?.textContent?.trim() || undefined;
          const highLabel = labelSpans.item(1)?.textContent?.trim() || undefined;
          // Choice-based (checkbox)
          const choiceWrap = block.querySelector('.breed-trait-score__choices');
          const choices = choiceWrap ? Array.from(choiceWrap.querySelectorAll('.breed-trait-score__choice')).map((c) => (c.textContent || '').replace(/\s+/g, ' ').trim()).filter(Boolean) : undefined;
          const selected = choiceWrap ? Array.from(choiceWrap.querySelectorAll('.breed-trait-score__choice--selected')).map((c) => (c.textContent || '').replace(/\s+/g, ' ').trim()).filter(Boolean) : undefined;
          const type = choiceWrap ? 'checkbox' : (units.length ? 'radio' : 'unknown');
          const score = units.length ? filled : null;
          const id = title.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
          traitsAll.push({ id, title, type, score, description: desc, low_label: lowLabel, high_label: highLabel, choices, selected });
        }
        if (traitsAll.length) addField('traits_all', traitsAll);
      } catch {}

      // Explore Other Breeds → related_breeds
      try {
        // There can be multiple wrappers; find the one whose header text is exactly "Explore Other Breeds"
        const wrappers = Array.from(document.querySelectorAll('.breed-page__related-breeds__wrapper')) as HTMLElement[];
        const exploreWrapper = wrappers.find((w) => {
          const h2 = w.querySelector('h2');
          const txt = (h2?.textContent || '').replace(/\s+/g, ' ').trim();
          return /^(explore other breeds)$/i.test(txt);
        });
        if (exploreWrapper) {
          const cards = Array.from(exploreWrapper.querySelectorAll('.breed-page__related-breeds-card')) as HTMLElement[];
          const related: Array<{ name: string; url: string; temperament?: string; image?: string }> = [];
          for (const card of cards) {
            const name = (card.querySelector('.breed-page__related-breeds-card-info-name')?.textContent || '').replace(/\s+/g, ' ').trim();
            const temper = (card.querySelector('.breed-page__related-breeds-card-info-temperament')?.textContent || '').replace(/\s+/g, ' ').trim();
            const imgEl = card.querySelector('.breed-page__related-breeds-card-image img') as HTMLImageElement | null;
            const img = (imgEl?.getAttribute('data-src') || imgEl?.getAttribute('src') || '').trim();
            const linkEl = card.querySelector('.breed-page__related-breeds-card-nav-item a') as HTMLAnchorElement | null;
            // AKC uses a non-standard 'to' attribute for these anchors
            const href = (linkEl?.getAttribute('to') || linkEl?.getAttribute('href') || '').trim();
            if (!name || !href) continue;
            // Normalize to absolute URL
            let absUrl = href;
            try {
              const base = (globalThis as unknown as { location?: { origin?: string } }).location?.origin;
              absUrl = new URL(href, base).toString();
            } catch {}
            related.push({ name, url: absUrl, temperament: temper || undefined, image: img || undefined });
          }
          if (related.length) addField('related_breeds', related);
        }
      } catch {}

      // Sections by common headings on AKC
      const headings = Array.from(document.querySelectorAll("h2, h3"));
      function sectionText(titlePattern: RegExp): string | undefined {
        const h = headings.find((x) => titlePattern.test((x.textContent || "").trim()));
        if (!h) return undefined;
        const container = (h.closest("section") as HTMLElement) || (h.parentElement as HTMLElement);
        if (!container) return undefined;
        const chunks = Array.from(container.querySelectorAll("p, .content, .article__body"))
          .map((el) => (el.textContent || "").replace(/\s+/g, " ").trim())
          .filter(Boolean);
        const joined = chunks.join(" \n");
        return joined || undefined;
      }

      const about = sectionText(/about the breed|about/i);
      if (about) addField("about the breed", about);
      const nutrition = sectionText(/nutrition|diet/i);
      if (nutrition) addField("nutrition", nutrition);
      const grooming = sectionText(/grooming/i);
      if (grooming) addField("grooming", grooming);
      const exercise = sectionText(/exercise|activity/i);
      if (exercise) addField("exercise", exercise);
      const training = sectionText(/training/i);
      if (training) addField("training", training);
      const health = sectionText(/health|care/i);
      if (health) addField("health", health);
      const history = sectionText(/history/i);
      if (history) addField("history", history);

      return { original_name, images, fields };
    });

    const fields = { ...(data.fields as Record<string, unknown>) };

    output = {
      source: "akc",
      url,
      original_name: (data.original_name as string) || "",
      images: Array.from(new Set((data.images as string[]) || [])),
      fields,
      text: "",
    };
  });

  const crawler = new PlaywrightCrawler({ requestHandler: router, headless: true, maxRequestsPerMinute: 60, maxConcurrency: 1, useSessionPool: false });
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



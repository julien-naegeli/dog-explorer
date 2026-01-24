import { PlaywrightCrawler, createPlaywrightRouter } from "crawlee";
import fs from "node:fs/promises";
import path from "node:path";
import { RawBreed } from "./types";

async function saveRawHtml(slug: string, html: string) {
  const targetDir = path.join(process.cwd(), "data", ".cache");
  await fs.mkdir(targetDir, { recursive: true });
  const file = path.join(targetDir, `chewy_${slug}.html`);
  await fs.writeFile(file, html);
}

export async function discover(_crawler: PlaywrightCrawler) {
  const breeds: Array<{ name: string; url: string }> = [];
  
  const router = createPlaywrightRouter();
  router.addDefaultHandler(async ({ page, log }) => {
    await page.goto("https://www.chewy.com/education/dog-breeds", { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("networkidle", { timeout: 10000 }).catch(() => {});

    // Extract all breed links from the glossary sections
    const breedData = await page.evaluate(() => {
      const results: Array<{ name: string; url: string }> = [];
      
      // Find all letter sections containing breed lists
      const letterBoxes = document.querySelectorAll('.Glossary_letter_box__a9Q2f');
      
      for (const box of letterBoxes) {
        // Get all breed links within this letter section
        const links = box.querySelectorAll('a[href*="/dog-breeds/"]');
        
        for (const link of links) {
          const href = (link as HTMLAnchorElement).getAttribute('href');
          const name = (link.textContent || '').trim();
          
          if (href && name) {
            // Convert relative URLs to absolute
            const url = href.startsWith('http') 
              ? href 
              : `https://www.chewy.com${href}`;
            
            results.push({ name, url });
          }
        }
      }
      
      return results;
    });

    breeds.push(...breedData);
    log.info(`Discovered ${breedData.length} breeds from Chewy`);
  });

  const crawler = new PlaywrightCrawler({ 
    requestHandler: router, 
    headless: true, 
    maxRequestsPerMinute: 60, 
    maxConcurrency: 1 
  });
  
  await crawler.run([{ url: "https://www.chewy.com/education/dog-breeds" }]);
  
  return breeds;
}

export async function extractBreed(_crawler: PlaywrightCrawler, url: string): Promise<RawBreed | null> {
  let output: RawBreed | null = null;

  const router = createPlaywrightRouter();
  router.addDefaultHandler(async ({ page, request, log }) => {
    await page.goto(url, { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("networkidle", { timeout: 7000 }).catch(() => {});

    // Gentle scroll to trigger lazy sections/images
    for (let i = 0; i < 3; i++) {
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(350);
    }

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
          const base = (globalThis as unknown as { location?: { origin?: string } }).location?.origin;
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
          if (typeof anyObj["name"] === "string") addField("name_ld", anyObj["name"] as string);
          if (typeof anyObj["description"] === "string") addField("description_ld", anyObj["description"] as string);
          const img = (anyObj as { image?: string | string[] }).image;
          if (typeof img === "string") addField("image_ld", img);
          if (Array.isArray(img)) addField("image_ld_list", img);
        }
      }

      // Images: ONLY from hero carousel/gallery near the top to ensure breed photos
      // Gallery slides: robustly capture hero slider images only
      let allImages: string[] = [];
      const h1 = document.querySelector('h1');
      const h1Top = h1 ? (h1 as HTMLElement).getBoundingClientRect().top : 0;
      const slideRoots = Array.from(document.querySelectorAll(
        "[class^='Gallery_slide__'], [class*=' Gallery_slide__']"
      )) as HTMLElement[];

      const nearTopSlides = slideRoots
        .map((el) => ({ el, rect: el.getBoundingClientRect() }))
        .filter((s) => s.rect && s.rect.top < 2000) // near hero
        .sort((a, b) => Math.abs(a.rect.top - h1Top) - Math.abs(b.rect.top - h1Top) || a.rect.top - b.rect.top)
        .slice(0, 50) // limit
        .map((s) => s.el);

      const imgNodes = nearTopSlides.flatMap((slide) => Array.from(slide.querySelectorAll('img[src], source[srcset]')) as Array<HTMLImageElement | HTMLSourceElement>);
      const srcs = imgNodes.map((el) => {
        const src = (el as HTMLImageElement).getAttribute?.('src') || (el as HTMLImageElement).currentSrc || '';
        const srcset = (el as HTMLSourceElement).getAttribute?.('srcset') || '';
        const firstSrcset = srcset.split(/\s|,/)[0] || '';
        return (src || firstSrcset || '').trim();
      });

      // Also catch background-image on each slide figure
      const bgInSlides = nearTopSlides
        .flatMap((slide) => Array.from(slide.querySelectorAll("[style*='background-image']")) as HTMLElement[])
        .map((el) => el.getAttribute('style') || '')
        .map((style) => {
          const m = style.match(/background-image:\s*url\(["']?([^"')]+)["']?\)/i);
          return m ? m[1] : '';
        });

      function stripSizeSuffix(u: string): string {
        try {
          const url = new URL(u, (globalThis as unknown as { location?: { origin?: string } }).location?.origin);
          const parts = url.pathname.split('/');
          const file = parts.pop() || '';
          const normalized = file.replace(/-\d{2,4}x\d{2,4}(?=\.(?:jpe?g|png|webp)\b)/i, '');
          parts.push(normalized);
          url.pathname = parts.join('/');
          return url.toString();
        } catch { return u; }
      }

      const candidates = [...srcs, ...bgInSlides]
        .filter(Boolean)
        .map(abs)
        .map(stripSizeSuffix)
        .filter((u) => /chewy\.com/i.test(u))
        .filter((u) => /\.(jpe?g|png|webp)(\?|$)/i.test(u));
      allImages = Array.from(new Set(candidates));

      if (!allImages.length) {
        // Fallback: og:image only
        const og = (document.querySelector("meta[property='og:image'][content]") as HTMLMetaElement | null)?.content || '';
        const norm = og ? og.replace(/-\d{2,4}x\d{2,4}(?=\.(?:jpe?g|png|webp)\b)/i, '') : '';
        if (norm) allImages = [abs(norm)];
      }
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

      // Section text: collect common headings into key details
      const headings = Array.from(document.querySelectorAll("h2, h3"));
      function grabSection(titlePattern: RegExp): string | undefined {
        const h = headings.find((x) => titlePattern.test((x.textContent || "").trim()));
        if (!h) return undefined;
        const container = (h.closest("section") as HTMLElement) || (h.parentElement as HTMLElement);
        if (!container) return undefined;
        const chunks = Array.from(container.querySelectorAll("p, li"))
          .map((el) => (el.textContent || "").replace(/\s+/g, " ").trim())
          .filter(Boolean);
        const joined = chunks.join(" \n");
        return joined || undefined;
      }

      const keyDetails: Record<string, unknown> = {};
      const pairs: Array<[RegExp, string]> = [
        [/characteristics|at a glance|overview/i, "characteristics"],
        [/appearance/i, "appearance"],
        [/temperament|personality/i, "temperament"],
        [/care|grooming/i, "care_grooming"],
        [/health/i, "health"],
        [/exercise|activity/i, "exercise"],
        [/training/i, "training"],
        [/history/i, "history"],
        [/nutrition|diet/i, "nutrition"],
      ];
      for (const [re, label] of pairs) {
        const txt = grabSection(re);
        if (txt) keyDetails[label] = txt;
      }
      if (Object.keys(keyDetails).length) addField("key details", keyDetails);

      // Hero key stats (e.g., Temperament, Weight, Height, Life Expectancy, Maintenance Level, Friendliness, Coat Color)
      try {
        const wanted = [
          "Temperament",
          "Weight",
          "Height",
          "Life Expectancy",
          "Maintenance Level",
          "Friendliness",
          "Coat Color",
          "Coat Colors",
          "Coat",
        ];
        const heroStats: Record<string, string> = {};
        const scanEls = Array.from(document.querySelectorAll('main p, main li, main div, main span')) as HTMLElement[];
        for (const el of scanEls) {
          const rect = el.getBoundingClientRect?.();
          if (!rect || rect.top > 1500) continue; // near top of page
          const txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
          if (!txt || !txt.includes(':')) continue;
          for (const k of wanted) {
            const re = new RegExp(`^\n?\s*${k}[:\u2013\u2014]\s*(.+)$`, 'i');
            const m = txt.match(re);
            if (m && m[1]) {
              const val = m[1].split(/\s*[•|\n]\s*/)[0].trim();
              if (val) heroStats[k] = val;
            }
          }
        }
        if (Object.keys(heroStats).length) addField('hero_stats', heroStats);
      } catch {}

      // BreedHeader snapshots + thin meters (structured values very close to hero)
      try {
        const header = document.querySelector("[class*='BreedHeader_content__']") as HTMLElement | null;
        if (header) {
          // Updated date and intro paragraph
          const updated = header.querySelector("[class*='BreedHeader_updated__']")?.textContent || '';
          const intro = header.querySelector("[class*='BreedHeader_intro__'] p")?.textContent || '';
          if (updated) addField('header_updated', updated);
          if (intro) addField('header_intro', intro);

          // Snapshot key/value rows
          const snapshots: Record<string, string> = {};
          const titles = Array.from(header.querySelectorAll("[class*='BreedHeader_snapshotTitle__']"));
          for (const t of titles) {
            const label = (t.textContent || '').replace(/\s+/g, ' ').trim();
            if (!label) continue;
            const gridItem = t.closest("[class*='kib-grid__item']") as HTMLElement | null;
            const valEl = gridItem?.querySelector("[class*='BreedHeader_snapshotContent__']") as HTMLElement | null;
            // Prefer <p> children to avoid tooltip/hidden text
            const ps = valEl ? Array.from(valEl.querySelectorAll('p')) as HTMLParagraphElement[] : [];
            const val = ps.length
              ? ps.map((p) => (p.textContent || '').replace(/\s+/g, ' ').trim()).filter(Boolean).join(' ').trim()
              : ((valEl?.textContent || '').replace(/\s+/g, ' ').trim());
            if (val) snapshots[label] = val;
          }
          if (Object.keys(snapshots).length) addField('header_snapshots', snapshots);

          // Thin meters inside header (Maintenance Level, Friendliness)
          const meterWraps = Array.from(header.querySelectorAll("[class*='TraitMeter_traitMeter__']")) as HTMLElement[];
          const headerMeters: Array<{ id: string; title: string; value: number; min_label?: string; max_label?: string; aria?: string }> = [];
          for (const wrap of meterWraps) {
            const title = (wrap.querySelector('label')?.textContent || '').replace(/\s+/g, ' ').trim();
            const meter = wrap.querySelector('[role="meter"]') as HTMLElement | null;
            if (!title || !meter) continue;
            const ariaNow = meter.getAttribute('aria-valuenow');
            const ariaLabel = meter.getAttribute('aria-label') || '';
            const value = ariaNow ? Number(ariaNow) : (ariaLabel.match(/:\s*(\d+)/)?.[1] ? Number(ariaLabel.match(/:\s*(\d+)/)![1]) : NaN);
            const labels = wrap.querySelectorAll('.TraitMeter_labels__FteFT .TraitMeter_label__FRwHN');
            const minLabel = labels.item(0)?.textContent?.trim() || undefined;
            const maxLabel = labels.item(1)?.textContent?.trim() || undefined;
            if (Number.isFinite(value)) {
              const id = title.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
              headerMeters.push({ id, title, value: value as number, min_label: minLabel, max_label: maxLabel, aria: ariaLabel || undefined });
            }
          }
          if (headerMeters.length) addField('header_meters', headerMeters);
        }
      } catch {}

      // Characteristics tabs with 1..5 meters
      try {
        const container = document.querySelector('[id^="kib-tabs-new"]');
        if (container) {
          const panels = Array.from(container.querySelectorAll('[role="tabpanel"]')) as HTMLElement[];
          const meters: Array<{ category: string; id: string; title: string; value: number; min_label?: string; max_label?: string; aria?: string }>=[];
          for (const panel of panels) {
            const category = (panel.getAttribute('id') || '').toLowerCase();
            const items = Array.from(panel.querySelectorAll('.TraitMeter_traitMeter__Ocybt')) as HTMLElement[];
            for (const it of items) {
              const title = (it.querySelector('label')?.textContent || '').replace(/\s+/g, ' ').trim();
              const meter = it.querySelector('[role="meter"]') as HTMLElement | null;
              const ariaNow = meter?.getAttribute('aria-valuenow');
              const ariaLabel = meter?.getAttribute('aria-label') || '';
              const value = ariaNow ? Number(ariaNow) : (ariaLabel.match(/:\s*(\d+)/)?.[1] ? Number(ariaLabel.match(/:\s*(\d+)/)![1]) : NaN);
              const labels = it.querySelectorAll('.TraitMeter_labels__FteFT .TraitMeter_label__FRwHN');
              const minLabel = labels.item(0)?.textContent?.trim() || undefined;
              const maxLabel = labels.item(1)?.textContent?.trim() || undefined;
              if (title && Number.isFinite(value)) {
                const id = title.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
                meters.push({ category, id, title, value: value as number, min_label: minLabel, max_label: maxLabel, aria: ariaLabel || undefined });
              }
            }
          }
          if (meters.length) addField('traits_meters', meters);
        }
      } catch {}

      // Related breeds extraction
      try {
        const relatedSection = document.querySelector('.BreedArticle_relatedbreeds__BixlY');
        if (relatedSection) {
          const relatedBreeds: Array<{ name: string; url: string; image?: string }> = [];
          const listItems = Array.from(relatedSection.querySelectorAll('li')) as HTMLLIElement[];
          
          for (const li of listItems) {
            const linkEl = li.querySelector('a[href*="/dog-breeds/"]') as HTMLAnchorElement | null;
            const imgEl = li.querySelector('img[alt]') as HTMLImageElement | null;
            const nameEl = li.querySelector('.RelatedBreeds_headline___DUzp a') as HTMLAnchorElement | null;
            
            if (linkEl && nameEl) {
              const name = (nameEl.textContent || '').replace(/\s+/g, ' ').trim();
              const url = abs(linkEl.getAttribute('href') || '');
              const image = imgEl?.getAttribute('src') ? abs(imgEl.getAttribute('src') || '') : undefined;
              
              if (name && url) {
                relatedBreeds.push({ name, url, ...(image && { image }) });
              }
            }
          }
          
          if (relatedBreeds.length) addField('related_breeds', relatedBreeds);
        }
      } catch {}

      return { original_name, images, fields };
    });

    const fields = { ...(data.fields as Record<string, unknown>) };

    output = {
      source: "chewy",
      url,
      original_name: (data.original_name as string) || "",
      images: Array.from(new Set((data.images as string[]) || [])),
      fields,
      text: "",
    };
  });

  const crawler = new PlaywrightCrawler({ requestHandler: router, headless: true, maxRequestsPerMinute: 60, maxConcurrency: 1 });
  await crawler.run([{ url }]);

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

  router.addDefaultHandler(async ({ page, request, log }) => {
    await page.goto(request.url, { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("networkidle", { timeout: 7000 }).catch(() => {});

    // Gentle scroll to trigger lazy sections/images
    for (let i = 0; i < 3; i++) {
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(350);
    }

    // Save raw HTML for analysis
    try {
      const slug = (request.url.split("/").filter(Boolean).pop() || "breed").toLowerCase();
      const html = await page.content();
      await saveRawHtml(slug, html);
    } catch (err) {
      log.debug(`Failed saving raw html: ${String(err)}`);
    }

    // Use the complete extraction logic from extractBreed function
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
          const base = (globalThis as unknown as { location?: { origin?: string } }).location?.origin;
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
          if (typeof anyObj["name"] === "string") addField("name_ld", anyObj["name"] as string);
          if (typeof anyObj["description"] === "string") addField("description_ld", anyObj["description"] as string);
          const img = (anyObj as { image?: string | string[] }).image;
          if (typeof img === "string") addField("image_ld", img);
          if (Array.isArray(img)) addField("image_ld_list", img);
        }
      }

      // Images: ONLY from hero carousel/gallery near the top to ensure breed photos
      let allImages: string[] = [];
      const h1 = document.querySelector('h1');
      const h1Top = h1 ? (h1 as HTMLElement).getBoundingClientRect().top : 0;
      const slideRoots = Array.from(document.querySelectorAll(
        "[class^='Gallery_slide__'], [class*=' Gallery_slide__']"
      )) as HTMLElement[];

      const nearTopSlides = slideRoots
        .map((el) => ({ el, rect: el.getBoundingClientRect() }))
        .filter((s) => s.rect && s.rect.top < 2000)
        .sort((a, b) => Math.abs(a.rect.top - h1Top) - Math.abs(b.rect.top - h1Top) || a.rect.top - b.rect.top)
        .slice(0, 50)
        .map((s) => s.el);

      const imgNodes = nearTopSlides.flatMap((slide) => Array.from(slide.querySelectorAll('img[src], source[srcset]')) as Array<HTMLImageElement | HTMLSourceElement>);
      const srcs = imgNodes.map((el) => {
        const src = (el as HTMLImageElement).getAttribute?.('src') || (el as HTMLImageElement).currentSrc || '';
        const srcset = (el as HTMLSourceElement).getAttribute?.('srcset') || '';
        const firstSrcset = srcset.split(/\s|,/)[0] || '';
        return (src || firstSrcset || '').trim();
      });

      const bgInSlides = nearTopSlides
        .flatMap((slide) => Array.from(slide.querySelectorAll("[style*='background-image']")) as HTMLElement[])
        .map((el) => el.getAttribute('style') || '')
        .map((style) => {
          const m = style.match(/background-image:\s*url\(["']?([^"')]+)["']?\)/i);
          return m ? m[1] : '';
        });

      function stripSizeSuffix(u: string): string {
        try {
          const url = new URL(u, (globalThis as unknown as { location?: { origin?: string } }).location?.origin);
          const parts = url.pathname.split('/');
          const file = parts.pop() || '';
          const normalized = file.replace(/-\d{2,4}x\d{2,4}(?=\.(?:jpe?g|png|webp)\b)/i, '');
          parts.push(normalized);
          url.pathname = parts.join('/');
          return url.toString();
        } catch { return u; }
      }

      const candidates = [...srcs, ...bgInSlides]
        .filter(Boolean)
        .map(abs)
        .map(stripSizeSuffix)
        .filter((u) => /chewy\.com/i.test(u))
        .filter((u) => /\.(jpe?g|png|webp)(\?|$)/i.test(u));
      allImages = Array.from(new Set(candidates));

      if (!allImages.length) {
        const og = (document.querySelector("meta[property='og:image'][content]") as HTMLMetaElement | null)?.content || '';
        const norm = og ? og.replace(/-\d{2,4}x\d{2,4}(?=\.(?:jpe?g|png|webp)\b)/i, '') : '';
        if (norm) allImages = [abs(norm)];
      }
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

      // Section text: collect common headings into key details
      const headings = Array.from(document.querySelectorAll("h2, h3"));
      function grabSection(titlePattern: RegExp): string | undefined {
        const h = headings.find((x) => titlePattern.test((x.textContent || "").trim()));
        if (!h) return undefined;
        const container = (h.closest("section") as HTMLElement) || (h.parentElement as HTMLElement);
        if (!container) return undefined;
        const chunks = Array.from(container.querySelectorAll("p, li"))
          .map((el) => (el.textContent || "").replace(/\s+/g, " ").trim())
          .filter(Boolean);
        const joined = chunks.join(" \n");
        return joined || undefined;
      }

      const keyDetails: Record<string, unknown> = {};
      const pairs: Array<[RegExp, string]> = [
        [/characteristics|at a glance|overview/i, "characteristics"],
        [/appearance/i, "appearance"],
        [/temperament|personality/i, "temperament"],
        [/care|grooming/i, "care_grooming"],
        [/health/i, "health"],
        [/exercise|activity/i, "exercise"],
        [/training/i, "training"],
        [/history/i, "history"],
        [/nutrition|diet/i, "nutrition"],
      ];
      for (const [re, label] of pairs) {
        const txt = grabSection(re);
        if (txt) keyDetails[label] = txt;
      }
      if (Object.keys(keyDetails).length) addField("key details", keyDetails);

      // Hero key stats
      try {
        const wanted = [
          "Temperament", "Weight", "Height", "Life Expectancy", "Maintenance Level", "Friendliness", "Coat Color", "Coat Colors", "Coat",
        ];
        const heroStats: Record<string, string> = {};
        const scanEls = Array.from(document.querySelectorAll('main p, main li, main div, main span')) as HTMLElement[];
        for (const el of scanEls) {
          const rect = el.getBoundingClientRect?.();
          if (!rect || rect.top > 1500) continue;
          const txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
          if (!txt || !txt.includes(':')) continue;
          for (const k of wanted) {
            const re = new RegExp(`^\n?\s*${k}[:\u2013\u2014]\s*(.+)$`, 'i');
            const m = txt.match(re);
            if (m && m[1]) {
              const val = m[1].split(/\s*[•|\n]\s*/)[0].trim();
              if (val) heroStats[k] = val;
            }
          }
        }
        if (Object.keys(heroStats).length) addField('hero_stats', heroStats);
      } catch {}

      // BreedHeader snapshots + thin meters
      try {
        const header = document.querySelector("[class*='BreedHeader_content__']") as HTMLElement | null;
        if (header) {
          const updated = header.querySelector("[class*='BreedHeader_updated__']")?.textContent || '';
          const intro = header.querySelector("[class*='BreedHeader_intro__'] p")?.textContent || '';
          if (updated) addField('header_updated', updated);
          if (intro) addField('header_intro', intro);

          const snapshots: Record<string, string> = {};
          const titles = Array.from(header.querySelectorAll("[class*='BreedHeader_snapshotTitle__']"));
          for (const t of titles) {
            const label = (t.textContent || '').replace(/\s+/g, ' ').trim();
            if (!label) continue;
            const gridItem = t.closest("[class*='kib-grid__item']") as HTMLElement | null;
            const valEl = gridItem?.querySelector("[class*='BreedHeader_snapshotContent__']") as HTMLElement | null;
            const ps = valEl ? Array.from(valEl.querySelectorAll('p')) as HTMLParagraphElement[] : [];
            const val = ps.length
              ? ps.map((p) => (p.textContent || '').replace(/\s+/g, ' ').trim()).filter(Boolean).join(' ').trim()
              : ((valEl?.textContent || '').replace(/\s+/g, ' ').trim());
            if (val) snapshots[label] = val;
          }
          if (Object.keys(snapshots).length) addField('header_snapshots', snapshots);

          const meterWraps = Array.from(header.querySelectorAll("[class*='TraitMeter_traitMeter__']")) as HTMLElement[];
          const headerMeters: Array<{ id: string; title: string; value: number; min_label?: string; max_label?: string; aria?: string }> = [];
          for (const wrap of meterWraps) {
            const title = (wrap.querySelector('label')?.textContent || '').replace(/\s+/g, ' ').trim();
            const meter = wrap.querySelector('[role="meter"]') as HTMLElement | null;
            if (!title || !meter) continue;
            const ariaNow = meter.getAttribute('aria-valuenow');
            const ariaLabel = meter.getAttribute('aria-label') || '';
            const value = ariaNow ? Number(ariaNow) : (ariaLabel.match(/:\s*(\d+)/)?.[1] ? Number(ariaLabel.match(/:\s*(\d+)/)![1]) : NaN);
            const labels = wrap.querySelectorAll('.TraitMeter_labels__FteFT .TraitMeter_label__FRwHN');
            const minLabel = labels.item(0)?.textContent?.trim() || undefined;
            const maxLabel = labels.item(1)?.textContent?.trim() || undefined;
            if (Number.isFinite(value)) {
              const id = title.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
              headerMeters.push({ id, title, value: value as number, min_label: minLabel, max_label: maxLabel, aria: ariaLabel || undefined });
            }
          }
          if (headerMeters.length) addField('header_meters', headerMeters);
        }
      } catch {}

      // Characteristics tabs with 1..5 meters
      try {
        const container = document.querySelector('[id^="kib-tabs-new"]');
        if (container) {
          const panels = Array.from(container.querySelectorAll('[role="tabpanel"]')) as HTMLElement[];
          const meters: Array<{ category: string; id: string; title: string; value: number; min_label?: string; max_label?: string; aria?: string }>=[];
          for (const panel of panels) {
            const category = (panel.getAttribute('id') || '').toLowerCase();
            const items = Array.from(panel.querySelectorAll('.TraitMeter_traitMeter__Ocybt')) as HTMLElement[];
            for (const it of items) {
              const title = (it.querySelector('label')?.textContent || '').replace(/\s+/g, ' ').trim();
              const meter = it.querySelector('[role="meter"]') as HTMLElement | null;
              const ariaNow = meter?.getAttribute('aria-valuenow');
              const ariaLabel = meter?.getAttribute('aria-label') || '';
              const value = ariaNow ? Number(ariaNow) : (ariaLabel.match(/:\s*(\d+)/)?.[1] ? Number(ariaLabel.match(/:\s*(\d+)/)![1]) : NaN);
              const labels = it.querySelectorAll('.TraitMeter_labels__FteFT .TraitMeter_label__FRwHN');
              const minLabel = labels.item(0)?.textContent?.trim() || undefined;
              const maxLabel = labels.item(1)?.textContent?.trim() || undefined;
              if (title && Number.isFinite(value)) {
                const id = title.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
                meters.push({ category, id, title, value: value as number, min_label: minLabel, max_label: maxLabel, aria: ariaLabel || undefined });
              }
            }
          }
          if (meters.length) addField('traits_meters', meters);
        }
      } catch {}

      // Related breeds extraction
      try {
        const relatedSection = document.querySelector('.BreedArticle_relatedbreeds__BixlY');
        if (relatedSection) {
          const relatedBreeds: Array<{ name: string; url: string; image?: string }> = [];
          const listItems = Array.from(relatedSection.querySelectorAll('li')) as HTMLLIElement[];
          
          for (const li of listItems) {
            const linkEl = li.querySelector('a[href*="/dog-breeds/"]') as HTMLAnchorElement | null;
            const imgEl = li.querySelector('img[alt]') as HTMLImageElement | null;
            const nameEl = li.querySelector('.RelatedBreeds_headline___DUzp a') as HTMLAnchorElement | null;
            
            if (linkEl && nameEl) {
              const name = (nameEl.textContent || '').replace(/\s+/g, ' ').trim();
              const url = abs(linkEl.getAttribute('href') || '');
              const image = imgEl?.getAttribute('src') ? abs(imgEl.getAttribute('src') || '') : undefined;
              
              if (name && url) {
                relatedBreeds.push({ name, url, ...(image && { image }) });
              }
            }
          }
          
          if (relatedBreeds.length) addField('related_breeds', relatedBreeds);
        }
      } catch {}

      return { original_name, images, fields };
    });

    const output: RawBreed = {
      source: "chewy",
      url: request.loadedUrl || request.url,
      original_name: (data.original_name as string) || "",
      images: Array.from(new Set((data.images as string[]) || [])),
      fields: data.fields as Record<string, unknown>,
      text: "",
    };

    const url = request.loadedUrl || request.url;
    results.set(url, output);
    done += 1;
    options.onProgress?.(done, total, output.original_name);
  });

  const crawler = new PlaywrightCrawler({
    requestHandler: router,
    maxRequestsPerMinute: Math.max(60, Number(options.maxRPM ?? 240)),
    maxConcurrency: Math.max(1, Number(options.maxConcurrency ?? 6)),
    headless: true,
    useSessionPool: false,
  });

  await crawler.run(urls.map((u) => ({ url: u })));
  
  // Return in the same order as input URLs
  return urls.map((u) => results.get(u)!).filter(Boolean);
}



import { PlaywrightCrawler, createPlaywrightRouter } from "crawlee";
import fs from "node:fs/promises";
import path from "node:path";
import { RawBreed } from "./types";

const DIRECTORY_URL = "https://www.thekennelclub.org.uk/search/breeds-a-to-z/";

/*
  Kennel Club UK strategy:
  - Parse the list page to get breed URLs
  - Visit each individual breed page to extract detailed information
*/

type ParsedBreed = {
  name: string;
  url?: string;
  group?: string;
  characteristics: Record<string, string>;
};

let parsedByNameCache: Map<string, ParsedBreed> | null = null;

async function saveRawHtmlList(html: string) {
  const targetDir = path.join(process.cwd(), "data", ".cache");
  await fs.mkdir(targetDir, { recursive: true });
  const file = path.join(targetDir, `kennelclub_uk_list.html`);
  await fs.writeFile(file, html);
}



function encodeBreedInUrl(name: string): string {
  const u = new URL(DIRECTORY_URL);
  u.hash = `breed=${encodeURIComponent(name)}`;
  return u.toString();
}

export async function discover() {
  // Load the list page and parse all breed names, returning virtual URLs that include a #breed=Name hash
  if (!parsedByNameCache) {
    const router = createPlaywrightRouter();
    router.addDefaultHandler(async ({ page }) => {
      await page.goto(DIRECTORY_URL, { waitUntil: "domcontentloaded" });
      await page.waitForLoadState("networkidle", { timeout: 7000 }).catch(() => {});
      const html = await page.content();
      await saveRawHtmlList(html);

      const parsed = await page.evaluate(() => {
        const results: Array<{ name: string; url?: string; group?: string; characteristics: Record<string, string> }> = [];



        // Find all breed cards using the specific structure from The Kennel Club
        const breedCards = document.querySelectorAll('.m-breed-card');
        
        breedCards.forEach(card => {
          // Extract breed name from the title
          const titleElement = card.querySelector('.m-breed-card__title');
          const name = titleElement?.textContent?.trim();
          
          // Extract group from category
          const categoryElement = card.querySelector('.m-breed-card__category');
          const group = categoryElement?.textContent?.trim();
          
          // Extract URL from the link
          const linkElement = card.querySelector('.m-breed-card__link') as HTMLAnchorElement;
          const url = linkElement?.href;
          
          if (!name) return;
          
          // Extract characteristics from the breed summary
          const characteristics: Record<string, string> = {};
          const summaryItems = card.querySelectorAll('.m-breed-summary__item');
          
          summaryItems.forEach(item => {
            const keyElement = item.querySelector('.m-breed-summary__key-label');
            const valueElement = item.querySelector('.m-breed-summary__value');
            
            if (keyElement && valueElement) {
              const key = keyElement.textContent?.trim();
              const value = valueElement.textContent?.trim();
              
              if (key && value) {
                characteristics[key] = value;
              }
            }
          });
          
          results.push({
            name,
            url: url ? new URL(url, 'https://www.thekennelclub.org.uk').href : undefined,
            group,
            characteristics
          });
        });

        return results;
      });

      parsedByNameCache = new Map(parsed.map((p) => [p.name, p]));
    });

    const loader = new PlaywrightCrawler({ requestHandler: router, headless: true, maxRequestsPerMinute: 60, maxConcurrency: 1 });
    await loader.run([{ url: DIRECTORY_URL }]);
  }

  const breeds = Array.from(parsedByNameCache?.values() || []).map((b) => ({ name: b.name, url: encodeBreedInUrl(b.name) }));
  return breeds;
}

export async function extractBreed(crawler: PlaywrightCrawler, url: string): Promise<RawBreed | null> {
  // Ensure cache is populated by calling discover if needed
  if (!parsedByNameCache) {
    await discover();
  }

  // Parse breed name from hash (#breed=Name)
  let nameFromUrl = "";
  try {
    const u = new URL(url);
    const hash = u.hash.replace(/^#/, "");
    const params = new URLSearchParams(hash);
    const b = params.get("breed");
    if (b) nameFromUrl = decodeURIComponent(b);
  } catch {}

  if (!nameFromUrl) return null;
  const parsed = parsedByNameCache?.get(nameFromUrl);
  if (!parsed) return null;

  // Visit the actual breed page if we have a URL
  if (!parsed.url) {
    // Fallback to basic info from cached data
    const fields: Record<string, unknown> = {
      group: parsed.group,
      ...parsed.characteristics,
    };

    return {
      source: "kennelclub_uk",
      url: DIRECTORY_URL,
      original_name: parsed.name,
      images: [],
      fields,
      text: "",
    };
  }

  // Extract detailed information from the individual breed page
  const router = createPlaywrightRouter();
  let extractedData: RawBreed | null = null;

  router.addDefaultHandler(async ({ page }) => {
    await page.goto(parsed.url!, { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("networkidle", { timeout: 10000 }).catch(() => {});

    const detailedData = await page.evaluate(() => {
      function text(el: Element | null | undefined): string {
        return (el?.textContent || "").replace(/\s+/g, " ").trim();
      }



      // Extract breed category
      const categoryEl = document.querySelector(".o-breed-header__category");
      const breed_category = categoryEl ? text(categoryEl) : undefined;

      // Extract breed tagline
      const taglineEl = document.querySelector(".o-breed-header__tagline");
      const breed_tagline = taglineEl ? text(taglineEl) : undefined;

      // Extract about section - look for the About this breed section
      let about = "";
      const aboutSections = Array.from(document.querySelectorAll("h2")).filter(h => 
        text(h).toLowerCase().includes("about this breed")
      );
      
      if (aboutSections.length > 0) {
        const aboutSection = aboutSections[0].closest("section");
        if (aboutSection) {
          // Look for the first span in the wysiwyg content
          const wysiwyg = aboutSection.querySelector(".a-wysiwyg");
          if (wysiwyg) {
            const firstSpan = wysiwyg.querySelector("p span");
            if (firstSpan) {
              about = text(firstSpan);
            }
          }
        }
      }

      // Extract images from gallery
      const images: string[] = [];
      const galleryLinks = document.querySelectorAll(".m-gallery__link");
      galleryLinks.forEach(link => {
        const href = (link as HTMLAnchorElement).href;
        if (href && href.includes("thekennelclub.org.uk/media/")) {
          // Get the full-size image URL
          const fullSizeUrl = href.replace(/\?.*$/, "?rmode=pad&width=1000");
          if (!images.includes(fullSizeUrl)) {
            images.push(fullSizeUrl);
          }
        }
      });



      // Extract color information - just the breed standard colors list
      const colors: string[] = [];

      const colorPanel = document.querySelector("[data-label='Colours ']") || document.querySelector("[data-label='Colours']");
      if (colorPanel) {
        const colorContent = colorPanel.querySelector(".a-wysiwyg");
        if (colorContent) {
          // Extract breed standard colors - look for UL after "Breed Standard colours" heading
          const allElements = Array.from(colorContent.querySelectorAll("*"));
          let foundStandardHeading = false;
          
          for (const element of allElements) {
            if (element.tagName === "H3" && text(element).toLowerCase().includes("breed standard")) {
              foundStandardHeading = true;
              continue;
            }
            
            if (foundStandardHeading && element.tagName === "UL") {
              const colorItems = element.querySelectorAll("li span");
              colorItems.forEach(item => {
                const colorName = text(item);
                if (colorName) colors.push(colorName);
              });
              break;
            }
          }
        }
      }

      // Find breed standard link for later processing
      let breedStandardUrl = "";
      const breedStandardLink = document.querySelector('a[href*="/breed-standards/"]') as HTMLAnchorElement;
      if (breedStandardLink) {
        breedStandardUrl = new URL(breedStandardLink.href, 'https://www.thekennelclub.org.uk').href;
      }

      return {
        breed_category,
        breed_tagline,
        about,
        colors,
        images,
        breedStandardUrl
      };
    });

    // Extract breed standard information if URL is available
    let breed_standard: Record<string, string> = {};
    if (detailedData.breedStandardUrl) {
      try {
        await page.goto(detailedData.breedStandardUrl, { waitUntil: "domcontentloaded" });
        await page.waitForLoadState("networkidle", { timeout: 10000 }).catch(() => {});
        
        breed_standard = await page.evaluate(() => {
          const sections: Record<string, string> = {};
          
          function text(el: Element | null | undefined): string {
            return (el?.textContent || "").replace(/\s+/g, " ").trim();
          }
          
          // Find all h2 elements within the wysiwyg content
          const wysiwygContent = document.querySelector('.a-wysiwyg');
          if (wysiwygContent) {
            const headings = wysiwygContent.querySelectorAll('h2');
            
            headings.forEach(heading => {
              const title = text(heading);
              if (!title) return;
              
              // Get the next div sibling which contains the content
              const nextElement = heading.nextElementSibling;
              if (nextElement && nextElement.tagName === 'DIV') {
                const content = text(nextElement);
                if (content) {
                  sections[title] = content;
                }
              }
            });
          }
          
          return sections;
        });
      } catch (error) {
        console.warn(`Failed to load breed standard for ${detailedData.breedStandardUrl}:`, error);
      }
    }

    // Combine with original characteristics
    const fields: Record<string, unknown> = {
      group: parsed.group,
      ...parsed.characteristics,
      breed_category: detailedData.breed_category,
      breed_tagline: detailedData.breed_tagline,
      about: detailedData.about,
      colors: detailedData.colors,
      breed_standard: breed_standard,
    };

    extractedData = {
      source: "kennelclub_uk",
      url: parsed.url || DIRECTORY_URL,
      original_name: parsed.name,
      images: detailedData.images,
      fields,
      text: "",
    };
  });

  const detailCrawler = new PlaywrightCrawler({ 
    requestHandler: router, 
    headless: true, 
    maxRequestsPerMinute: 30, 
    maxConcurrency: 1 
  });
  
  await detailCrawler.run([{ url: parsed.url }]);
  
  return extractedData;
}

export async function extractMany(
  urls: string[],
  options: { maxConcurrency?: number; maxRPM?: number; onProgress?: (done: number, total: number, name?: string) => void } = {},
): Promise<RawBreed[]> {
  const results: RawBreed[] = [];
  const total = urls.length;
  let done = 0;

  // Create a single crawler instance for all extractions
  const dummyCrawler = new PlaywrightCrawler({ 
    requestHandler: createPlaywrightRouter(), 
    headless: true,
    maxRequestsPerMinute: Math.max(30, Number(options.maxRPM ?? 60)),
    maxConcurrency: Math.max(1, Number(options.maxConcurrency ?? 1))
  });

  // Process URLs sequentially to avoid crawler conflicts
  for (const url of urls) {
    try {
      const rb = await extractBreed(dummyCrawler, url);
      if (rb) {
        results.push(rb);
        options.onProgress?.(done + 1, total, rb.original_name);
      }
    } catch (error) {
      console.error(`Failed to extract ${url}:`, error);
    }
    done += 1;
  }
  
  return results;
}



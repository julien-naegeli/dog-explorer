import { PlaywrightCrawler, createPlaywrightRouter, type PlaywrightLaunchContext, type PlaywrightCrawlingContext, log } from "crawlee";
import { RawBreed } from "./types";
import * as fs from "fs";
import * as path from "path";
import { JSDOM } from "jsdom";

const LOCAL_HTML_FILE = path.join(process.cwd(), "data", "dogtime_breeds.html");

export async function discover() {
  // Read breeds from local HTML file instead of crawling
  log.info("🔍 Reading DogTime breeds from local HTML file...");
  
  try {
    const htmlContent = fs.readFileSync(LOCAL_HTML_FILE, 'utf-8');
    const dom = new JSDOM(htmlContent);
    const document = dom.window.document;
    
    const results: Array<{ name: string; url: string; isMix?: boolean }> = [];
    const seen = new Set<string>();
    
    // Find all breed links
    const breedLinks = document.querySelectorAll('a[href*="/dog-breeds/"]');
    
    for (const link of breedLinks) {
      const href = link.getAttribute('href');
      const title = link.getAttribute('title') || link.textContent?.trim() || '';
      
      if (!href || !title) continue;
      
      // Skip directory pages and other non-breed links
      if (href === '/dog-breeds' || href === '/dog-breeds/' || 
          href.includes('/groups/') || href.includes('/characteristics/') ||
          href.endsWith('/dog-breeds')) continue;
      
      // Convert relative URLs to absolute
      let fullUrl: string;
      if (href.startsWith('http')) {
        fullUrl = href;
      } else {
        fullUrl = `https://dogtime.com${href}`;
      }
      
      // Skip duplicates
      if (seen.has(fullUrl)) continue;
      seen.add(fullUrl);
      
      // Extract breed name from URL if title is not descriptive
      let breedName = title;
      if (!breedName || breedName.length < 2) {
        const urlParts = href.split('/');
        const slug = urlParts[urlParts.length - 1] || urlParts[urlParts.length - 2];
        breedName = slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      }
      
      // Check if this appears to be a mix breed based on the name or URL
      const isMix = breedName.toLowerCase().includes('mix') || 
                   href.toLowerCase().includes('-mix') ||
                   breedName.toLowerCase().includes('oodle') ||
                   breedName.toLowerCase().includes('poo');
      
      results.push({
        name: breedName,
        url: fullUrl,
        isMix
      });
    }
    
    const mixBreeds = results.filter(r => r.isMix).length;
    log.info(`🎉 Found ${results.length} breed links in local HTML file (${mixBreeds} appear to be mix breeds)`);
    return results;
    
  } catch (error) {
    log.error(`❌ Failed to read local HTML file: ${error}`);
    return [];
  }
}

async function extractOne({ page, request, log }: PlaywrightCrawlingContext): Promise<RawBreed | null> {
  let output: RawBreed | null = null;
  try {
    log.debug(`Extracting data from: ${request.url}`);
    
    // Wait for the main content to load
    await page.waitForLoadState("domcontentloaded", { timeout: 30000 });
    await page.waitForTimeout(2000);
    
    // Extract the breed name from the URL or page
    const urlSlug = request.url.split("/").pop() || "";
    const cleanSlug = urlSlug.replace(/-/g, " ");
    const breedName = cleanSlug.replace(/\b\w/g, l => l.toUpperCase());
    
    log.debug(`Processing breed: ${breedName}`);
    
    // Extract taxonomy tags to identify mix breeds and parent breeds
    const taxonomyData = await page.evaluate(() => {
      const tags: string[] = [];
      const mixTags: string[] = [];
      const parentBreeds: string[] = [];
      
      // Find the taxonomy tags section
      const taxonomySection = document.querySelector('.taxonomy-post_tag.xe-article-tags.wp-block-post-terms');
      if (taxonomySection) {
        const tagLinks = taxonomySection.querySelectorAll('a[rel="tag"]');
        
        tagLinks.forEach(link => {
          const tagText = link.textContent?.trim();
          const tagHref = link.getAttribute('href');
          
          if (tagText && tagHref) {
            tags.push(tagText);
            
            // Check if this is a mix tag
            if (tagText.toLowerCase().includes('mix')) {
              mixTags.push(tagText);
              
              // Extract parent breed from mix tag (e.g., "american eskimo dog mix" -> "american eskimo dog")
              const parentBreed = tagText.replace(/\s+mix$/i, '').trim();
              if (parentBreed && parentBreed !== tagText) {
                parentBreeds.push(parentBreed);
              }
            }
          }
        });
      }
      
      return {
        tags,
        mixTags,
        parentBreeds: [...new Set(parentBreeds)], // Remove duplicates
        isMixBreed: mixTags.length > 0
      };
    });
    
    // Extract all the structured data
    const extractedData = await page.evaluate(() => {
      const data: Record<string, unknown> = {};
      const textSections: Record<string, string> = {};
      
      // Detect page format by checking for star ratings
      const ratingContainers = document.querySelectorAll('.xe-breed-star-rating');
      const hasStarRatings = ratingContainers.length > 0;
      
      // Only extract star ratings if they exist (old format)
      if (hasStarRatings) {
        ratingContainers.forEach(container => {
          // Find the associated heading
          const parent = container.closest('summary, li, div');
          if (!parent) return;
          
          const heading = parent.querySelector('h2, h3, h4, .xe-breed-accordion__summary-heading, .xe-breed-characteristics-list__heading');
          if (!heading) return;
          
          const charName = heading.textContent.trim().toLowerCase();
          
          // Count selected stars
          const selectedStars = container.querySelectorAll('.xe-breed-star--selected').length;
          
          if (selectedStars > 0) {
            data[charName] = selectedStars;
            data[`${charName} (rating)`] = `${selectedStars}/5`;
          }
        });
      } else {
        // New format: Extract characteristics from text-based sections
        // Look for "characteristics" section with bullet points
        const characteristicsH2 = Array.from(document.querySelectorAll('h2')).find(h => 
          h.textContent.toLowerCase().includes('characteristics')
        );
        
        if (characteristicsH2) {
          let nextEl = characteristicsH2.nextElementSibling;
          while (nextEl && nextEl.tagName !== 'H2') {
            if (nextEl.tagName === 'UL') {
              const items = nextEl.querySelectorAll('li');
              items.forEach(li => {
                const text = li.textContent.trim();
                const match = text.match(/\*\*([^:]+):\*\*\s*(.+)/);
                if (match) {
                  const key = match[1].trim().toLowerCase();
                  const value = match[2].trim();
                  // Store as text characteristics, not ratings
                  textSections[key] = value;
                }
              });
            }
            nextEl = nextEl.nextElementSibling;
          }
        }
      }
      
      // Extract description from first paragraphs
      const article = document.querySelector('article, main');
      if (article) {
        const paras = article.querySelectorAll('p');
        const firstParas = Array.from(paras).slice(0, 5);
        const description = firstParas.map(p => p.textContent.trim()).filter(t => t.length > 50).join('\n\n');
        if (description) {
          textSections.description = description;
          textSections.overview = description; // Use description as overview
        }
      }
      
      // ========== Extract from Statistics Section (right panel) ==========
      // The statistics section uses h6 headings for labels and h5 headings for values
      // Structure: parent container with "Statistics" label, then pairs of h6 (label) + h5 (value)
      
      // Find all h6 elements that could be stat labels
      const allH6s = Array.from(document.querySelectorAll('h6'));
      
      for (const h6 of allH6s) {
        const label = h6.textContent.trim().toLowerCase();
        const h5 = h6.nextElementSibling;
        
        if (!h5 || h5.tagName !== 'H5') continue;
        
        const value = h5.textContent.trim();
        
        if (label.includes('dog breed group') || label.includes('breed group')) {
          // Extract breed group from the link if present, otherwise use text
          const link = h5.querySelector('a');
          textSections.breed_group = link ? link.textContent.trim() : value;
        } else if (label.includes('height')) {
          // Extract all height values and find min/max
          const heightNumbers = value.match(/\d+/g);
          if (heightNumbers && heightNumbers.length >= 2) {
            const heights = heightNumbers.map(Number);
            data.height_min = Math.min(...heights);
            data.height_max = Math.max(...heights);
          } else if (heightNumbers && heightNumbers.length === 1) {
            // Single value like "over 22 inches"
            data.height_min = parseInt(heightNumbers[0]);
            data.height_max = parseInt(heightNumbers[0]);
          }
          textSections.height_description = value;
        } else if (label.includes('weight')) {
          // Extract all weight values and find min/max
          const weightNumbers = value.match(/\d+/g);
          if (weightNumbers && weightNumbers.length >= 2) {
            const weights = weightNumbers.map(Number);
            data.weight_min = Math.min(...weights);
            data.weight_max = Math.max(...weights);
          } else if (weightNumbers && weightNumbers.length === 1) {
            data.weight_min = parseInt(weightNumbers[0]);
            data.weight_max = parseInt(weightNumbers[0]);
          }
          textSections.weight_description = value;
        } else if (label.includes('life')) {
          const lifespanNumbers = value.match(/\d+/g);
          if (lifespanNumbers && lifespanNumbers.length >= 2) {
            const lifespans = lifespanNumbers.map(Number);
            data.lifespan_min = Math.min(...lifespans);
            data.lifespan_max = Math.max(...lifespans);
          }
        }
      }
      
      // Also try the old section.xe-breed-statistic selector as fallback
      const statisticsSection = document.querySelector('section.xe-breed-statistic');
      if (statisticsSection && !textSections.breed_group) {
        const breedGroupLink = statisticsSection.querySelector('h5.breed-statistic-description a');
        if (breedGroupLink) {
          textSections.breed_group = breedGroupLink.textContent.trim();
        }
      }
      
      // ========== Extract Highlights Section ==========
      const highlightsField = document.querySelector('.xe-breed-card__description-field.special');
      if (highlightsField) {
        const highlightsContent = highlightsField.querySelector('.xe-breed-card__description-field-content');
        if (highlightsContent) {
          // Extract list items if present
          const listItems = highlightsContent.querySelectorAll('li');
          if (listItems.length > 0) {
            const highlights = Array.from(listItems).map(li => li.textContent.trim()).filter(t => t.length > 10);
            textSections.highlights = highlights.join('\n• ');
            data.highlights_list = highlights;
          } else {
            // Extract paragraphs
            const paras = highlightsContent.querySelectorAll('p');
            if (paras.length > 0) {
              textSections.highlights = Array.from(paras).map(p => p.textContent.trim()).filter(t => t.length > 10).join('\n\n');
            } else {
              // Fallback to full text content
              const text = highlightsContent.textContent.trim();
              if (text.length > 20) {
                textSections.highlights = text;
              }
            }
          }
        } else {
          // No separate content element, extract from field directly
          const titleEl = highlightsField.querySelector('.xe-breed-card__description-field-title');
          let text = highlightsField.textContent.trim();
          if (titleEl) {
            text = text.replace(titleEl.textContent.trim(), '').trim();
          }
          if (text.length > 20) {
            textSections.highlights = text;
          }
        }
      }
      
      // ========== Extract Quick Facts (fallback for missing data) ==========
      const quickFacts: Record<string, string> = {};
      const quickFactsH2 = Array.from(document.querySelectorAll('h2')).find(h => 
        h.textContent.trim().toLowerCase() === 'quick facts'
      );
      
      if (quickFactsH2) {
        const ul = quickFactsH2.nextElementSibling;
        if (ul && ul.tagName === 'UL') {
          const items = ul.querySelectorAll('li');
          items.forEach(li => {
            const text = li.textContent.trim();
            // Parse "Label: Value" format
            const match = text.match(/^([^:]+):\s*(.+)$/);
            if (match) {
              const key = match[1].trim().toLowerCase();
              const value = match[2].trim();
              quickFacts[key] = value;
            }
          });
        }
      }
      
      // Map quick facts to structured fields (only if not already set from statistics)
      if (!textSections.breed_group && quickFacts['breed group']) {
        textSections.breed_group = quickFacts['breed group'];
      }
      if (!textSections.origin && quickFacts['origin']) {
        textSections.origin = quickFacts['origin'];
      }
      
      // Extract weight from quick facts (fallback)
      if (!data.weight_min && quickFacts['weight']) {
        const weightMatch = quickFacts['weight'].match(/(\d+)\s*(?:to|-)\s*(\d+)\s*pounds/i);
        if (weightMatch) {
          data.weight_min = parseInt(weightMatch[1]);
          data.weight_max = parseInt(weightMatch[2]);
        }
      }
      // Extract height (fallback)
      if (!data.height_min && quickFacts['height']) {
        const heightMatch = quickFacts['height'].match(/(\d+)\s*(?:to|-)\s*(\d+)\s*inches/i);
        if (heightMatch) {
          data.height_min = parseInt(heightMatch[1]);
          data.height_max = parseInt(heightMatch[2]);
        }
      }
      // Extract lifespan (fallback)
      if (!data.lifespan_min && (quickFacts['lifespan'] || quickFacts['life span'])) {
        const lifespanStr = quickFacts['lifespan'] || quickFacts['life span'];
        const lifespanMatch = lifespanStr.match(/(\d+)\s*(?:to|-)\s*(\d+)\s*years/i);
        if (lifespanMatch) {
          data.lifespan_min = parseInt(lifespanMatch[1]);
          data.lifespan_max = parseInt(lifespanMatch[2]);
        }
      }
      // Store size description if present
      if (quickFacts['size']) {
        textSections.size_description = quickFacts['size'];
      }
      // Store temperament if present
      if (quickFacts['temperament']) {
        textSections.temperament_description = quickFacts['temperament'];
      }
      
      // ========== Extract text content from .xe-breed-card__description-field divs ==========
      // This handles the old-style DogTime layout with structured description fields
      const descriptionFields = document.querySelectorAll('.xe-breed-card__description-field:not(.special)');
      descriptionFields.forEach(field => {
        const titleEl = field.querySelector('.xe-breed-card__description-field-title');
        const contentEl = field.querySelector('.xe-breed-card__description-field-content');
        
        if (titleEl && contentEl) {
          const title = titleEl.textContent.trim().toLowerCase();
          
          // Extract paragraphs
          const paragraphs = Array.from(contentEl.querySelectorAll('p'))
            .map(p => p.textContent.trim())
            .filter(t => t.length > 30);
          
          // Also extract list items (for rescue groups, etc.)
          const listItems = Array.from(contentEl.querySelectorAll('li'))
            .map(li => li.textContent.trim())
            .filter(t => t.length > 10);
          
          const content = [...paragraphs, ...listItems].join('\n\n');
          
          if (content.length > 50) {
            if (title.includes('history')) {
              textSections.history = content;
            } else if (title.includes('size')) {
              textSections.size_description = content;
              // Only extract weight/height from size text if not already set from statistics panel
              if (!data.weight_min) {
                const weightMatch = content.match(/(\d+)\s*(?:to|-)\s*(\d+)\s*pounds/i);
                if (weightMatch) {
                  data.weight_min = parseInt(weightMatch[1]);
                  data.weight_max = parseInt(weightMatch[2]);
                }
              }
              if (!data.height_min) {
                const heightMatch = content.match(/(\d+)\s*(?:to|-)\s*(\d+)\s*inches/i);
                if (heightMatch) {
                  data.height_min = parseInt(heightMatch[1]);
                  data.height_max = parseInt(heightMatch[2]);
                }
              }
            } else if (title.includes('personality') || title.includes('temperament')) {
              textSections.personality = content;
            } else if (title.includes('care') && !title.includes('health')) {
              textSections.care = content;
            } else if (title.includes('coat') && title.includes('grooming')) {
              // "Afador Coat Color And Grooming"
              textSections.coat_color_and_grooming = content;
            } else if (title.includes('coat') || title.includes('color')) {
              // Fallback for other coat-related sections
              textSections.coat_description = content;
            } else if (title.includes('children') || title.includes('pets')) {
              textSections.children_and_other_pets = content;
            } else if (title.includes('rescue')) {
              textSections.rescue_groups = content;
            } else if (title.includes('health')) {
              if (!textSections.health_summary) {
                textSections.health_summary = content;
              } else {
                textSections.health_summary += '\n\n' + content;
              }
            } else if (title.includes('training')) {
              if (title.includes('socialization')) {
                textSections.training_socialization_description = content;
              } else {
                textSections.training_tips = content;
              }
            } else if (title.includes('feeding')) {
              textSections.feeding = content;
            }
          }
        }
      });
      
      // ========== GENERIC SECTION EXTRACTION ==========
      // Extract ALL sections from H2/H3 headings without hardcoding specific titles
      // This captures any section on the page with its content
      
      // Helper function to normalize heading text to a key
      const normalizeToKey = (text: string): string => {
        return text
          .toLowerCase()
          .replace(/[^a-z0-9\s]/g, '') // Remove special chars
          .replace(/\s+/g, '_')        // Replace spaces with underscores
          .replace(/^_+|_+$/g, '')     // Trim leading/trailing underscores
          .substring(0, 60);           // Limit key length
      };
      
      // Find the main content area
      const mainContent = document.querySelector('main, article, .entry-content, .wp-block-post-content');
      
      if (mainContent) {
        // Get all H2 and H3 headings in order
        const headings = Array.from(mainContent.querySelectorAll('h2, h3'));
        
        for (let i = 0; i < headings.length; i++) {
          const heading = headings[i] as HTMLElement;
          const headingText = heading.textContent?.trim() || '';
          const headingLevel = parseInt(heading.tagName.substring(1)); // 2 or 3
          
          // Skip empty headings or very short ones
          if (headingText.length < 3) continue;
          
          // Skip headings that are just navigation/UI elements
          const skipPatterns = ['trending', 'statistics', 'share article', 'menu', 'search', 'advertisement'];
          if (skipPatterns.some(p => headingText.toLowerCase().includes(p))) continue;
          
          // Collect content after this heading until the next heading of same or higher level
          const contentParts: string[] = [];
          let nextEl = heading.nextElementSibling;
          let iterations = 0;
          const maxIterations = 50; // Prevent infinite loops
          
          while (nextEl && iterations < maxIterations) {
            // Stop if we hit another heading of same or higher level
            if (nextEl.matches('h1, h2') || (headingLevel === 3 && nextEl.matches('h3'))) {
              break;
            }
            
            // Skip separators, iframes, ads, related article blocks, figures with just images
            if (nextEl.tagName === 'HR' ||
                nextEl.tagName === 'IFRAME' ||
                nextEl.matches('article, .wp-block-post-template, [class*="ad-"], [class*="advertisement"]') ||
                (nextEl.tagName === 'FIGURE' && !nextEl.querySelector('figcaption'))) {
              nextEl = nextEl.nextElementSibling;
              iterations++;
              continue;
            }
            
            // Extract text from paragraphs
            if (nextEl.tagName === 'P') {
              const text = nextEl.textContent?.trim() || '';
              if (text.length > 30) {
                contentParts.push(text);
              }
            }
            // Extract from lists
            else if (nextEl.tagName === 'UL' || nextEl.tagName === 'OL') {
              const items = Array.from(nextEl.querySelectorAll('li'))
                .map(li => (li as HTMLElement).textContent?.trim() || '')
                .filter(t => t.length > 10);
              if (items.length > 0) {
                contentParts.push(items.join('\n• '));
              }
            }
            // Extract from nested divs that might contain content
            else if (nextEl.tagName === 'DIV' && !nextEl.matches('[class*="ad"], [class*="widget"]')) {
              const innerParas = nextEl.querySelectorAll('p');
              innerParas.forEach(p => {
                const text = p.textContent?.trim() || '';
                if (text.length > 30) {
                  contentParts.push(text);
                }
              });
              const innerLists = nextEl.querySelectorAll('ul, ol');
              innerLists.forEach(list => {
                const items = Array.from(list.querySelectorAll('li'))
                  .map(li => (li as HTMLElement).textContent?.trim() || '')
                  .filter(t => t.length > 10);
                if (items.length > 0) {
                  contentParts.push(items.join('\n• '));
                }
              });
            }
            // Handle H4 subheadings - include them as part of current section
            else if (nextEl.tagName === 'H4') {
              const subheading = nextEl.textContent?.trim() || '';
              if (subheading.length > 3) {
                contentParts.push(`**${subheading}**`);
              }
            }
            
            nextEl = nextEl.nextElementSibling;
            iterations++;
          }
          
          // Only save sections with meaningful content
          if (contentParts.length > 0) {
            const content = contentParts.join('\n\n');
            
            if (content.length > 50) {
              // Generate a normalized key from the heading
              const key = `section_${normalizeToKey(headingText)}`;
              
              // Store in sections object (will be merged into textSections later)
              textSections[key] = content;
              
              // Also map to legacy field names for backwards compatibility
              const headingLower = headingText.toLowerCase();
              
              // Map common section types to standard field names
              if (headingLower.includes('history') && !textSections.history) {
                textSections.history = content;
              }
              if ((headingLower.includes('temperament') || headingLower.includes('personality')) && !textSections.personality) {
                textSections.personality = content;
              }
              if (headingLower.includes('health') && !textSections.health_summary) {
                textSections.health_summary = content;
              }
              if ((headingLower.includes('grooming') || (headingLower.includes('coat') && headingLower.includes('color'))) && !textSections.coat_color_and_grooming) {
                textSections.coat_color_and_grooming = content;
              }
              if ((headingLower.includes('feeding') || headingLower.includes('nutrition')) && !textSections.feeding) {
                textSections.feeding = content;
              }
              if ((headingLower.includes('children') || headingLower.includes('kids') || headingLower.includes('family')) && !textSections.children_and_other_pets) {
                textSections.children_and_other_pets = content;
              }
              if ((headingLower.includes('rescue') || headingLower.includes('adoption')) && !textSections.rescue_groups) {
                textSections.rescue_groups = content;
              }
              if (headingLower.includes('training') && !textSections.training_tips) {
                textSections.training_tips = content;
              }
              if (headingLower.includes('care') && !textSections.care) {
                textSections.care = content;
              }
            }
          }
        }
      }
      
      // Combine all data and text
      const allTextContent = Object.values(textSections).join('\n\n');
      
      // Only include numeric ratings from data, and text sections
      // DO NOT include quickFacts as they contain text descriptions
      // that would conflict with numeric rating columns
      return {
        fields: { ...data, ...textSections },
        text: allTextContent
      };
    });
    
    // Extract images
    const images = await page.evaluate(() => {
      const imgElements = document.querySelectorAll('img');
      const urls: string[] = [];
      
      imgElements.forEach(img => {
        const src = img.src || img.getAttribute('data-src') || img.getAttribute('data-lazy-src');
        if (src && !src.includes('data:') && !src.includes('base64')) {
          try {
            const url = new URL(src, window.location.href);
            urls.push(url.toString());
          } catch {
            // Skip invalid URLs
          }
        }
      });
      
      return Array.from(new Set(urls)).slice(0, 30); // Limit to 30 images
    });
    
    // Add taxonomy information to fields
    const enrichedFields = {
      ...extractedData.fields,
      'taxonomy_tags': taxonomyData.tags,
      'mix_tags': taxonomyData.mixTags,
      'parent_breeds': taxonomyData.parentBreeds,
      'is_mix_breed': taxonomyData.isMixBreed
    };
    
    output = {
      source: "dogtime",
      url: request.url,
      original_name: breedName,
      images,
      fields: enrichedFields,
      text: extractedData.text
    };
    
    log.debug(`Successfully extracted data for ${breedName} (Mix: ${taxonomyData.isMixBreed}, Parent breeds: ${taxonomyData.parentBreeds.join(', ')})`);
  } catch (error) {
    log.error(`Error extracting breed from ${request.url}: ${error}`);
    return null;
  }
  
  return output;
}

export async function extractMany(
  urls: string[],
  options: { maxConcurrency?: number; maxRPM?: number; onProgress?: (done: number, total: number, name?: string) => void } = {},
): Promise<RawBreed[]> {
  const router = createPlaywrightRouter();
  const breeds: RawBreed[] = [];
  
  router.addDefaultHandler(async (context) => {
    const result = await extractOne(context);
    if (result) {
      breeds.push(result);
      const breedName = result.original_name;
      options.onProgress?.(breeds.length, urls.length, breedName);
    }
  });
  
  const blockHeavy = Boolean(process.env.UPDATE_FIELDS && !/images/i.test(process.env.UPDATE_FIELDS));
  const crawler = new PlaywrightCrawler({
    requestHandler: router,
    maxRequestsPerMinute: Math.max(60, Number(options.maxRPM ?? 120)),
    maxConcurrency: Math.max(1, Number(options.maxConcurrency ?? 6)), // Increased for better concurrency
    headless: true,
    useSessionPool: false,
    requestHandlerTimeoutSecs: 300, // 5 minutes for individual breed extraction
    navigationTimeoutSecs: 120, // 2 minutes for initial page load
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
  
  await crawler.run(urls.map(url => ({ url })));
  
  return breeds;
}


import { PlaywrightCrawler, createPlaywrightRouter, type PlaywrightLaunchContext, type PlaywrightCrawlingContext, log } from "crawlee";
import { RawBreed } from "./types";
import { JSDOM } from "jsdom";

const DIRECTORY_URL = "https://dogell.com/en/dog-breeds";

export async function discover() {
  console.log("🚀 Starting Dogell discover function with fetch-based approach...");
  const results: Array<{ name: string; url: string }> = [];
  
  let currentPage = 1;
  let hasNextPage = true;
  const maxPages = 200; // Discover all breeds (no practical limit)
  
  while (hasNextPage && currentPage <= maxPages) {
    console.log(`🔄 Processing page ${currentPage}...`);
    
    const pageUrl = currentPage === 1 ? DIRECTORY_URL : `${DIRECTORY_URL}?page=${currentPage}`;
    
          try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
        
        const response = await fetch(pageUrl, {
          signal: controller.signal,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Accept-Encoding': 'gzip, deflate, br',
            'Connection': 'keep-alive',
            'Upgrade-Insecure-Requests': '1',
          }
        });
        
        clearTimeout(timeoutId);
      
      if (!response.ok) {
        console.log(`❌ Failed to fetch page ${currentPage}: ${response.status} ${response.statusText}`);
        break;
      }
      
      const html = await response.text();
      console.log(`✅ Fetched page ${currentPage}, HTML length: ${html.length}`);
      
      // Parse HTML with JSDOM
      const dom = new JSDOM(html);
      const document = dom.window.document;
      
      // Extract breed links using the same selectors
      const pageBreeds: Array<{ name: string; url: string }> = [];
      const seen = new Set<string>();
      
      // Look for breed links
      const selectors = [
        'a[href*="/en/dog-breed/"]',
        '.breed-name a[href*="/en/dog-breed/"]',
        '.categorie-wrap a[href*="/en/dog-breed/"]',
      ];
      
      for (const selector of selectors) {
        const anchors = document.querySelectorAll(selector);
        console.log(`  Selector "${selector}" found ${anchors.length} elements`);
        
        anchors.forEach((anchor) => {
          const href = anchor.getAttribute("href") || "";
          
                       // Skip non-breed links
             if (!href.includes("/dog-breed/")) return;
             
             // Skip directory/filter pages, pagination links, and fragment links
             if (href.includes("/filter/") || 
                 href.includes("/compare") ||
                 href.includes("?page=") ||
                 href.includes("#") || // Skip all fragment links like #bite_characteristics
                 href.includes("/bite-force") ||
                 href.includes("/vs/") || // Skip comparison pages
                 href.endsWith("/dog-breeds") || 
                 href.endsWith("/dog-breeds/")) return;
          
          let url: string;
          try {
            const base = "https://dogell.com";
            const fullUrl = new URL(href, base);
            url = fullUrl.toString();
            
            // Skip already seen URLs
            if (seen.has(url)) return;
            seen.add(url);
          } catch (error) {
            return;
          }
          
          // Extract breed name from text content or URL
          let name = anchor.textContent?.trim() || "";
          
          // Clean up name and filter out non-breed names
          if (name) {
            name = name.replace(/\s+/g, " ").trim();
            // Skip obviously non-breed names like buttons
            if (name.toLowerCase().includes("show details") ||
                name.toLowerCase().includes("compare") ||
                name.toLowerCase().includes("filter") ||
                name.toLowerCase() === "" ||
                name.length < 2) {
              return;
            }
          }
          
          if (!name || name.length < 2) {
            // Fallback: extract from URL slug
            const urlParts = href.split("/");
            const slug = urlParts[urlParts.length - 1] || urlParts[urlParts.length - 2];
            if (slug && slug !== "dog-breed") {
              name = slug.replace(/-/g, " ").replace(/\b\w/g, l => l.toUpperCase());
            }
          }
          
          if (name && name.length >= 2) {
            pageBreeds.push({ name, url });
          }
        });
      }
      
      results.push(...pageBreeds);
      console.log(`Found ${pageBreeds.length} breeds on page ${currentPage}. Total so far: ${results.length}`);
      
      // Print sample breeds found on this page
      if (pageBreeds.length > 0) {
        console.log(`Sample breeds from page ${currentPage}:`);
        pageBreeds.slice(0, 5).forEach((breed, index) => {
          console.log(`  ${index + 1}. ${breed.name} - ${breed.url}`);
        });
        if (pageBreeds.length > 5) {
          console.log(`  ... and ${pageBreeds.length - 5} more`);
        }
      } else {
        console.log(`⚠️ No breeds found on page ${currentPage}`);
      }
      
      // Check for next page button
      const pagination = document.querySelector('ul.pagination');
      if (pagination) {
        const nextLi = pagination.querySelector('li.next:not(.disabled)');
        if (nextLi) {
          const nextLink = nextLi.querySelector('a[href*="?page="]');
          if (nextLink) {
            console.log(`✅ Found next page button for page ${currentPage + 1}`);
            currentPage++;
          } else {
            console.log(`✅ No more pages after page ${currentPage}`);
            hasNextPage = false;
          }
        } else {
          console.log(`✅ Next button disabled on page ${currentPage} - reached end`);
          hasNextPage = false;
        }
      } else {
        console.log(`⚠️ No pagination found on page ${currentPage}`);
        hasNextPage = false;
      }
      
    } catch (error) {
      console.error(`❌ Error processing page ${currentPage}:`, error);
      // Try a few retries before giving up
      if (currentPage === 1) {
        console.log(`⚠️ Initial page failed - trying with longer delay...`);
        await new Promise(resolve => setTimeout(resolve, 5000));
        continue; // Retry the same page
      }
      break;
    }
    
    // Small delay to be respectful
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  // De-duplicate by both URL and normalized breed name
  const seenNames = new Set<string>();
  const deduplicated = results.filter((breed) => {
    // Normalize breed name for comparison
    const normalizedName = breed.name.toLowerCase().replace(/[^a-z0-9]/g, '');
    const key = `${normalizedName}`;
    
    if (seenNames.has(key)) {
      return false; // Skip duplicate
    }
    seenNames.add(key);
    return true;
  });
  
  console.log(`📊 Total pages processed: ${currentPage - 1}`);
  console.log(`📊 Raw URLs found: ${results.length}`);
  console.log(`📊 After deduplication: ${deduplicated.length} unique breeds`);
  return deduplicated;
}

async function extractOne({ page, request, log }: PlaywrightCrawlingContext): Promise<RawBreed | null> {
  let output: RawBreed | null = null;
  try {
    log.debug(`Extracting data from: ${request.url}`);
    
    // Wait for the main content to load
    await page.waitForLoadState("domcontentloaded", { timeout: 30000 });
    await page.waitForTimeout(2000);
    
    // Extract breed data using a more sophisticated approach for Dogell
    const extractedData = await page.evaluate(() => {
      const fields: Record<string, unknown> = {};
      const textContent: string[] = [];
      
      function addField(k?: string | null, v?: unknown) {
        if (!k) return;
        const key = String(k).replace(/\s+/g, " ").trim().toLowerCase();
        if (!key) return;
        if (v == null) return;
        const val = typeof v === "string" ? v.replace(/\s+/g, " ").trim() : v;
        if (val === "") return;
        fields[key] = val;
      }

      // Remove only the most problematic sections - be more selective
      const unwantedSections = [
        '.review-area', 
        '#review-area'
      ];
      
      unwantedSections.forEach(selector => {
        document.querySelectorAll(selector).forEach(el => el.remove());
      });

      // Get breed name from h1 or page title
      let originalName = (document.querySelector("h1")?.textContent || 
                           document.title ||
                           "").replace(/\s+/g, " ").trim();
      
      // Clean up the breed name - remove common Dogell suffixes
      originalName = originalName
        .replace(/ Information & Dog Breed Facts$/i, '')
        .replace(/ Information$/i, '')
        .replace(/ Dog Breed Facts$/i, '')
        .replace(/ - Dogell$/i, '')
        .trim();

      // Extract breed characteristics using Dogell's specific table structure
      document.querySelectorAll("table").forEach((table) => {
        const rows = Array.from(table.querySelectorAll("tr"));
        rows.forEach((row) => {
          const th = row.querySelector("th");
          const td = row.querySelector("td");
          
          if (th && td) {
            // Extract clean key name from th (first text node, before any descriptions)
            const thClone = th.cloneNode(true) as HTMLElement;
            // Remove the description div to get just the main title
            const descDiv = thClone.querySelector(".breed-property-desc");
            if (descDiv) descDiv.remove();
            
            const key = thClone.textContent?.replace(/\s+/g, " ").trim();
            
            if (key) {
              // Count star ratings if present
              const stars = td.querySelectorAll("i.fa-star.checked");
              const halfStars = td.querySelectorAll("i.fa-star-half-o.checked");
              if (stars.length > 0 || halfStars.length > 0) {
                const rating = stars.length + (halfStars.length * 0.5);
                const totalStars = td.querySelectorAll("i.fa-star, i.fa-star-o, i.fa-star-half-o").length;
                addField(key, `${rating}/${totalStars}`);
                addField(`${key} rating`, rating);
              }
              
              // Check for boolean checkmarks/X marks
              const checkmark = td.querySelector("i.fa-check.fa-green, i.fa.fa-check.fa-green");
              const xmark = td.querySelector("i.fa-times.fa-red, i.fa.fa-times.fa-red");
              if (checkmark) {
                addField(key, "true");
                addField(`${key} boolean`, true);
              } else if (xmark) {
                addField(key, "false");
                addField(`${key} boolean`, false);
              }
              
              // Extract description text from the breed-property-description or main td content
              const descriptionDiv = td.querySelector(".breed-property-description [itemprop='text']");
              if (descriptionDiv) {
                const description = descriptionDiv.textContent?.replace(/\s+/g, " ").trim();
                if (description && !description.includes("function")) {
                  addField(`${key} description`, description);
                }
              } else {
                // Fallback to general td content, but filter out stars
                const tdClone = td.cloneNode(true) as HTMLElement;
                // Remove star icons
                tdClone.querySelectorAll("i.fa-star").forEach(el => el.remove());
                const value = tdClone.textContent?.replace(/\s+/g, " ").trim();
                if (value && value.length > 0 && value.length < 500 && !value.includes("function")) {
                  addField(key, value);
                }
              }
            }
          }
        });
      });
      
      // Extract from definition lists
      document.querySelectorAll("dl").forEach((dl) => {
        const dts = Array.from(dl.querySelectorAll("dt"));
        const dds = Array.from(dl.querySelectorAll("dd"));
        if (dts.length && dds.length && dts.length === dds.length) {
          for (let i = 0; i < dts.length; i++) {
            const key = (dts[i].textContent || "").replace(/\s+/g, " ").trim();
            const value = (dds[i].textContent || "").replace(/\s+/g, " ").trim();
            if (key && value) addField(key, value);
          }
        }
      });

      // Extract star ratings and numeric ratings (common on Dogell)
      document.querySelectorAll("[class*='rating'], [class*='score'], [class*='star']").forEach((el) => {
        const parent = el.closest("div, section, article") || el.parentElement;
        if (!parent) return;

        const label = parent.querySelector("[class*='label'], [class*='title'], dt")?.textContent?.trim();
        const ratingText = el.textContent || "";
        
        // Look for numeric ratings like "4/5", "3.5", "80%"
        const ratingMatch = ratingText.match(/(\d+(?:\.\d+)?)\s*(?:\/\s*(\d+)|%|\s*out\s*of\s*(\d+))?/);
        if (ratingMatch && label) {
          const score = parseFloat(ratingMatch[1]);
          const outOf = ratingMatch[2] || ratingMatch[3] || (ratingText.includes('%') ? '100' : '5');
          addField(label, `${score}/${outOf}`);
          
          // Normalize to 1-5 scale if possible
          if (outOf === '5') {
            addField(`${label} normalized`, Math.round(score));
          } else if (outOf === '10') {
            addField(`${label} normalized`, Math.round(score / 2));
          } else if (outOf === '100') {
            addField(`${label} normalized`, Math.round(score / 20));
          }
        }
      });

      // Extract key-value pairs from various layouts (but filter out code)
      document.querySelectorAll("div, section, article").forEach((container) => {
        const text = container.textContent || "";
        
        // Skip containers with code-like content
        if (text.includes("function") || text.includes("jQuery") || text.includes("window.") || text.length > 5000) {
          return;
        }
        
        // Look for "Key: Value" patterns
        const kvMatches = text.match(/([A-Za-z][A-Za-z\s]{2,30}):\s*([^:\n]{1,100})/g);
        if (kvMatches) {
          kvMatches.forEach((match) => {
            const [, key, value] = match.match(/([^:]+):\s*(.+)/) || [];
            if (key && value && value.length < 100) {
              // Additional filtering for values
              if (!value.includes("function") && 
                  !value.includes("jQuery") && 
                  !value.includes("window.") &&
                  !value.includes("document.")) {
                addField(key.trim(), value.trim());
              }
            }
          });
        }
      });

      // Extract headings and their following content
      const headings = Array.from(document.querySelectorAll("h1, h2, h3, h4, h5, h6"));
      headings.forEach((heading) => {
        const headingText = heading.textContent?.trim();
        if (!headingText) return;

        textContent.push(headingText);

        // Get content following this heading
        let nextElement = heading.nextElementSibling;
        let content = "";
        let count = 0;

        while (nextElement && count < 3) {
          if (nextElement.tagName?.match(/^H[1-6]$/)) break; // Stop at next heading
          
          const elemText = nextElement.textContent?.trim();
          if (elemText && elemText.length > 10) {
            content += (content ? "\n" : "") + elemText;
          }
          
          nextElement = nextElement.nextElementSibling;
          count++;
        }

        if (content && content.length > 20) {
          addField(headingText, content);
          textContent.push(content);
        }
      });

      // Extract only essential breed description paragraphs
      document.querySelectorAll("p").forEach((p) => {
        const text = p.textContent?.trim();
        if (text && text.length > 50 && text.length < 500) {
          // Only include paragraphs that contain actual breed information
          if (text.includes("Golden Retriever") && 
              !text.includes("function") && 
              !text.includes("jQuery") && 
              !text.includes("cookies") &&
              !text.includes("window.") &&
              !text.includes("javascript") &&
              !text.includes(".com/") &&
              !text.includes("document.") &&
              !text.includes("getElementById") &&
              !text.includes("@media") &&
              !text.includes("ShareFacebook") &&
              !text.includes("Privacy Policy") &&
              !text.includes("Terms And Conditions") &&
              !text.includes("Dog Breeds by Country") &&
              !text.includes("Most popular") &&
              !text.includes("Favorites")) {
          textContent.push(text);
          }
        }
      });

      // Extract specific Dogell breed characteristics from directory listing (if on directory page)
      document.querySelectorAll(".breed-property-item").forEach((item) => {
        const text = item.textContent?.trim();
        if (text && text.length < 500) {
          // Look for key-value patterns like "Origin: Scotland" or "Size: Large"
          const match = text.match(/^([^:]+):\s*(.+)$/);
          if (match) {
            const key = match[1].trim();
            const value = match[2].trim();
            if (key && value && !value.includes("function")) {
              addField(key, value);
            }
          }
        }
      });

      // Extract breed details from the categories-info section (directory listing)
      document.querySelectorAll(".categories-info .breed-property").forEach((property) => {
        const text = property.textContent?.trim();
        if (text && text.length < 300 && !text.includes("function")) {
          // Extract individual property items
          const items = property.querySelectorAll(".breed-property-item");
          items.forEach((item) => {
            const itemText = item.textContent?.trim();
            if (itemText && itemText.length < 200) {
              const match = itemText.match(/^([^:]+):\s*(.+)$/);
              if (match) {
                addField(match[1].trim(), match[2].trim());
              }
            }
          });
        }
      });

      // Extract pros and cons from breed advantages section
      const prosSection = document.querySelector("#breed-advantages-section .breed-advantages ul");
      if (prosSection) {
        const prosItems = Array.from(prosSection.querySelectorAll("li"));
        const pros = prosItems.map(li => {
          const strongElement = li.querySelector("strong");
          if (strongElement) {
            return strongElement.textContent?.trim() || "";
          }
          return li.textContent?.trim().split(':')[0] || "";
        }).filter(item => item.length > 0);
        
        if (pros.length > 0) {
          addField("pros", pros);
        }
      }

      const consSection = document.querySelector("#breed-advantages-section .breed-disadvantages ul");
      if (consSection) {
        const consItems = Array.from(consSection.querySelectorAll("li"));
        const cons = consItems.map(li => {
          const strongElement = li.querySelector("strong");
          if (strongElement) {
            return strongElement.textContent?.trim() || "";
          }
          return li.textContent?.trim().split(':')[0] || "";
        }).filter(item => item.length > 0);
        
        if (cons.length > 0) {
          addField("cons", cons);
        }
      }

      // Extract breed history - try multiple selectors
      let historySection = document.querySelector(".breed-history");
      if (!historySection) {
        // Try alternative selectors for history section
        historySection = Array.from(document.querySelectorAll("div")).find(div => {
          const text = div.textContent || "";
          return text.includes("The Golden Retriever is an exuberant gundog") && 
                 text.includes("Scotland") && 
                 text.includes("Lord Tweedmouth");
        }) || null;
      }
      
      if (historySection) {
        const historyParagraphs = Array.from(historySection.querySelectorAll("p"));
        const historyText = historyParagraphs
          .map(p => p.textContent?.trim())
          .filter(text => text && text.length > 50)
          .join("\n\n");
        
        if (historyText && historyText.length > 100) {
          addField("history", historyText);
        }
      } else {
        // Fallback: look for history content in any paragraph
        const allParagraphs = Array.from(document.querySelectorAll("p"));
        for (const p of allParagraphs) {
          const text = p.textContent?.trim() || "";
          if (text.includes("The Golden Retriever is an exuberant gundog") && 
              text.includes("Scotland") && 
              text.length > 200) {
            addField("history", text);
            break;
          }
        }
      }

      // Post-process fields to clean up and convert to arrays where appropriate
      const processedFields: Record<string, unknown> = {};
      const processedText: string[] = [];
      const seenContent = new Set<string>();
      
      // Process text content with much stricter filtering and deduplication
      const importantSections = new Set<string>();
      const maxTextLength = 3000; // Limit total text length
      let currentLength = 0;
      
      textContent.forEach(text => {
        if (text && text.length > 30 && text.length < 800 && currentLength < maxTextLength) {
          const normalizedText = text.toLowerCase().replace(/\s+/g, ' ');
          
          // Skip unwanted content patterns including user reviews, navigation, and table of contents
          if (!text.includes('Comments, Reviews and Questions') &&
              !text.includes('Breed 1Search...Search...Breed 2') &&
              !text.includes('Compare Dog Breeds here') &&
              !text.includes('Golden Retriever vs') &&
              !text.includes('human years') &&
              !text.includes('ShareFacebookTwitter') &&
              !text.includes('You May Also Like') &&
              !text.includes('About Us') &&
              !text.includes('Most popular') &&
              !text.includes('Favorites') &&
              !text.includes('Privacy Policy') &&
              !text.includes('Terms And Conditions') &&
              !text.includes('Do Not Sell or Share') &&
              !text.includes('Opt out of the sale') &&
              !text.includes('Dog Breeds by Country') &&
              !text.includes('Hypoallergenic Dogs') &&
              !text.includes('Dog Pregnancy Calculator') &&
              !text.includes('Smartest Dog Breeds') &&
              !text.includes('Labrador Retriever German Shorthaired Pointer') &&
              !text.includes('Latest Golden Retriever Compares') &&
              !text.includes('Featured Golden Retriever Compares') &&
              !text.includes('Golden Retriever Names') &&
              !text.includes('Photo Gallery of the Golden Retriever Breed') &&
              !text.includes('On This Page') &&
              !(text.includes('Size and Weight') && text.includes('Price and Availability')) &&
              !(text.includes('Golden Retriever Information & Dog Breed Facts') && text.includes('Size Classification') && text.includes('Weight Statistics')) &&
              !text.match(/\d{1,2}:\d{2}:\d{2}\s+(AM|PM):/i) &&  // Skip timestamped reviews
              !text.match(/Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec\s+\d{1,2},\s+\d{4}/)) { // Skip dated reviews
            
            // Check for duplicates using simple text comparison
            let isDuplicate = false;
            for (const existingText of importantSections) {
              // Simple duplicate detection: if texts are very similar or one contains the other
              if (normalizedText === existingText || 
                  (normalizedText.length > 100 && existingText.includes(normalizedText.substring(0, 100))) ||
                  (existingText.length > 100 && normalizedText.includes(existingText.substring(0, 100)))) {
                isDuplicate = true;
                break;
              }
            }
            
            if (!isDuplicate) {
              processedText.push(text);
              importantSections.add(normalizedText);
              currentLength += text.length;
            }
          }
        }
      });
      
      for (const [key, value] of Object.entries(fields)) {
        if (typeof value !== 'string') {
          processedFields[key] = value;
          continue;
        }
        
        const cleanValue = value.replace(/\s+/g, ' ').trim();
        
        // Skip unwanted fields with much stricter filtering
        if ((key.toLowerCase().includes('compare') && cleanValue.includes('Search...Search...')) ||
            key.includes('Comments, Reviews and Questions') ||
            key.includes('Rate The Golden Retriever Breed') ||
            key.includes('You May Also Like') ||
            key.includes('About Us') ||
            key.includes('Most popular') ||
            key.includes('Favorites') ||
            key.includes('Privacy Policy') ||
            key.includes('Terms And Conditions') ||
            key.includes('Do Not Sell or Share') ||
            key.includes('Opt out of the sale') ||
            key.includes('golden retriever information & dog breed facts') ||
            key.includes('photo gallery of the golden retriever breed') ||
            key.includes('you may also like') ||
            key.includes('about us') ||
            key.includes('most popular') ||
            key.includes('favorites') ||
            key.includes('https') ||
            cleanValue.includes('ShareFacebookTwitter') ||
            cleanValue.includes('Dog Breeds by Country') ||
            cleanValue.includes('Hypoallergenic Dogs') ||
            cleanValue.includes('Dog Pregnancy Calculator') ||
            cleanValue.includes('Privacy Policy') ||
            cleanValue.includes('Terms And Conditions') ||
            cleanValue.includes('Labrador Retriever German Shorthaired Pointer') ||
            cleanValue.includes('Do Not Sell or Share')) {
          continue;
        }
        
        // Convert specific fields to arrays
        if (key === 'breed classification') {
          // Extract breed type and parent breeds for mixed breeds
          processedFields[key] = cleanValue;
          
          // Check if it's a cross breed and extract parent breeds
          if (cleanValue.toLowerCase().includes('cross breed') || 
              cleanValue.toLowerCase().includes('mix') ||
              cleanValue.toLowerCase().includes('hybrid')) {
            
            // Extract parent breeds from patterns like "Poodle and Labrador Retriever mix"
            const mixPatterns = [
              /(.+?)\s+and\s+(.+?)\s+mix/i,
              /(.+?)\s+x\s+(.+?)\s+mix/i,
              /(.+?)\s+\/\s+(.+?)\s+mix/i,
              /(.+?)\s+and\s+(.+?)$/i,
              /(.+?)\s+x\s+(.+?)$/i,
              /(.+?)\s+\/\s+(.+?)$/i
            ];
            
            for (const pattern of mixPatterns) {
              const match = cleanValue.match(pattern);
              if (match) {
                const parent1 = match[1].replace(/^(cross breed|hybrid)\s*/i, '').trim();
                const parent2 = match[2].replace(/\s*(mix|cross|hybrid)$/i, '').trim();
                
                if (parent1 && parent2) {
                  processedFields['parent_breeds'] = [parent1, parent2];
                  processedFields['breed_type'] = 'Cross Breed';
                  break;
                }
              }
            }
          } else {
            // For purebreds, set breed type
            processedFields['breed_type'] = 'Purebred';
          }
        }
        else if (key === 'common names & aliases') {
          // Split by pattern recognition for compound names
          const items = cleanValue.split(/(?=[A-Z][a-z])|(?=[A-Z]{2,})/)
            .map(item => item.trim())
            .filter(item => item.length > 2);
          processedFields[key] = items.length > 0 ? items : [cleanValue];
        }
        else if (key === 'coat colors') {
          // Parse coat colors into an array
          const colorString = cleanValue.replace(/They can also have.*$/, '').trim();
          const colors = colorString
            .split(/(?=[A-Z])|[\s,]+/)
            .map(color => color.trim())
            .filter(color => color.length > 1 && !color.match(/^[,\.\s]+$/))
            .map(color => {
              // Clean up color names
              return color.replace(/([a-z])([A-Z])/g, '$1 $2').trim();
            })
            .filter(color => color.length > 1);
          
          processedFields[key] = colors.length > 0 ? colors : [cleanValue];
        }
        else if (key === 'allergy friendliness' || key === 'allergy friendliness description') {
          // Extract hypoallergenic boolean from the allergy friendliness field
          processedFields[key] = cleanValue;
          
          // Determine if hypoallergenic based on the content
          const isHypoallergenic = cleanValue.toLowerCase().includes('yes') ||
                                 cleanValue.toLowerCase().includes('hypoallergenic') ||
                                 cleanValue.toLowerCase().includes('do well with allergy sufferers') ||
                                 cleanValue.toLowerCase().includes('causing fewer allergic reaction');
          
          processedFields['hypoallergenic'] = isHypoallergenic;
        }
        else if (key === 'kennel club recognition') {
          // Split kennel club names by capital letters starting new words
          const items = cleanValue
            .split(/(?<=[a-z\,\.])(?=[A-Z])/)
            .map(item => item.trim())
            .filter(item => item.length > 3 && !item.match(/^[a-z]/));
          processedFields[key] = items.length > 0 ? items : [cleanValue];
        }
        else if (key === 'health problems') {
          // Use a more careful approach to split health conditions
          const commonConditions = [
            'Hip Dysplasia',
            'Elbow Dysplasia', 
            'Progressive retinal atrophy (PRA)',
            'Von Willebrand\'s Disease',
            'Osteochondrosis Dissecans',
            'Subvalvular Aortic Stenosis'
          ];
          
          let remaining = cleanValue;
          const items: string[] = [];
          
          // First, extract known multi-word conditions
          commonConditions.forEach(condition => {
            if (remaining.includes(condition)) {
              items.push(condition);
              remaining = remaining.replace(condition, '|SPLIT|');
            }
          });
          
          // Then split the remaining text by capital letters and clean separators
          const remainingParts = remaining
            .split('|SPLIT|')
            .join(' ')
            .split(/(?<=[a-z\)])(?=[A-Z])|(?<=\w)\s+(?=[A-Z])/)
            .map(item => item.trim())
            .filter(item => item.length > 2 && !item.includes('|'));
          
          items.push(...remainingParts);
          
          const cleanItems = items
            .filter(item => item.length > 1 && item !== 'Allergies')
            .map(item => item.trim())
            .filter(item => item.length > 0);
          
          processedFields[key] = cleanItems.length > 0 ? cleanItems : [cleanValue];
        }
        // Skip duplicate content by checking if we've seen similar text
        else if (cleanValue.length > 50) {
          const normalizedValue = cleanValue.toLowerCase().replace(/\s+/g, ' ');
          let isDuplicate = false;
          
          // Skip content that appears after kennel club recognition section (usually duplicates)
          if (key.includes('golden retriever pros and cons') || 
              key.includes('golden retriever history') ||
              (cleanValue.includes('Intelligence Rating: Outstanding') && cleanValue.includes('Training Difficulty')) ||
              (cleanValue.includes('The Golden Retriever is an exuberant gundog') && cleanValue.length > 1000)) {
            continue; // Skip these as they'll be captured in dedicated pros/cons/history fields
          }
          
          for (const existingKey of Object.keys(processedFields)) {
            const existingValue = processedFields[existingKey];
            if (typeof existingValue === 'string') {
              const normalizedExisting = existingValue.toLowerCase().replace(/\s+/g, ' ');
              if (normalizedExisting === normalizedValue || 
                  (normalizedValue.includes(normalizedExisting) && normalizedExisting.length > 50) ||
                  (normalizedExisting.includes(normalizedValue) && normalizedValue.length > 50)) {
                isDuplicate = true;
                break;
              }
            }
          }
          
          if (!isDuplicate) {
            processedFields[key] = cleanValue;
          }
        }
        else {
          processedFields[key] = cleanValue;
        }
      }
      
      return {
        original_name: originalName,
        fields: processedFields,
        text: processedText.join("\n\n")
      };
    });
    
    // Extract images with better filtering for Dogell
    const images = await page.evaluate(() => {
      const imgElements = document.querySelectorAll("img");
      const urls: string[] = [];
      
      imgElements.forEach((img) => {
        const src = img.src || img.getAttribute("data-src") || img.getAttribute("data-lazy-src");
        if (src && !src.includes("data:") && !src.includes("base64")) {
          try {
            const url = new URL(src, window.location.href);
            const urlStr = url.toString();
            
            // Filter out common non-breed images
            if (urlStr.includes("icon") || 
                urlStr.includes("logo") || 
                urlStr.includes("avatar") ||
                urlStr.includes("sprite")) {
              return;
            }

            urls.push(urlStr);
          } catch {
            // Skip invalid URLs
          }
        }
      });
      
      return Array.from(new Set(urls)).slice(0, 20); // Limit to 20 images
    });
    
    output = {
      source: "dogell",
      url: request.url,
      original_name: extractedData.original_name || "",
      images,
      fields: extractedData.fields,
      text: extractedData.text
    };
    
    log.debug(`Successfully extracted data for ${extractedData.original_name}`);
  } catch (error) {
    log.error(`Error extracting breed from ${request.url}: ${error}`);
    return null;
  }
  
  return output;
}

export async function extractOneFast(url: string, retryCount = 0): Promise<RawBreed | null> {
  const maxRetries = 3;
  const baseDelay = 1000; // 1 second base delay
  
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
    
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
      }
    });
    
    clearTimeout(timeoutId);
    
    if (response.status === 429) {
      // Rate limited - implement exponential backoff
      if (retryCount < maxRetries) {
        const delay = baseDelay * Math.pow(2, retryCount) + Math.random() * 1000; // Add jitter
        console.log(`⏳ Rate limited for ${url}. Retrying in ${Math.round(delay)}ms (attempt ${retryCount + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, delay));
        return extractOneFast(url, retryCount + 1);
      } else {
        console.error(`❌ Rate limited ${url} after ${maxRetries} retries. Skipping.`);
        return null;
      }
    }
    
    if (!response.ok) {
      console.error(`❌ Failed to fetch ${url}: ${response.status} ${response.statusText}`);
      return null;
    }
    
    const html = await response.text();
    const dom = new JSDOM(html);
    const document = dom.window.document;
    
    // Extract breed name from title or h1
    const title = document.querySelector('title')?.textContent || '';
    const h1 = document.querySelector('h1')?.textContent || '';
    let breedName = h1 || title.split(' Information')[0] || title.split(' |')[0] || 'Unknown Breed';
    
    // Clean up the breed name - remove common Dogell suffixes
    breedName = breedName
      .replace(/ Information & Dog Breed Facts$/i, '')
      .replace(/ Information$/i, '')
      .replace(/ Dog Breed Facts$/i, '')
      .replace(/ - Dogell$/i, '')
      .trim();
    
    // Extract images
    const images: string[] = [];
    const imgElements = document.querySelectorAll('img[src*="breed"], img[alt*="breed"], .breed-image img, .dog-image img');
    imgElements.forEach(img => {
      const src = img.getAttribute('src');
      if (src && src.startsWith('http')) {
        images.push(src);
      }
    });
    
    // Extract fields from the breed information table
    const fields: Record<string, unknown> = {};
    let textContent = '';
    
    // Extract table data
    const tableRows = document.querySelectorAll('tr');
    tableRows.forEach(row => {
      const th = row.querySelector('th');
      const td = row.querySelector('td');
      
      if (th && td) {
        // Clean up the key name
        const thClone = th.cloneNode(true) as Element;
        const descElements = thClone.querySelectorAll('.breed-property-desc');
        descElements.forEach(el => el.remove());
        
        let key = thClone.textContent?.trim() || '';
        key = key.toLowerCase();
        
        // Extract star rating first, fall back to text content
        let value = '';
        
        // Look for star ratings (fa-star checked elements)
        // Handle different possible CSS structures from Dogell HTML
        const checkedStars = td.querySelectorAll('i.fa-star.checked, i.fa.fa-star.checked, i.checked, i[class*="fa-star"][class*="checked"]');
        
        // Look for boolean checkmarks/X marks
        const checkmark = td.querySelector('i.fa-check.fa-green, i.fa.fa-check.fa-green');
        const xmark = td.querySelector('i.fa-times.fa-red, i.fa.fa-times.fa-red');
        
        if (checkedStars.length > 0) {
          // Count the number of checked/filled stars
          value = checkedStars.length.toString();
          
          // Also store the rating as a separate field for easier processing
          if (key && key.length > 2) {
            fields[key + ' rating'] = checkedStars.length;
          }
        } else if (checkmark) {
          // Boolean field with checkmark = true
          value = 'true';
          if (key && key.length > 2) {
            fields[key + ' boolean'] = true;
          }
        } else if (xmark) {
          // Boolean field with X mark = false
          value = 'false';
          if (key && key.length > 2) {
            fields[key + ' boolean'] = false;
          }
        } else {
          // Fall back to text extraction
          const spanElements = td.querySelectorAll('span');
          
          if (spanElements.length > 0) {
            // Combine text from all spans
            value = Array.from(spanElements)
              .map(span => span.textContent?.trim())
              .filter(text => text && text !== '')
              .join(' ');
          } else {
            value = td.textContent?.trim() || '';
          }
        }
        
        if (key && value && key.length > 2) {
          fields[key] = value;
        }
      }
    });
    
    // Apply the same field processing logic as the original extractOne
    const processedFields: Record<string, unknown> = {};
    
    for (const [key, value] of Object.entries(fields)) {
      if (typeof value !== 'string') {
        processedFields[key] = value;
        continue;
      }
      
      const cleanValue = value.replace(/\s+/g, ' ').trim();
      
      // Skip unwanted fields
      if ((key.toLowerCase().includes('compare') && cleanValue.includes('Search...Search...')) ||
          key.includes('Comments, Reviews and Questions') ||
          key.includes('Rate The Golden Retriever Breed') ||
          key.includes('You May Also Like') ||
          key.includes('About Us') ||
          cleanValue.includes('ShareFacebookTwitter') ||
          cleanValue.includes('Privacy Policy')) {
        continue;
      }
      
      // Apply field-specific processing
      if (key === 'breed classification') {
        processedFields[key] = cleanValue;
        
        if (cleanValue.toLowerCase().includes('cross breed') || 
            cleanValue.toLowerCase().includes('mix') ||
            cleanValue.toLowerCase().includes('hybrid')) {
          
          const mixPatterns = [
            /(.+?)\s+and\s+(.+?)\s+mix/i,
            /(.+?)\s+x\s+(.+?)\s+mix/i,
            /(.+?)\s+\/\s+(.+?)\s+mix/i,
            /(.+?)\s+and\s+(.+?)$/i,
            /(.+?)\s+x\s+(.+?)$/i,
            /(.+?)\s+\/\s+(.+?)$/i
          ];
          
          for (const pattern of mixPatterns) {
            const match = cleanValue.match(pattern);
            if (match) {
              const parent1 = match[1].replace(/^(cross breed|hybrid)\s*/i, '').trim();
              const parent2 = match[2].replace(/\s*(mix|cross|hybrid)$/i, '').trim();
              
              if (parent1 && parent2) {
                processedFields['parent_breeds'] = [parent1, parent2];
                processedFields['breed_type'] = 'Cross Breed';
                break;
              }
            }
          }
        } else {
          processedFields['breed_type'] = 'Purebred';
        }
      }
      else if (key === 'coat colors') {
        const colorString = cleanValue.replace(/They can also have.*$/, '').trim();
        const colors = colorString
          .split(/(?=[A-Z])|[\s,]+/)
          .map(color => color.trim())
          .filter(color => color.length > 1 && !color.match(/^[,\.\s]+$/))
          .map(color => {
            return color.replace(/([a-z])([A-Z])/g, '$1 $2').trim();
          })
          .filter(color => color.length > 1);
        
        processedFields[key] = colors.length > 0 ? colors : [cleanValue];
      }
      else if (key === 'allergy friendliness' || key === 'allergy friendliness description') {
        processedFields[key] = cleanValue;
        
        const isHypoallergenic = cleanValue.toLowerCase().includes('yes') ||
                               cleanValue.toLowerCase().includes('hypoallergenic') ||
                               cleanValue.toLowerCase().includes('do well with allergy sufferers') ||
                               cleanValue.toLowerCase().includes('causing fewer allergic reaction');
        
        processedFields['hypoallergenic'] = isHypoallergenic;
      }
      else {
        processedFields[key] = cleanValue;
      }
    }
    
    // Extract text content from the page
    const contentElements = document.querySelectorAll('p, div.content, .breed-description');
    contentElements.forEach(el => {
      const text = el.textContent?.trim();
      if (text && text.length > 50) {
        textContent += text + ' ';
      }
    });
    
    return {
      source: 'dogell',
      url,
      original_name: breedName.trim(),
      images: images.slice(0, 5), // Limit to first 5 images
      fields: processedFields,
      text: textContent.trim().slice(0, 5000) // Limit text length
    };
    
  } catch (error) {
    console.error(`❌ Error extracting ${url}:`, error);
    return null;
  }
}

export async function extractMany(
  urls: string[],
  options: { maxConcurrency?: number; maxRPM?: number; onProgress?: (done: number, total: number, name?: string) => void } = {},
): Promise<RawBreed[]> {
  // Optimized for speed while avoiding rate limiting
  const maxConcurrency = Math.min(Number(options.maxConcurrency) || 8, 12); // Up to 12 concurrent
  const maxRPM = Math.min(Number(options.maxRPM) || 180, 240); // Up to 240 RPM (4 per second)
  const { onProgress } = options;

  const results: RawBreed[] = [];
  let completed = 0;
  
  // Process URLs in optimized chunks
  const chunkSize = Math.min(maxConcurrency, 8); // Larger chunks for speed
  const delayBetweenRequests = Math.max((60 * 1000) / maxRPM, 300); // Faster - minimum 300ms between requests
  
  console.log(`🚀 Starting rate-limited extraction of ${urls.length} breeds...`);
  console.log(`⚙️  Conservative settings: ${chunkSize} chunk size, ${maxRPM} RPM, ${delayBetweenRequests.toFixed(1)}ms min delay`);
  
  for (let i = 0; i < urls.length; i += chunkSize) {
    const chunk = urls.slice(i, i + chunkSize);
    
    const chunkPromises = chunk.map(async (url, index) => {
      // Staggered delays within chunk + base delay
      const staggerDelay = index * (delayBetweenRequests / chunkSize);
      await new Promise(resolve => setTimeout(resolve, staggerDelay));
      
      try {
        const breed = await extractOneFast(url);
        if (breed) {
          results.push(breed);
          completed++;
          onProgress?.(completed, urls.length, breed.original_name);
        } else {
          // Track failed extractions
          const failed = completed - results.length;
          if (failed > 0 && failed % 10 === 0) {
            console.log(`⚠️  ${failed} failed extractions so far`);
          }
        }
      } catch (error) {
        console.error(`❌ Failed to extract ${url}:`, error);
      }
    });
    
    await Promise.all(chunkPromises);
    
    // Shorter delay between chunks for speed
    await new Promise(resolve => setTimeout(resolve, 200 + Math.random() * 200)); // 0.2-0.4s between chunks
    
    // Progress logging every 50 breeds
    if (completed % 50 === 0) {
      const successRate = ((results.length / completed) * 100).toFixed(1);
      console.log(`📊 Progress: ${completed}/${urls.length} processed, ${results.length} successful (${successRate}% success rate)`);
    }
  }

  console.log(`✅ Extraction complete: ${results.length}/${urls.length} breeds successfully extracted`);
  const failedCount = urls.length - results.length;
  if (failedCount > 0) {
    console.log(`⚠️  ${failedCount} breeds failed to extract (likely rate limited or missing pages)`);
  }
  
  return results;
}

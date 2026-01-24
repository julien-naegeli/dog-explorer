/**
 * AI-powered breed data merge script
 * 
 * This script uses GPT-4o or Gemini to intelligently merge breed data from all source tables
 * into the unified breeds table, following the source trustworthiness hierarchy.
 * 
 * Features:
 * - Parallel processing with controlled concurrency (p-limit)
 * - Adaptive rate limiting based on API RPM limits
 * - Batched database queries for faster data fetching
 * - Checkpoint/resume capability for long-running jobs
 * 
 * Usage: npx ts-node scripts/merge/ai-merge-breeds.ts [--limit N] [--offset N] [--verbose] [--dry-run] [--concurrency N] [--resume]
 */

import * as dotenv from 'dotenv';
dotenv.config();

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';
import * as fs from 'fs';
import pLimit from 'p-limit';
import { Breed, createSlug } from '../../data/schema';

// ============================================================================
// RATE LIMITER - Adaptive rate limiting based on API quotas
// ============================================================================

class RateLimiter {
  private timestamps: number[] = [];
  private readonly windowMs: number;
  private readonly maxRequests: number;
  private readonly name: string;

  constructor(rpm: number, name: string = 'API') {
    this.maxRequests = rpm;
    this.windowMs = 60000; // 1 minute window
    this.name = name;
  }

  async waitIfNeeded(): Promise<void> {
    const now = Date.now();
    
    // Remove timestamps outside the window
    this.timestamps = this.timestamps.filter(t => t > now - this.windowMs);
    
    if (this.timestamps.length >= this.maxRequests) {
      // Calculate wait time until oldest request expires from window
      const waitTime = this.timestamps[0] + this.windowMs - now + 100; // +100ms buffer
      console.log(`  ⏳ Rate limit reached (${this.maxRequests} RPM), waiting ${Math.ceil(waitTime / 1000)}s...`);
      await new Promise(r => setTimeout(r, waitTime));
      
      // Clean up again after waiting
      this.timestamps = this.timestamps.filter(t => t > Date.now() - this.windowMs);
    }
    
    this.timestamps.push(Date.now());
  }

  getStats(): { current: number; max: number } {
    const now = Date.now();
    this.timestamps = this.timestamps.filter(t => t > now - this.windowMs);
    return { current: this.timestamps.length, max: this.maxRequests };
  }
}

// ============================================================================
// PROGRESS TRACKING - Checkpoint/resume for long-running jobs
// ============================================================================

const PROGRESS_FILE = './scripts/merge/merge-progress.json';

interface MergeProgress {
  completed: string[];  // canonical_ids that have been successfully processed
  failed: string[];     // canonical_ids that failed
  lastUpdated: string;
  provider: string;
}

function loadProgress(): MergeProgress | null {
  try {
    if (fs.existsSync(PROGRESS_FILE)) {
      const data = fs.readFileSync(PROGRESS_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.warn('Could not load progress file:', error);
  }
  return null;
}

function saveProgress(progress: MergeProgress): void {
  try {
    progress.lastUpdated = new Date().toISOString();
    fs.writeFileSync(PROGRESS_FILE, JSON.stringify(progress, null, 2));
  } catch (error) {
    console.warn('Could not save progress file:', error);
  }
}

function clearProgress(): void {
  try {
    if (fs.existsSync(PROGRESS_FILE)) {
      fs.unlinkSync(PROGRESS_FILE);
      console.log('Cleared previous progress file');
    }
  } catch (error) {
    console.warn('Could not clear progress file:', error);
  }
}

// Model provider configuration
type ModelProvider = 'openai' | 'gemini';
const DEFAULT_PROVIDER: ModelProvider = 'gemini'; // Switch to Gemini by default

// Source trustworthiness hierarchy (1 = highest)
const SOURCE_TRUST: Record<string, number> = {
  'akc_breeds': 1,
  'kennelclubuk_breeds': 2,
  'gooddog_breeds': 3,
  'dogtime_breeds': 4,
  'chewy_breeds': 5,
  'dogell_breeds': 6,
  'wagwalking_breeds': 7,
};

interface BreedGroup {
  canonical_id: string;
  canonical_name: string;
  source_data: Array<{
    source_table: string;
    source_id: number;
    source_url: string;
    data: Record<string, unknown>;
  }>;
}

/**
 * Fields to exclude from LLM input (high token cost, low value)
 * Also excluded from database queries to avoid timeouts
 */
const EXCLUDED_FIELDS = [
  'raw_data',      // Raw scrape dump - already parsed into other fields
  'id',            // Internal ID (but we need it for mapping, handle separately)
  'created_at',    // Internal timestamp
  'updated_at',    // Internal timestamp
  'images',        // Collected programmatically, not by AI
];


/**
 * Filter out high-cost, low-value fields from source data
 */
function filterSourceData(data: Record<string, unknown>): Record<string, unknown> {
  const filtered: Record<string, unknown> = {};
  
  for (const [key, value] of Object.entries(data)) {
    // Skip excluded fields
    if (EXCLUDED_FIELDS.includes(key)) continue;
    
    // Skip null/undefined values
    if (value === null || value === undefined) continue;
    
    filtered[key] = value;
  }
  
  return filtered;
}

/**
 * Check if a URL looks like a valid breed image (not a tracker, ad, or unrelated image)
 */
function isValidBreedImageUrl(url: string, breedName: string): boolean {
  // Must be HTTPS and an image extension or known image CDN
  if (!url.startsWith('https://')) return false;
  
  // Exclude known tracking/ad domains
  const blockedDomains = [
    'pixel.wp.com',
    'ad.gt',
    'getadmiral.com',
    'doubleclick.net',
    'googlesyndication.com',
    'facebook.com',
    'analytics',
    'tracker',
  ];
  
  if (blockedDomains.some(domain => url.includes(domain))) {
    return false;
  }
  
  // Exclude tiny images (usually icons/thumbnails in ads)
  if (url.includes('w=182') || url.includes('h=122')) {
    return false;
  }
  
  // Exclude .gif files (usually tracking pixels)
  if (url.endsWith('.gif') || url.includes('.gif?')) {
    return false;
  }
  
  // Must have an image extension or be from known image CDNs
  const imagePatterns = [
    /\.(jpg|jpeg|png|webp)/i,
    /wp-content\/uploads/,
    /images\.wagwalkingweb\.com/,
    /cdn.*\.akc\.org/,
    /b-cdn\.net.*breed/,
  ];
  
  if (!imagePatterns.some(pattern => pattern.test(url))) {
    return false;
  }
  
  // For dogell images, only include if the URL contains the breed name
  if (url.includes('dogell.b-cdn.net') || url.includes('dogell.com')) {
    // Normalize breed name for URL matching (lowercase, replace spaces with common separators)
    const normalizedBreed = breedName.toLowerCase().replace(/\s+/g, '[-_ ]?');
    const breedPattern = new RegExp(normalizedBreed, 'i');
    
    // Also try with just the first word for simple matches
    const firstWord = breedName.toLowerCase().split(/\s+/)[0];
    
    if (!breedPattern.test(url) && !url.toLowerCase().includes(firstWord)) {
      return false;
    }
  }
  
  return true;
}

/**
 * Collect all unique image URLs from source data
 * Images are stored as JSON arrays (as text) in source tables
 */
function collectImagesFromSources(sourceData: BreedGroup['source_data'], breedName: string): string[] {
  const allImages: Set<string> = new Set();
  
  for (const source of sourceData) {
    const imagesField = source.data.images;
    if (!imagesField) continue;
    
    try {
      // Images are stored as JSON string arrays
      let imageUrls: string[];
      
      if (typeof imagesField === 'string') {
        imageUrls = JSON.parse(imagesField);
      } else if (Array.isArray(imagesField)) {
        imageUrls = imagesField;
      } else {
        continue;
      }
      
      // Add each URL, filtering out invalid ones
      for (const url of imageUrls) {
        if (typeof url === 'string' && isValidBreedImageUrl(url, breedName)) {
          allImages.add(url);
        }
      }
    } catch {
      // If parsing fails, try to use as-is if it's a URL
      if (typeof imagesField === 'string' && isValidBreedImageUrl(imagesField, breedName)) {
        allImages.add(imagesField);
      }
    }
  }
  
  return Array.from(allImages);
}

// The schema we want the AI to output - COMPLETE with all unified breed fields
const AI_OUTPUT_SCHEMA = `{
  // === IDENTITY ===
  "canonical_name": "string - The official breed name (prefer AKC naming)",
  "alternate_names": ["array of other known names/aliases"],
  
  // === CLASSIFICATION ===
  "breed_group": "string - e.g., Sporting, Hound, Working, Terrier, Toy, Non-Sporting, Herding",
  "akc_group": "string - AKC breed group if known",
  "fci_group": "string - FCI classification if known",
  "breed_type": "purebred | mixed | designer",
  "is_mix_breed": "boolean",
  "parent_breeds": ["array - only for mixes/designer breeds"],
  
  // === SIZE & PHYSICAL ===
  "size_category": "toy | small | medium | large | giant",
  "weight_min_lbs": "number",
  "weight_max_lbs": "number",
  "weight_male_min_lbs": "number or null",
  "weight_male_max_lbs": "number or null",
  "weight_female_min_lbs": "number or null",
  "weight_female_max_lbs": "number or null",
  "height_min_inches": "number",
  "height_max_inches": "number",
  "height_male_min_inches": "number or null",
  "height_male_max_inches": "number or null",
  "height_female_min_inches": "number or null",
  "height_female_max_inches": "number or null",
  "lifespan_min_years": "number",
  "lifespan_max_years": "number",
  
  // === COAT ===
  "coat_type": ["array - e.g., Double, Wiry, Smooth, Single"],
  "coat_length": "hairless | short | medium | long",
  "coat_texture": "smooth | wiry | curly | wavy | double | corded | straight | silky",
  "coat_colors": ["array of possible colors"],
  "hypoallergenic": "boolean or null if unknown",
  
  // === RATINGS (all 1-5 scale) ===
  // Friendliness
  "rating_affectionate_with_family": "1-5",
  "rating_good_with_children": "1-5",
  "rating_good_with_other_dogs": "1-5",
  "rating_good_with_cats": "1-5 or null",
  "rating_good_with_strangers": "1-5",
  "rating_playfulness": "1-5",
  "rating_overall_friendliness": "1-5 or null",
  "rating_family_dog": "1-5 or null",
  
  // Behavior
  "rating_barking_level": "1-5",
  "rating_prey_drive": "1-5 or null",
  "rating_wanderlust": "1-5 or null",
  "rating_mouthiness": "1-5 or null",
  "rating_watchdog_instinct": "1-5",
  "rating_territorial": "1-5 or null",
  "rating_intensity": "1-5 or null",
  
  // Training & Intelligence
  "rating_trainability": "1-5",
  "rating_intelligence": "1-5",
  "rating_mental_stimulation_needs": "1-5 or null",
  "rating_overall_trainability": "1-5 or null",
  
  // Exercise & Energy
  "rating_exercise_needs": "1-5",
  "rating_energy_level": "1-5",
  
  // Grooming & Health
  "rating_grooming_needs": "1-5",
  "rating_shedding_level": "1-5",
  "rating_drooling_level": "1-5 or null",
  "rating_general_health": "1-5 or null",
  "rating_overall_health_grooming": "1-5 or null",
  "rating_obesity_tendency": "1-5 or null",
  "rating_stinkiness": "1-5 or null - tendency to have odor",
  
  // Adaptability
  "rating_apartment_suitability": "1-5",
  "rating_tolerates_being_alone": "1-5 or null",
  "rating_cold_weather_tolerance": "1-5 or null",
  "rating_hot_weather_tolerance": "1-5 or null",
  "rating_sensitivity_level": "1-5 or null",
  "rating_good_for_novice_owners": "1-5",
  "rating_overall_adaptability": "1-5 or null",
  "rating_office_friendly": "1-5 or null",
  "rating_sleeping_needs": "1-5 or null",
  "rating_weight_gain_tendency": "1-5 or null",
  
  // Community
  "community_rating": "1-5 or null - average user rating if available",
  
  // === TEXT DESCRIPTIONS ===
  "description_short": "1-2 sentence summary",
  "description_full": "Comprehensive breed description (2-3 paragraphs)",
  "text_history": "Breed history and origin story",
  "text_temperament": "Personality and temperament description",
  "text_appearance": "Physical appearance description",
  "text_health": "Health concerns and common issues",
  "text_grooming": "Grooming requirements and tips",
  "text_exercise": "Exercise needs and activity requirements",
  "text_training": "Training tips and considerations",
  "text_nutrition": "Diet and feeding information",
  "text_children_pets": "Behavior with children and other pets",
  "text_living_needs": "Living space requirements and environment",
  "text_bite_risk": "Bite risk assessment if available",
  
  // === ARRAYS ===
  "highlights": ["array of key breed highlights"],
  "personality_traits": ["array - e.g., Loyal, Energetic, Playful"],
  "common_health_issues": ["array of known health problems"],
  "recommended_tests": ["array of recommended health tests"],
  "quick_facts": ["array of quick facts about the breed"],
  "favorite_activities": ["array of activities the breed enjoys"],
  
  // === ORIGIN ===
  "country_of_origin": "string",
  "origin_regions": ["array of regions"],
  "date_of_origin": "string - approximate era or date",
  "original_purpose": "What the breed was originally bred for",
  "bred_for": ["array - e.g., Hunting, Companion, Herding"],
  "ancestry": "string - breed ancestry if known",
  
  // === PHYSICAL STANDARD ===
  "general_appearance": "string - overall appearance description",
  "physical_standard": {
    "head_and_skull": "string or null",
    "eyes": "string or null",
    "ears": "string or null",
    "mouth": "string or null",
    "neck": "string or null",
    "forequarters": "string or null",
    "body": "string or null",
    "hindquarters": "string or null",
    "feet": "string or null",
    "tail": "string or null",
    "gait_movement": "string or null",
    "faults": "string or null"
  },
  "eye_colors": ["array of possible eye colors"],
  "nose_colors": ["array of possible nose colors"],
  "bite_strength_psi": "number or null",
  
  // === CAPABILITIES ===
  "capability_service_dog": "boolean or null",
  "capability_therapy_dog": "boolean or null",
  "capability_search_rescue": "boolean or null",
  "capability_scent_detection": "boolean or null",
  "capability_guard_dog": "boolean or null",
  "capability_herding": "boolean or null",
  "capability_hunting": "boolean or null",
  "capability_draft_work": "boolean or null - pulling carts/sleds",
  "capability_maritime_work": "boolean or null - water rescue/boat work",
  "capability_military_history": "boolean or null - military service history",
  
  // === EXERCISE ===
  "exercise_minutes_per_day": "number or null",
  "exercise_miles_per_week": "number or null",
  "exercise_time_text": "string - e.g., '1-2 hours daily'",
  
  // === GROOMING ===
  "brushing_frequency": "Daily | Weekly | Monthly or null",
  "needs_professional_grooming": "boolean or null",
  
  // === BREEDING ===
  "litter_size_min": "number or null",
  "litter_size_max": "number or null",
  "pregnancy_duration_days": "number or null - typically 58-68",
  
  // === COST ===
  "cups_per_day": "number or null - food cups",
  "daily_food_cost_min": "number or null",
  "daily_food_cost_max": "number or null",
  "monthly_food_cost_min": "number or null",
  "monthly_food_cost_max": "number or null",
  "price_range_min": "number or null - purchase price",
  "price_range_max": "number or null - purchase price",
  
  // === POPULARITY ===
  "popularity_rank": "number or null - AKC ranking if known",
  
  // === LIVING ===
  "is_vulnerable_breed": "boolean or null - rare/endangered status",
  "living_environment": "string - e.g., 'town', 'country', 'either'",
  
  // === RESOURCES ===
  "health_statement_url": "string or null - link to health info",
  "rescue_groups": "string or null - rescue organizations",
  "breed_organizations": "string or null - breed clubs",
  "buyer_considerations": "string or null - notes for buyers",
  
  // === GROWTH ===
  "growth_chart": "object or null - growth data by month",
  
  // === FAQ ===
  "faq_content": "string or null - FAQ about the breed",
  
  // === RECOGNITION ===
  "kennel_club_recognition": ["array of kennel clubs that recognize this breed"],
  
  // === RELATED ===
  "related_breeds": ["array of related breed names"]
}`;

const SYSTEM_PROMPT = `You are an expert dog breed data curator. Your task is to merge breed information from multiple sources into a single comprehensive, accurate record.

## Source Trustworthiness (1 = most trusted)
1. AKC (akc_breeds) - Official registry, most authoritative for US breeds
2. Kennel Club UK (kennelclubuk_breeds) - Official UK registry, great physical standards
3. Good Dog (gooddog_breeds) - Expert-reviewed, good ratings
4. DogTime (dogtime_breeds) - Established resource, comprehensive ratings
5. Chewy (chewy_breeds) - Commercial but well-researched
6. Dogell (dogell_breeds) - Comprehensive data, many unique fields
7. WagWalking (wagwalking_breeds) - Large dataset, great for mixes and detailed measurements

## Key Source Field Mappings
- Dogell: Use *_rating fields (e.g., cat_friendly_rating, obesity_tendency_rating) for numeric ratings
- Dogell: Parse price_range text like "$1000-$2000" into price_range_min/max
- Dogell: Parse stinkiness_rating text ("Low/Medium/High") into 1-5 scale
- Dogell: Use fci_classification for fci_group
- Kennel Club UK: Map detailed physical standard fields (head_and_skull, eyes, etc.) into physical_standard object
- Kennel Club UK: Parse sheds text ("Yes heavily/Yes/No") into rating_shedding_level
- Kennel Club UK: vulnerable_native_breed -> is_vulnerable_breed
- WagWalking: Has detailed male/female height/weight - use these for gendered fields
- WagWalking: growth_by_month data -> growth_chart
- WagWalking: cups_per_day, daily_cost_min/max, monthly_cost_min/max for food costs
- DogTime: intensity, best_family_dogs, potential_for_weight_gain are unique ratings
- DogTime: rescue_groups, breed_organizations for resources
- AKC: health_statement_link -> health_statement_url

## Rating Normalization Rules
- All ratings should be 1-5 scale (integers only)
- If sources conflict by more than 1 point, prefer the higher-trust source
- If sources agree within 1 point, use weighted average favoring trusted sources
- Convert text ratings: "low"=1-2, "moderate"=3, "high"=4-5
- Dogell training_difficulty is INVERSE (high difficulty = low trainability)
- Dogell health_concerns_rating is INVERSE (high concerns = low general health)
- DogTime easy_to_groom is INVERSE (easy = high grooming needs rating means less work)

## DogTime Rating Mappings
- intensity -> rating_intensity
- best_family_dogs -> rating_family_dog
- potential_for_weight_gain -> rating_obesity_tendency (same as rating_weight_gain_tendency)

## Coat Texture Values
ONLY use these exact values for coat_texture: smooth, wiry, curly, wavy, double, corded, straight, silky
- Map "fine" -> smooth
- Map "dense" -> double
- Map "rough" -> wiry
- Map descriptive phrases to the closest single enum value
- Do NOT use descriptive text like "dense, hard outer coat" - extract the texture type only

## Text Merging Rules
- SYNTHESIZE all text from all sources into comprehensive combined versions
- Extract unique facts and details from each source
- Eliminate redundancy while preserving all unique information
- Prefer authoritative sources when facts conflict
- Write in a professional, informative tone
- For text_living_needs: combine climate_tolerance, size_of_home, size_of_garden, town_or_country info

## Name Rules
- Use AKC name as canonical_name when available
- Include all variations in alternate_names (from common_names_aliases, also_known_as, etc.)

## Physical Standard (Kennel Club UK specialty)
- If kennelclubuk data has detailed physical fields (head_and_skull, eyes, ears, etc.), include them in the physical_standard object

## Boolean Capabilities
- Convert rating fields to booleans: rating >= 4 = true, rating <= 2 = false, otherwise null
- Dogell has explicit boolean fields for service_dog, therapy_work, etc.

Output valid JSON only, no markdown formatting or code blocks.`;

/**
 * Fetch breed groups with their source data using BATCHED queries
 * This is much faster than fetching one-by-one
 */
async function fetchBreedGroups(
  supabase: SupabaseClient,
  limit?: number,
  offset?: number,
  specificBreedIds?: string[],
  excludeIds?: string[]
): Promise<BreedGroup[]> {
  console.log('Fetching breed groups from mappings (batched)...');
  
  let idsToProcess: string[];
  
  if (specificBreedIds && specificBreedIds.length > 0) {
    console.log(`Fetching specific breeds: ${specificBreedIds.join(', ')}`);
    idsToProcess = specificBreedIds;
  } else {
    // Get unique canonical IDs with pagination (Supabase default limit is 1000)
    const allCanonicalIds: string[] = [];
    const PAGE_SIZE = 1000;
    let pageOffset = 0;
    
    while (true) {
    const { data: canonicalIds, error: idError } = await supabase
      .from('breed_name_mappings')
      .select('canonical_id')
        .order('canonical_id')
        .range(pageOffset, pageOffset + PAGE_SIZE - 1);
    
    if (idError) {
      throw new Error(`Error fetching canonical IDs: ${idError.message}`);
      }
      
      if (!canonicalIds || canonicalIds.length === 0) break;
      
      allCanonicalIds.push(...canonicalIds.map(r => r.canonical_id));
      pageOffset += PAGE_SIZE;
      
      if (canonicalIds.length < PAGE_SIZE) break;
    }
    
    // Get unique IDs
    const uniqueIds = [...new Set(allCanonicalIds)];
    console.log(`Found ${uniqueIds.length} unique breed groups`);
    
    // Apply limit/offset
    idsToProcess = uniqueIds.slice(offset || 0, limit ? (offset || 0) + limit : undefined);
  }
  
  // Exclude already-processed IDs (for resume functionality)
  if (excludeIds && excludeIds.length > 0) {
    const excludeSet = new Set(excludeIds);
    const beforeCount = idsToProcess.length;
    idsToProcess = idsToProcess.filter(id => !excludeSet.has(id));
    console.log(`Excluded ${beforeCount - idsToProcess.length} already-processed breeds`);
  }
  
  console.log(`Processing ${idsToProcess.length} groups`);
  
  if (idsToProcess.length === 0) {
    return [];
  }
  
  // BATCH FETCH: Get all mappings for all breeds
  // Supabase has limits on both IN clause size AND result rows (1000 default)
  // So we need to batch the IDs AND paginate the results
  console.log('  Batch fetching all mappings...');
  const allMappings: Array<{
    canonical_id: string;
    source_table: string;
    source_id: number;
    original_name: string;
    [key: string]: unknown;
  }> = [];
  const ID_BATCH_SIZE = 200; // Smaller batch to avoid result overflow
  const RESULT_PAGE_SIZE = 1000;
  
  for (let i = 0; i < idsToProcess.length; i += ID_BATCH_SIZE) {
    const batchIds = idsToProcess.slice(i, i + ID_BATCH_SIZE);
    
    // Paginate results for this batch of IDs
    let resultOffset = 0;
    let hasMore = true;
    
    while (hasMore) {
      const { data, error: mapError } = await supabase
      .from('breed_name_mappings')
      .select('*')
        .in('canonical_id', batchIds)
        .range(resultOffset, resultOffset + RESULT_PAGE_SIZE - 1);
      
      if (mapError) {
        throw new Error(`Error fetching mappings batch ${i / ID_BATCH_SIZE}: ${mapError.message}`);
      }
      
      if (data && data.length > 0) {
        allMappings.push(...data);
        resultOffset += RESULT_PAGE_SIZE;
        hasMore = data.length === RESULT_PAGE_SIZE;
      } else {
        hasMore = false;
      }
    }
  }
  
  if (allMappings.length === 0) {
    console.log('No mappings found');
    return [];
  }
  
  console.log(`  Found ${allMappings.length} total mappings`);
  
  // Group mappings by canonical_id
  const mappingsByCanonical = new Map<string, typeof allMappings>();
  for (const mapping of allMappings) {
    const existing = mappingsByCanonical.get(mapping.canonical_id) || [];
    existing.push(mapping);
    mappingsByCanonical.set(mapping.canonical_id, existing);
  }
  
  // BATCH FETCH: Get source data from each source table
  // Group by source_table first to minimize queries
  const sourceTableQueries = new Map<string, number[]>();
  for (const mapping of allMappings) {
    const ids = sourceTableQueries.get(mapping.source_table) || [];
    ids.push(mapping.source_id);
    sourceTableQueries.set(mapping.source_table, ids);
  }
  
  console.log(`  Batch fetching from ${sourceTableQueries.size} source tables...`);
  
  // Fetch from each source table in parallel
  const sourceDataMap = new Map<string, Map<number, Record<string, unknown>>>();
  
  await Promise.all(
    Array.from(sourceTableQueries.entries()).map(async ([tableName, ids]) => {
      // Use smaller batches for tables with large rows
      const isLargeRowTable = tableName === 'dogtime_breeds';
      const BATCH_SIZE = isLargeRowTable ? 50 : 500;
      const tableData = new Map<number, Record<string, unknown>>();
      
      // For dogtime, select all columns EXCEPT raw_data (which is ~100KB per row)
      // The table is ~103MB for 555 rows - raw_data is the main bloat
      const selectColumns = isLargeRowTable ? 
        'id,source_url,original_name,adaptability,adapts_well_to_apartment_living,all_around_friendliness,best_family_dogs,dog_friendly,drooling_potential,easy_to_groom,easy_to_train,exercise_needs,friendly_toward_strangers,general_health,good_for_novice_dog_owners,health_and_grooming_needs,high_energy_level,intelligence,intensity,kid_friendly,potential_for_mouthiness,potential_for_playfulness,potential_for_weight_gain,prey_drive,sensitivity_level,shedding,size,tendency_to_bark_or_howl,tolerates_being_alone,tolerates_cold_weather,tolerates_hot_weather,trainability,wanderlust_potential,images,created_at,updated_at,description,overview,history,size_description,personality,care,coat_color_and_grooming,children_and_other_pets,rescue_groups,origin,breed_group,also_known_as,health_summary,behavioral_traits,temperament_description,training_tips,training_socialization_description,coat_description,weight_min,weight_max,height_min,height_max,lifespan_min,lifespan_max,feeding,highlights,breed_organizations,puppies_and_rescue,quick_facts,faq_content,weight_description,height_description,highlights_list,parent_breeds,mix_tags,taxonomy_tags,is_mix_breed'
        : '*';
      
      for (let i = 0; i < ids.length; i += BATCH_SIZE) {
        const batchIds = ids.slice(i, i + BATCH_SIZE);
        const { data, error } = await supabase
          .from(tableName)
          .select(selectColumns)
          .in('id', batchIds);
        
        if (error) {
          console.warn(`  Warning: Error fetching from ${tableName}: ${error.message}`);
      continue;
    }
        
        if (data) {
          for (const row of data) {
            const rowData = row as unknown as Record<string, unknown>;
            if (typeof rowData.id === 'number') {
              tableData.set(rowData.id, rowData);
            }
          }
        }
      }
      
      sourceDataMap.set(tableName, tableData);
      console.log(`    ${tableName}: ${tableData.size} records`);
    })
  );
  
  // Build breed groups from the fetched data
  const groups: BreedGroup[] = [];
  
  for (const canonicalId of idsToProcess) {
    const mappings = mappingsByCanonical.get(canonicalId);
    if (!mappings || mappings.length === 0) continue;
    
    const sourceData: BreedGroup['source_data'] = [];
    
    for (const mapping of mappings) {
      const tableData = sourceDataMap.get(mapping.source_table);
      const row = tableData?.get(mapping.source_id);
      
      if (row) {
      sourceData.push({
        source_table: mapping.source_table,
        source_id: mapping.source_id,
          source_url: (row.source_url as string) || '',
          data: row,
      });
      }
    }
    
    if (sourceData.length > 0) {
      // Sort by trust level
      sourceData.sort((a, b) => 
        (SOURCE_TRUST[a.source_table] || 99) - (SOURCE_TRUST[b.source_table] || 99)
      );
      
      // Deduplicate by source_url
      const seenUrls = new Set<string>();
      const deduplicatedSourceData = sourceData.filter(s => {
        if (!s.source_url || seenUrls.has(s.source_url)) {
          return false;
        }
        seenUrls.add(s.source_url);
        return true;
      });
      
      groups.push({
        canonical_id: canonicalId,
        canonical_name: mappings[0].original_name,
        source_data: deduplicatedSourceData,
      });
    }
  }
  
  console.log(`  Built ${groups.length} breed groups`);
  return groups;
}

/**
 * Build the user prompt for AI merge
 */
function buildMergePrompt(group: BreedGroup): string {
  // Prepare source data summary (filter out high-cost fields)
  const sourcesSummary = group.source_data.map(s => {
    const trustLevel = SOURCE_TRUST[s.source_table] || 99;
    const filteredData = filterSourceData(s.data);
    return `\n### Source: ${s.source_table} (Trust Level ${trustLevel})\n${JSON.stringify(filteredData, null, 2)}`;
  }).join('\n');
  
  return `Merge the following breed data into a single comprehensive record.

Breed: ${group.canonical_name}
Number of sources: ${group.source_data.length}

${sourcesSummary}

Output the merged data as JSON matching this schema:
${AI_OUTPUT_SCHEMA}`;
}

/**
 * Deduplicate sources array by URL
 */
function deduplicateSources(sourceData: BreedGroup['source_data']): Array<{ table: string; url: string }> {
  const sourceMap = new Map<string, { table: string; url: string }>();
  for (const s of sourceData) {
    if (s.source_url && !sourceMap.has(s.source_url)) {
      sourceMap.set(s.source_url, { table: s.source_table, url: s.source_url });
    }
  }
  return Array.from(sourceMap.values());
}

/**
 * Call GPT-4o to merge breed data
 */
async function mergeBreedWithOpenAI(
  openai: OpenAI,
  group: BreedGroup,
  model: string = 'gpt-4o'
): Promise<Partial<Breed> | null> {
  const userPrompt = buildMergePrompt(group);

  try {
    const response = await openai.chat.completions.create({
      model: model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: 4000,
      temperature: 0.3,
      response_format: { type: 'json_object' },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      console.error(`No response for ${group.canonical_name}`);
      return null;
    }
    
    // Parse JSON response
    const parsed = JSON.parse(content);
    
    // Add metadata
    parsed.slug = createSlug(parsed.canonical_name || group.canonical_name);
    parsed.sources = deduplicateSources(group.source_data);
    
    // Collect images from all sources (programmatically, not via AI)
    const breedName = parsed.canonical_name || group.canonical_name;
    parsed.images = collectImagesFromSources(group.source_data, breedName);
    
    return parsed;
  } catch (error) {
    console.error(`Error merging ${group.canonical_name}:`, error);
    return null;
  }
}

/**
 * Call Gemini 2.5 Pro to merge breed data with automatic retry on rate limits
 */
async function mergeBreedWithGemini(
  genAI: GoogleGenerativeAI,
  group: BreedGroup,
  maxRetries: number = 5
): Promise<Partial<Breed> | null> {
  const userPrompt = buildMergePrompt(group);
  const fullPrompt = `${SYSTEM_PROMPT}\n\n${userPrompt}`;

    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-pro',
      generationConfig: {
        temperature: 0.3,
        responseMimeType: 'application/json',
      },
    });

  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
    const result = await model.generateContent(fullPrompt);
    const response = result.response;
    
    // Debug: log the full response structure
    if (!response) {
      console.error(`No response object for ${group.canonical_name}`);
      return null;
    }
    
    // Check for blocked content or safety issues
    if (response.promptFeedback?.blockReason) {
      console.error(`Blocked for ${group.canonical_name}: ${response.promptFeedback.blockReason}`);
      return null;
    }
    
    const content = response.text();
    
    if (!content) {
      console.error(`No text content for ${group.canonical_name}`);
      console.error(`Response candidates:`, JSON.stringify(response.candidates, null, 2));
      return null;
    }
    
    // Parse JSON response (Gemini may include markdown code blocks)
    let jsonContent = content;
    if (jsonContent.includes('```json')) {
      jsonContent = jsonContent.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    }
    
    // Debug: log content length
    console.log(`  Response length: ${content.length} chars`);
    
    // Try to parse, with helpful error if it fails
    let parsed;
    try {
      parsed = JSON.parse(jsonContent.trim());
    } catch (parseError) {
      console.error(`  JSON parse error for ${group.canonical_name}`);
      console.error(`  Content preview (last 200 chars): ...${jsonContent.slice(-200)}`);
      throw parseError;
    }
    
    // Add metadata
    parsed.slug = createSlug(parsed.canonical_name || group.canonical_name);
    parsed.sources = deduplicateSources(group.source_data);
    
    // Collect images from all sources (programmatically, not via AI)
    const breedName = parsed.canonical_name || group.canonical_name;
    parsed.images = collectImagesFromSources(group.source_data, breedName);
    
    return parsed;
    } catch (error: unknown) {
      lastError = error as Error;
      
      // Enhanced error logging to diagnose issues
      const errorObj = error as { 
        status?: number; 
        statusText?: string;
        message?: string;
        code?: string | number;
        errorDetails?: Array<{ '@type': string; retryDelay?: string }>;
        response?: { status?: number };
      };
      
      // Log full error details for debugging
      console.log(`\n  ⚠️ Error for ${group.canonical_name} (attempt ${attempt + 1}/${maxRetries}):`);
      console.log(`    - Error type: ${error?.constructor?.name || typeof error}`);
      console.log(`    - Message: ${errorObj.message || 'No message'}`);
      console.log(`    - Status: ${errorObj.status ?? errorObj.response?.status ?? 'N/A'}`);
      console.log(`    - Code: ${errorObj.code ?? 'N/A'}`);
      if (errorObj.errorDetails) {
        console.log(`    - Error details: ${JSON.stringify(errorObj.errorDetails)}`);
      }
      // On first attempt, dump full error structure to diagnose
      if (attempt === 0) {
        try {
          const errorKeys = Object.keys(error as object);
          console.log(`    - Error keys: [${errorKeys.join(', ')}]`);
          console.log(`    - Full error (first 500 chars): ${JSON.stringify(error).slice(0, 500)}`);
        } catch {
          console.log(`    - Could not stringify error`);
        }
      }
      
      // Check if it's a rate limit error - look in multiple places
      const statusCode = errorObj.status ?? errorObj.response?.status;
      const isRateLimit = statusCode === 429 || 
        errorObj.code === 429 ||
        (errorObj.message && (
          errorObj.message.toLowerCase().includes('rate limit') ||
          errorObj.message.toLowerCase().includes('quota') ||
          errorObj.message.toLowerCase().includes('resource_exhausted') ||
          errorObj.message.toLowerCase().includes('too many requests')
        ));
      
      if (isRateLimit) {
        // Try to extract retry delay from error details
        let waitSeconds = Math.min(30 * Math.pow(2, attempt), 120); // Exponential backoff, max 2 min
        
        // Check for retryDelay in error details
        if (errorObj.errorDetails) {
          const retryInfo = errorObj.errorDetails.find(d => d['@type']?.includes('RetryInfo'));
          if (retryInfo?.retryDelay) {
            const match = retryInfo.retryDelay.match(/(\d+)/);
            if (match) {
              waitSeconds = parseInt(match[1], 10) + 5; // Add 5s buffer
            }
          }
        }
        
        console.log(`  ⏳ Rate limited (attempt ${attempt + 1}/${maxRetries}), waiting ${waitSeconds}s...`);
        await new Promise(resolve => setTimeout(resolve, waitSeconds * 1000));
        continue; // Retry
      }
      
      // For non-rate-limit errors, don't retry
    console.error(`Error merging ${group.canonical_name}:`, error);
    return null;
  }
  }
  
  // All retries exhausted
  console.error(`Failed after ${maxRetries} attempts for ${group.canonical_name}:`, lastError);
  return null;
}

/**
 * Insert or update breed in the breeds table
 */
async function upsertBreed(
  supabase: SupabaseClient,
  breed: Partial<Breed>
): Promise<boolean> {
  if (!breed.slug || !breed.canonical_name) {
    console.error('Missing required fields: slug or canonical_name');
    return false;
  }
  
  // Clean up the data
  const cleanBreed: Record<string, unknown> = {};
  
  for (const [key, value] of Object.entries(breed)) {
    // Skip undefined values
    if (value === undefined) continue;
    
    // Handle arrays
    if (Array.isArray(value)) {
      cleanBreed[key] = value.length > 0 ? value : null;
      continue;
    }
    
    // Handle empty strings
    if (value === '') {
      cleanBreed[key] = null;
      continue;
    }
    
    cleanBreed[key] = value;
  }
  
  // Remove id if present (let DB generate)
  delete cleanBreed.id;
  
  // Add timestamps
  cleanBreed.updated_at = new Date().toISOString();
  
  const { error } = await supabase
    .from('breeds')
    .upsert(cleanBreed, {
      onConflict: 'slug',
    });
  
  if (error) {
    console.error(`Error upserting ${breed.slug}:`, error.message);
    return false;
  }
  
  return true;
}

/**
 * Process a single breed group - used by parallel processor
 */
async function processBreedGroup(
  group: BreedGroup,
  index: number,
  total: number,
  provider: ModelProvider,
  openai: OpenAI | null,
  genAI: GoogleGenerativeAI | null,
  supabase: SupabaseClient,
  rateLimiter: RateLimiter,
  dryRun: boolean,
  verbose: boolean,
  progress: MergeProgress,
  openaiModel: string = 'gpt-4o'
): Promise<{ success: boolean; merged: Partial<Breed> | null }> {
  console.log(`[${index + 1}/${total}] Processing: ${group.canonical_name} (${group.source_data.length} sources)`);
  
  if (verbose) {
    console.log(`  Sources: ${group.source_data.map(s => s.source_table).join(', ')}`);
  }
  
  // Wait for rate limiter before making API call
  await rateLimiter.waitIfNeeded();
  
  // Merge with AI
  let merged: Partial<Breed> | null = null;
  try {
    if (provider === 'openai' && openai) {
      merged = await mergeBreedWithOpenAI(openai, group, openaiModel);
    } else if (provider === 'gemini' && genAI) {
      merged = await mergeBreedWithGemini(genAI, group);
    }
  } catch (error) {
    console.error(`  ❌ Error processing ${group.canonical_name}:`, error);
    progress.failed.push(group.canonical_id);
    saveProgress(progress);
    return { success: false, merged: null };
  }
  
  if (!merged) {
    console.log(`  ❌ Failed to merge ${group.canonical_name}`);
    progress.failed.push(group.canonical_id);
    saveProgress(progress);
    return { success: false, merged: null };
  }
  
  // Verbose output
  if (verbose) {
    console.log(`  Response for ${group.canonical_name}: ${JSON.stringify(merged).slice(0, 200)}...`);
  }
  
  // Validate required fields
  if (!merged.slug || !merged.canonical_name) {
    console.log(`  ⚠️ Missing required fields for ${group.canonical_name}`);
    progress.failed.push(group.canonical_id);
    saveProgress(progress);
    return { success: false, merged };
  }
  
  // Upsert to database (skip if dry run)
  if (dryRun) {
    console.log(`  🔍 [DRY RUN] Would save: ${merged.canonical_name}`);
  } else {
    const success = await upsertBreed(supabase, merged);
    
    if (success) {
      console.log(`  ✅ Saved: ${merged.canonical_name}`);
    } else {
      console.log(`  ❌ Failed to save: ${merged.canonical_name}`);
      progress.failed.push(group.canonical_id);
      saveProgress(progress);
      return { success: false, merged };
    }
  }
  
  // Mark as completed and save progress
  progress.completed.push(group.canonical_id);
  saveProgress(progress);
  
  return { success: true, merged };
}

/**
 * Main function
 */
async function main() {
  const startTime = Date.now();
  
  // Parse command line args
  const args = process.argv.slice(2);
  let limit: number | undefined;
  let offset: number | undefined;
  let verbose = false;
  let dryRun = false;
  let resume = false;
  let concurrency = 5; // Default concurrency
  let rpm = 10; // Default RPM (conservative for Gemini free tier)
  let provider: ModelProvider = DEFAULT_PROVIDER;
  let specificBreeds: string[] = [];
  let openaiModel = 'gpt-4o'; // Default OpenAI model, can be overridden with --model
  
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--limit' && args[i + 1]) {
      limit = parseInt(args[i + 1]);
    }
    if (args[i] === '--offset' && args[i + 1]) {
      offset = parseInt(args[i + 1]);
    }
    if (args[i] === '--verbose' || args[i] === '-v') {
      verbose = true;
    }
    if (args[i] === '--dry-run') {
      dryRun = true;
    }
    if (args[i] === '--resume') {
      resume = true;
    }
    if (args[i] === '--concurrency' && args[i + 1]) {
      concurrency = parseInt(args[i + 1]);
    }
    if (args[i] === '--rpm' && args[i + 1]) {
      rpm = parseInt(args[i + 1]);
    }
    if (args[i] === '--provider' && args[i + 1]) {
      provider = args[i + 1] as ModelProvider;
    }
    if (args[i] === '--openai') {
      provider = 'openai';
    }
    if (args[i] === '--gemini') {
      provider = 'gemini';
    }
    if (args[i] === '--breeds' && args[i + 1]) {
      specificBreeds = args[i + 1].split(',').map(b => b.trim().toLowerCase().replace(/\s+/g, '-'));
    }
    if (args[i] === '--model' && args[i + 1]) {
      openaiModel = args[i + 1];
    }
  }
  
  // Check credentials
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
  }
  
  const supabase = createClient(supabaseUrl, supabaseKey);
  
  // Initialize AI client based on provider
  let openai: OpenAI | null = null;
  let genAI: GoogleGenerativeAI | null = null;
  let modelName = '';
  
  // Set default RPM based on provider if not specified
  if (!args.includes('--rpm')) {
    rpm = provider === 'gemini' ? 10 : 3; // Gemini ~15 RPM free, OpenAI ~60 RPM but expensive
  }
  
  if (provider === 'openai') {
    const openaiKey = process.env.OPENAI_API_KEY;
    if (!openaiKey) {
      console.error('Missing OPENAI_API_KEY');
      process.exit(1);
    }
    openai = new OpenAI({ apiKey: openaiKey });
    modelName = openaiModel;
  } else if (provider === 'gemini') {
    const googleKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    if (!googleKey) {
      console.error('Missing GEMINI_API_KEY or GOOGLE_API_KEY');
      process.exit(1);
    }
    genAI = new GoogleGenerativeAI(googleKey);
    modelName = 'Gemini 2.5 Pro';
  }
  
  // Initialize rate limiter
  const rateLimiter = new RateLimiter(rpm, provider);
  
  // Load or initialize progress
  let progress: MergeProgress;
  if (resume) {
    const existingProgress = loadProgress();
    if (existingProgress && existingProgress.provider === provider) {
      progress = existingProgress;
      console.log(`Resuming from previous run: ${progress.completed.length} completed, ${progress.failed.length} failed`);
    } else {
      console.log('No compatible progress file found, starting fresh');
      progress = { completed: [], failed: [], lastUpdated: '', provider };
    }
  } else {
    clearProgress();
    progress = { completed: [], failed: [], lastUpdated: '', provider };
  }
  
  console.log('='.repeat(60));
  console.log('AI BREED DATA MERGE (PARALLEL)');
  console.log('='.repeat(60));
  console.log(`Provider: ${provider}`);
  console.log(`Model: ${modelName}`);
  console.log(`Concurrency: ${concurrency}`);
  console.log(`Rate Limit: ${rpm} RPM`);
  console.log(`Limit: ${limit || 'all'}`);
  console.log(`Offset: ${offset || 0}`);
  console.log(`Verbose: ${verbose}`);
  console.log(`Dry Run: ${dryRun}`);
  console.log(`Resume: ${resume}`);
  if (specificBreeds.length > 0) {
    console.log(`Specific breeds: ${specificBreeds.join(', ')}`);
  }
  console.log('='.repeat(60));
  
  // Fetch breed groups (with resume exclusion)
  const excludeIds = resume ? [...progress.completed, ...progress.failed] : undefined;
  const groups = await fetchBreedGroups(
    supabase, 
    specificBreeds.length > 0 ? undefined : limit, 
    specificBreeds.length > 0 ? undefined : offset,
    specificBreeds.length > 0 ? specificBreeds : undefined,
    excludeIds
  );
  
  console.log(`\nLoaded ${groups.length} breed groups for processing`);
  
  if (groups.length === 0) {
    console.log('\nNo breeds to process!');
    return;
  }
  
  // Create concurrency limiter
  const limitFn = pLimit(concurrency);
  
  // Process all groups in parallel with controlled concurrency
  const stats = { success: 0, failed: 0 };
  const allResults: Array<{ group: BreedGroup; merged: Partial<Breed> | null }> = [];
  
  console.log(`\nStarting parallel processing with concurrency=${concurrency}...`);
  
  const tasks = groups.map((group, index) =>
    limitFn(async () => {
      const result = await processBreedGroup(
        group,
        index,
        groups.length,
        provider,
        openai,
        genAI,
        supabase,
        rateLimiter,
        dryRun,
        verbose,
        progress,
        openaiModel
      );
      
      if (result.success) {
        stats.success++;
      } else {
        stats.failed++;
      }
      
      allResults.push({ group, merged: result.merged });
      
      return result;
    })
  );
  
  await Promise.all(tasks);
  
  // Calculate timing
  const endTime = Date.now();
  const durationMs = endTime - startTime;
  const durationMin = Math.floor(durationMs / 60000);
  const durationSec = Math.floor((durationMs % 60000) / 1000);
  
  // Save results to file for analysis (if verbose or dry run)
  if (verbose || dryRun) {
    const resultsPath = './scripts/merge/ai-merge-test-results.json';
    fs.writeFileSync(resultsPath, JSON.stringify(allResults, null, 2));
    console.log(`\nTest results saved to ${resultsPath}`);
  }
  
  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('MERGE SUMMARY');
  console.log('='.repeat(60));
  console.log(`Total processed: ${groups.length}`);
  console.log(`Successful:      ${stats.success}`);
  console.log(`Failed:          ${stats.failed}`);
  console.log(`Duration:        ${durationMin}m ${durationSec}s`);
  console.log(`Avg per breed:   ${(durationMs / groups.length / 1000).toFixed(2)}s`);
  
  // Show cumulative progress if resuming
  if (resume) {
    console.log(`\nCumulative progress:`);
    console.log(`  Total completed: ${progress.completed.length}`);
    console.log(`  Total failed:    ${progress.failed.length}`);
  }
  
  console.log('\n✅ Merge complete!');
}

// Run
main().catch(console.error);


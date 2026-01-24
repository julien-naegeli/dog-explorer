/**
 * Database saving logic for DogTime breeds
 * Normalizes field names and saves to Supabase dogtime_breeds table
 */

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { RawBreed } from './types';

// Load environment variables from .env.local
config({ path: '.env.local' });

// Initialize Supabase client for scripts (using service role for writes)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.warn('⚠️ Supabase environment variables not set. Database saving disabled.');
}

const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

/**
 * Maps scraped rating field names to database column names
 * Key: scraped field name (with "(rating)" suffix), Value: database column name
 */
const RATING_FIELD_MAP: Record<string, string> = {
  'adaptability (rating)': 'adaptability',
  'adapts well to apartment living (rating)': 'adapts_well_to_apartment_living',
  'all-around friendliness (rating)': 'all_around_friendliness',
  'best family dogs (rating)': 'best_family_dogs',
  'dog friendly (rating)': 'dog_friendly',
  'drooling potential (rating)': 'drooling_potential',
  'easy to groom (rating)': 'easy_to_groom',
  'easy to train (rating)': 'easy_to_train',
  'exercise needs (rating)': 'exercise_needs',
  'friendly toward strangers (rating)': 'friendly_toward_strangers',
  'general health (rating)': 'general_health',
  'good for novice dog owners (rating)': 'good_for_novice_dog_owners',
  'health and grooming needs (rating)': 'health_and_grooming_needs',
  'high energy level (rating)': 'high_energy_level',
  'intelligence (rating)': 'intelligence',
  'intensity (rating)': 'intensity',
  'kid-friendly (rating)': 'kid_friendly',
  'potential for mouthiness (rating)': 'potential_for_mouthiness',
  'potential for playfulness (rating)': 'potential_for_playfulness',
  'potential for weight gain (rating)': 'potential_for_weight_gain',
  'prey drive (rating)': 'prey_drive',
  'sensitivity level (rating)': 'sensitivity_level',
  'shedding (rating)': 'shedding',
  'size (rating)': 'size',
  'tendency to bark or howl (rating)': 'tendency_to_bark_or_howl',
  'tolerates being alone (rating)': 'tolerates_being_alone',
  'tolerates cold weather (rating)': 'tolerates_cold_weather',
  'tolerates hot weather (rating)': 'tolerates_hot_weather',
  'trainability (rating)': 'trainability',
  'wanderlust potential (rating)': 'wanderlust_potential',
};

/**
 * Maps scraped text field names to database column names
 */
const TEXT_FIELD_MAP: Record<string, string> = {
  'description': 'description',
  'overview': 'overview',
  'history': 'history',
  'size_description': 'size_description',
  'personality': 'personality',
  'care': 'care',
  'coat_color_and_grooming': 'coat_color_and_grooming',
  'children_and_other_pets': 'children_and_other_pets',
  'rescue_groups': 'rescue_groups',
  'origin': 'origin',
  'breed_group': 'breed_group',
  'health_summary': 'health_summary',
  'temperament_description': 'temperament_description',
  'training_tips': 'training_tips',
  'feeding': 'feeding',
  'highlights': 'highlights',
  'weight_description': 'weight_description',
  'height_description': 'height_description',
};

/**
 * Canonical section suffixes that map to database columns
 * When we see section_{breed_name}_{suffix}, we extract {suffix} and map it
 */
const SECTION_TO_COLUMN: Record<string, string> = {
  'overview': 'overview',
  'history': 'history',
  'personality': 'personality',
  'care': 'care',
  'health': 'health_summary',
  'feeding': 'feeding',
  'coat_color_and_grooming': 'coat_color_and_grooming',
  'children_and_other_pets': 'children_and_other_pets',
  'rescue_groups': 'rescue_groups',
  'highlights': 'highlights',
  'size': 'size_description',
  'characteristics': 'behavioral_traits',
  'breed_organizations': 'breed_organizations',
  'puppies_and_rescue': 'puppies_and_rescue',
  'quick_facts': 'quick_facts',
};

/**
 * Generic sections that are the same across all breeds (DogTime's tips)
 * We skip these as they're not breed-specific content
 */
const GENERIC_SECTIONS_TO_SKIP = new Set([
  'section_behavior_and_temperament_traits',
  'section_coat_and_color_variations',
  'section_dealing_with_drooling',
  'section_dog_biting_and_mouthing',
  'section_dog_training_guidelines',
  'section_effective_ways_to_deal_with_a_vocal_dog',
  'section_exercise_and_training_for_highintensity_dogs',
  'section_exercise_needs_for_your_active_dog',
  'section_feeding_and_nutrition',
  'section_how_much_exercise_does_my_dog_need',
  'section_how_to_address_a_high_prey_drive',
  'section_how_to_know_if_a_dog_is_good_with_families',
  'section_how_to_know_if_a_dog_is_kidfriendly',
  'section_make_the_most_of_playtime',
  'section_mental_stimulation_for_your_dog',
  'section_more_info_for_you',
  'section_other_behavioral_concerns',
  'section_physical_features_and_appearance',
  'section_preventatives_and_veterinary_care',
  'section_raising_a_dogfriendly_dog',
  'section_raising_a_strangerfriendly_dog',
  'section_recommended_screenings_for_general_health',
  'section_related',
  'section_safety_tips_for_coldweather_breeds',
  'section_safety_tips_for_dogs_with_wanderlust_potential',
  'section_safety_tips_for_hot_weather',
  'section_some_breeds_have_unique_grooming_needs',
  'section_tips_for_firsttime_or_novice_dog_owners',
  'section_tips_for_highlysensitive_dogs',
  'section_tips_for_leaving_your_dog_home_alone',
  'section_training_and_socialization',
  'section_training_dogs_with_a_potential_for_mouthiness',
  'section_training_tips_for_apartment_dogs',
  'section_ways_to_manage_weight_gain_in_dogs',
]);

/**
 * Normalizes a section field name by stripping the breed name
 * e.g., "section_labrador_retriever_history" -> "history"
 * Returns the column name if mappable, or null if should be skipped
 */
function normalizeSectionKey(key: string, breedName: string): string | null {
  if (!key.startsWith('section_')) return null;
  
  // Skip generic sections
  if (GENERIC_SECTIONS_TO_SKIP.has(key)) return null;
  
  // Remove "section_" prefix
  let sectionPart = key.slice(8);
  
  // Try to strip breed name (convert to snake_case for matching)
  const breedSlug = breedName.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  
  if (sectionPart.startsWith(breedSlug + '_')) {
    sectionPart = sectionPart.slice(breedSlug.length + 1);
  }
  
  // Check if it maps to a known column
  if (SECTION_TO_COLUMN[sectionPart]) {
    return SECTION_TO_COLUMN[sectionPart];
  }
  
  // Handle special cases for breed-specific FAQs
  // e.g., "section_what_is_a_f1b_goldendoodle" -> faq_content
  if (sectionPart.startsWith('what_is_') || 
      sectionPart.startsWith('how_big_') || 
      sectionPart.startsWith('how_much_') ||
      sectionPart.startsWith('how_to_groom_') ||
      sectionPart.includes('_training_tips_for_')) {
    return 'faq_content';
  }
  
  // Handle "frenchie_quick_facts" and similar
  if (sectionPart.includes('quick_facts')) {
    return 'quick_facts';
  }
  
  return null; // Unknown section, skip it
}

export interface NormalizedBreedData {
  // Core fields
  source_url: string;
  original_name: string;
  
  // Rating fields (integers 1-5)
  adaptability?: number;
  adapts_well_to_apartment_living?: number;
  all_around_friendliness?: number;
  best_family_dogs?: number;
  dog_friendly?: number;
  drooling_potential?: number;
  easy_to_groom?: number;
  easy_to_train?: number;
  exercise_needs?: number;
  friendly_toward_strangers?: number;
  general_health?: number;
  good_for_novice_dog_owners?: number;
  health_and_grooming_needs?: number;
  high_energy_level?: number;
  intelligence?: number;
  intensity?: number;
  kid_friendly?: number;
  potential_for_mouthiness?: number;
  potential_for_playfulness?: number;
  potential_for_weight_gain?: number;
  prey_drive?: number;
  sensitivity_level?: number;
  shedding?: number;
  size?: number;
  tendency_to_bark_or_howl?: number;
  tolerates_being_alone?: number;
  tolerates_cold_weather?: number;
  tolerates_hot_weather?: number;
  trainability?: number;
  wanderlust_potential?: number;
  
  // Physical measurements
  weight_min?: number;
  weight_max?: number;
  height_min?: number;
  height_max?: number;
  lifespan_min?: number;
  lifespan_max?: number;
  
  // Text fields
  description?: string;
  overview?: string;
  history?: string;
  size_description?: string;
  personality?: string;
  care?: string;
  coat_color_and_grooming?: string;
  children_and_other_pets?: string;
  rescue_groups?: string;
  origin?: string;
  breed_group?: string;
  health_summary?: string;
  temperament_description?: string;
  training_tips?: string;
  feeding?: string;
  highlights?: string;
  behavioral_traits?: string;
  weight_description?: string;
  height_description?: string;
  breed_organizations?: string;
  puppies_and_rescue?: string;
  quick_facts?: string;
  faq_content?: string;
  
  // Array/list fields (as JSONB)
  highlights_list?: string[];
  parent_breeds?: string[];
  mix_tags?: string[];
  taxonomy_tags?: string[];
  
  // Boolean flags
  is_mix_breed?: boolean;
  
  // JSON fields
  images?: string; // JSON string of image URLs
  raw_data?: unknown; // Complete raw scraped data as JSONB
}

/**
 * Normalizes a RawBreed object into database-ready format
 */
export function normalizeBreedData(breed: RawBreed): NormalizedBreedData {
  const fields = breed.fields as Record<string, unknown>;
  const breedName = breed.original_name;
  
  // Use a plain object for dynamic key assignment, then cast at the end
  const result: Record<string, unknown> = {
    source_url: breed.url,
    original_name: breedName,
  };
  
  // For FAQ content, we may accumulate multiple sections
  const faqParts: string[] = [];
  
  for (const [key, value] of Object.entries(fields)) {
    // Skip null/undefined values
    if (value === null || value === undefined) continue;
    
    // Check if it's a rating field
    if (RATING_FIELD_MAP[key]) {
      const colName = RATING_FIELD_MAP[key];
      const numValue = typeof value === 'number' ? value : parseInt(String(value), 10);
      if (!isNaN(numValue)) {
        result[colName] = numValue;
      }
      continue;
    }
    
    // Check if it's a known text field
    if (TEXT_FIELD_MAP[key]) {
      const colName = TEXT_FIELD_MAP[key];
      result[colName] = String(value);
      continue;
    }
    
    // Check if it's a physical measurement
    if (key === 'height_min' || key === 'height_max' || 
        key === 'weight_min' || key === 'weight_max' ||
        key === 'lifespan_min' || key === 'lifespan_max') {
      const numValue = typeof value === 'number' ? value : parseInt(String(value), 10);
      if (!isNaN(numValue)) {
        result[key] = numValue;
      }
      continue;
    }
    
    // Check if it's a list/array field
    if (key === 'highlights_list' || key === 'parent_breeds' || key === 'mix_tags' || key === 'taxonomy_tags') {
      if (Array.isArray(value)) {
        result[key] = value;
      }
      continue;
    }
    
    // Check if it's the mix breed boolean
    if (key === 'is_mix_breed') {
      result.is_mix_breed = Boolean(value);
      continue;
    }
    
    // Check if it's a section field that can be normalized
    if (key.startsWith('section_')) {
      const colName = normalizeSectionKey(key, breedName);
      if (colName === 'faq_content') {
        // Accumulate FAQ content
        faqParts.push(String(value));
      } else if (colName) {
        // Only set if not already set (prefer non-section versions)
        if (!result[colName]) {
          result[colName] = String(value);
        }
      }
      continue;
    }
    
    // Skip text-only versions of rating fields (we only want the numeric rating)
    // These are fields without "(rating)" suffix that duplicate the rating data
    const ratingTextFields = [
      'adaptability', 'adapts well to apartment living', 'all-around friendliness',
      'best family dogs', 'dog friendly', 'drooling potential', 'easy to groom',
      'easy to train', 'exercise needs', 'friendly toward strangers', 'general health',
      'good for novice dog owners', 'health and grooming needs', 'high energy level',
      'intelligence', 'intensity', 'kid-friendly', 'potential for mouthiness',
      'potential for playfulness', 'potential for weight gain', 'prey drive',
      'sensitivity level', 'shedding', 'size', 'tendency to bark or howl',
      'tolerates being alone', 'tolerates cold weather', 'tolerates hot weather',
      'trainability', 'wanderlust potential'
    ];
    if (ratingTextFields.includes(key)) {
      continue; // Skip, we use the "(rating)" version instead
    }
    
    // Everything else is skipped (we've normalized everything we need)
  }
  
  // Combine FAQ parts if any
  if (faqParts.length > 0) {
    result.faq_content = faqParts.join('\n\n---\n\n');
  }
  
  // Add images as JSON string
  if (breed.images && breed.images.length > 0) {
    result.images = JSON.stringify(breed.images);
  }
  
  // Store the complete raw data as JSONB for future reference
  // This ensures we never lose any scraped data
  result.raw_data = breed;
  
  return result as unknown as NormalizedBreedData;
}

/**
 * Saves a normalized breed to the Supabase dogtime_breeds table
 */
export async function saveBreedToDatabase(breed: NormalizedBreedData): Promise<{ success: boolean; error?: string }> {
  if (!supabase) {
    return { success: false, error: 'Supabase client not initialized' };
  }
  
  try {
    const insertData = {
      ...breed,
      updated_at: new Date().toISOString(),
    };
    
    // Upsert by source_url (update if exists, insert if not)
    const { error } = await supabase
      .from('dogtime_breeds')
      .upsert(insertData, { 
        onConflict: 'source_url',
        ignoreDuplicates: false 
      });
    
    if (error) {
      return { success: false, error: error.message };
    }
    
    return { success: true };
  } catch (err) {
    return { success: false, error: String(err) };
  }
}

/**
 * Batch save multiple breeds to the database
 */
export async function saveBreedsToDatabase(breeds: RawBreed[]): Promise<{ saved: number; failed: number; errors: string[] }> {
  const results = { saved: 0, failed: 0, errors: [] as string[] };
  
  if (!supabase) {
    results.errors.push('Supabase client not initialized. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables.');
    results.failed = breeds.length;
    return results;
  }
  
  for (const breed of breeds) {
    const normalized = normalizeBreedData(breed);
    const result = await saveBreedToDatabase(normalized);
    
    if (result.success) {
      results.saved++;
      console.log(`  ✅ ${breed.original_name}`);
    } else {
      results.failed++;
      results.errors.push(`${breed.original_name}: ${result.error}`);
      console.log(`  ❌ ${breed.original_name}: ${result.error}`);
    }
  }
  
  return results;
}

/**
 * Check if database saving is available
 */
export function isDatabaseAvailable(): boolean {
  return supabase !== null;
}

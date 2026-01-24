/**
 * Database saving logic for AKC breeds
 * Normalizes field names and saves to Supabase akc_breeds table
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
 * Maps trait IDs from AKC to database columns
 */
const TRAIT_ID_TO_COLUMN: Record<string, string> = {
  'affectionate_with_family': 'affectionate_with_family',
  'good_with_young_children': 'good_with_young_children',
  'good_with_other_dogs': 'good_with_other_dogs',
  'shedding_level': 'shedding_level',
  'coat_grooming_frequency': 'coat_grooming_frequency',
  'drooling_level': 'drooling_level',
  'openness_to_strangers': 'openness_to_strangers',
  'playfulness_level': 'playfulness_level',
  'watchdog_protective_nature': 'watchdog_protective_nature',
  'adaptability_level': 'adaptability_level',
  'trainability_level': 'trainability_level',
  'energy_level': 'energy_level',
  'barking_level': 'barking_level',
  'mental_stimulation_needs': 'mental_stimulation_needs',
};

/**
 * Key details section to database column mapping
 */
const KEY_DETAILS_TO_COLUMN: Record<string, string> = {
  'health': 'health_description',
  'nutrition': 'nutrition_description',
  'grooming': 'grooming_description',
  'exercise': 'exercise_description',
  'training': 'training_description',
};

export interface NormalizedAkcBreedData {
  // Core fields
  source_url: string;
  original_name: string;
  group?: string;
  description_ld?: string;
  
  // Text sections (existing columns)
  about_the_breed?: string;
  health_info?: string;
  nutrition_info?: string;
  grooming_info?: string;
  exercise_info?: string;
  training_info?: string;
  
  // NEW: Key details text descriptions
  health_description?: string;
  nutrition_description?: string;
  grooming_description?: string;
  exercise_description?: string;
  training_description?: string;
  
  // Rating fields (integers 1-5)
  affectionate_with_family?: number;
  good_with_young_children?: number;
  good_with_other_dogs?: number;
  shedding_level?: number;
  coat_grooming_frequency?: number;
  drooling_level?: number;
  openness_to_strangers?: number;
  playfulness_level?: number;
  watchdog_protective_nature?: number;
  adaptability_level?: number;
  trainability_level?: number;
  energy_level?: number;
  barking_level?: number;
  mental_stimulation_needs?: number;
  
  // Coat info
  coat_type?: string;
  coat_length?: string;
  
  // Health
  recommended_tests?: string;
  health_statement_link?: string;
  
  // Related breeds and images
  related_breeds?: string;
  images?: string;
  raw_data?: unknown;
}

interface AkcTrait {
  id: string;
  title: string;
  type: string;
  score: number | null;
  description?: string;
  low_label?: string;
  high_label?: string;
  choices?: string[];
  selected?: string[];
}

/**
 * Normalizes a RawBreed object from AKC into database-ready format
 */
export function normalizeBreedData(breed: RawBreed): NormalizedAkcBreedData {
  const fields = breed.fields as Record<string, unknown>;
  
  // Use a plain object for dynamic assignment
  const result: Record<string, unknown> = {
    source_url: breed.url,
    original_name: breed.original_name,
  };
  
  // Extract description_ld
  if (typeof fields.description_ld === 'string') {
    result.description_ld = fields.description_ld;
  }
  
  // Extract group
  if (typeof fields.group === 'string') {
    result.group = fields.group;
  }
  
  // Extract about the breed
  if (typeof fields['about the breed'] === 'string') {
    result.about_the_breed = fields['about the breed'];
  }
  
  // Extract traits_all (rating fields)
  const traitsAll = fields.traits_all as AkcTrait[] | undefined;
  if (Array.isArray(traitsAll)) {
    for (const trait of traitsAll) {
      // Handle radio type traits (1-5 scores)
      if (trait.type === 'radio' && typeof trait.score === 'number') {
        const colName = TRAIT_ID_TO_COLUMN[trait.id];
        if (colName) {
          result[colName] = trait.score;
        }
      }
      // Handle checkbox type traits (coat_type, coat_length)
      else if (trait.type === 'checkbox' && Array.isArray(trait.selected) && trait.selected.length > 0) {
        if (trait.id === 'coat_type') {
          result.coat_type = trait.selected.join(', ');
        } else if (trait.id === 'coat_length') {
          result.coat_length = trait.selected.join(', ');
        }
      }
    }
  }
  
  // Extract key details (text descriptions) - NEW columns
  const keyDetails = fields['key details'] as Record<string, string> | undefined;
  if (keyDetails && typeof keyDetails === 'object') {
    for (const [key, colName] of Object.entries(KEY_DETAILS_TO_COLUMN)) {
      const value = keyDetails[key];
      if (value && typeof value === 'string') {
        result[colName] = value;
      }
    }
  }
  
  // Extract health sections
  const healthSections = fields.health_sections as Record<string, unknown> | undefined;
  if (healthSections && typeof healthSections === 'object') {
    if (typeof healthSections.parent_club_health_statement_link === 'string') {
      result.health_statement_link = healthSections.parent_club_health_statement_link;
    }
    if (Array.isArray(healthSections.recommended_tests)) {
      result.recommended_tests = healthSections.recommended_tests.join(', ');
    }
  }
  
  // Extract related breeds
  const relatedBreeds = fields.related_breeds as Array<{ name: string; url: string }> | undefined;
  if (Array.isArray(relatedBreeds) && relatedBreeds.length > 0) {
    result.related_breeds = JSON.stringify(relatedBreeds);
  }
  
  // Add images as JSON string
  if (breed.images && breed.images.length > 0) {
    result.images = JSON.stringify(breed.images);
  }
  
  // Store the complete raw data as JSONB for future reference
  result.raw_data = breed;
  
  return result as unknown as NormalizedAkcBreedData;
}

/**
 * Saves a normalized breed to the Supabase akc_breeds table
 */
export async function saveBreedToDatabase(breed: NormalizedAkcBreedData): Promise<{ success: boolean; error?: string }> {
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
      .from('akc_breeds')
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




/**
 * Database saving logic for Chewy breeds
 * Normalizes field names and saves to Supabase chewy_breeds table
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
 * Trait meter ID to database column mapping
 */
const TRAIT_METER_TO_COLUMN: Record<string, string> = {
  // Basic Care
  'exercise_needs': 'exercise_needs',
  'health_issues': 'health_issues',
  'grooming_needs': 'grooming_needs',
  'training_needs': 'training_needs',
  'shedding_level': 'shedding_level',
  
  // Personality
  'friendliness': 'friendliness',
  'playfulness': 'playfulness',
  'energy_level': 'energy_level',
  
  // Adaptability
  'good_for_apartments_and_small_homes': 'good_for_apartments',
  'sensitive_to_cold_weather': 'cold_weather_tolerance',
  'sensitive_to_warm_weather': 'hot_weather_tolerance',
  'good_for_first_time_pet_parents': 'good_for_first_time_owners',
  
  // Social Life
  'good_with_kids': 'good_with_kids',
  'good_with_cats': 'good_with_cats',
  'good_with_other_dogs': 'good_with_dogs',
};

/**
 * Header meter ID to database column mapping
 */
const HEADER_METER_TO_COLUMN: Record<string, string> = {
  'maintenance_level': 'maintenance_level',
  'friendliness': 'friendliness',
};

/**
 * Header snapshot key to database column mapping
 */
const SNAPSHOT_TO_COLUMN: Record<string, string> = {
  'Temperament': 'temperament',
  'Weight': 'weight',
  'Height': 'height',
  'Life Expectancy': 'life_expectancy',
  'Coat Color': 'coat_color',
};

/**
 * Key details section to database column mapping
 */
const KEY_DETAILS_TO_COLUMN: Record<string, string> = {
  'characteristics': 'characteristics',
  'appearance': 'appearance',
  'temperament': 'temperament_description',
  'care_grooming': 'care_grooming',
  'health': 'health_description',
  'exercise': 'exercise_description',
  'training': 'training_description',
  'history': 'history',
  'nutrition': 'nutrition',
};

export interface NormalizedChewyBreedData {
  // Core fields
  source_url: string;
  original_name: string;
  description_ld?: string;
  
  // Header snapshot fields (text)
  temperament?: string;
  weight?: string;
  height?: string;
  life_expectancy?: string;
  coat_color?: string;
  
  // Header meters (integer 1-5)
  maintenance_level?: number;
  friendliness?: number;
  
  // Traits: Basic Care
  exercise_needs?: number;
  health_issues?: number;
  grooming_needs?: number;
  training_needs?: number;
  shedding_level?: number;
  
  // Traits: Personality
  playfulness?: number;
  energy_level?: number;
  
  // Traits: Adaptability
  good_for_apartments?: number;
  cold_weather_tolerance?: number;
  hot_weather_tolerance?: number;
  good_for_first_time_owners?: number;
  
  // Traits: Social
  good_with_kids?: number;
  good_with_cats?: number;
  good_with_dogs?: number;
  
  // Key Details (text descriptions)
  characteristics?: string;
  appearance?: string;
  temperament_description?: string;
  care_grooming?: string;
  health_description?: string;
  exercise_description?: string;
  training_description?: string;
  history?: string;
  nutrition?: string;
  
  // Related breeds (jsonb array)
  related_breeds?: unknown[];
  
  // Header intro/updated
  header_intro?: string;
  header_updated?: string;
  
  // JSON fields
  images?: string;
  raw_data?: unknown;
}

interface TraitMeter {
  id: string;
  title: string;
  value: number;
  category?: string;
  min_label?: string;
  max_label?: string;
  aria?: string;
}

interface RelatedBreed {
  name: string;
  url: string;
  image?: string;
}

/**
 * Normalizes a RawBreed object from Chewy into database-ready format
 */
export function normalizeBreedData(breed: RawBreed): NormalizedChewyBreedData {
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
  
  // Extract header snapshots
  const headerSnapshots = fields.header_snapshots as Record<string, string> | undefined;
  if (headerSnapshots && typeof headerSnapshots === 'object') {
    for (const [key, colName] of Object.entries(SNAPSHOT_TO_COLUMN)) {
      const value = headerSnapshots[key];
      if (value) {
        result[colName] = value;
      }
    }
  }
  
  // Extract header meters (1-5 ratings in header area)
  const headerMeters = fields.header_meters as TraitMeter[] | undefined;
  if (Array.isArray(headerMeters)) {
    for (const meter of headerMeters) {
      const colName = HEADER_METER_TO_COLUMN[meter.id];
      if (colName && typeof meter.value === 'number') {
        result[colName] = meter.value;
      }
    }
  }
  
  // Extract traits meters (1-5 ratings from characteristics tabs)
  const traitsMeters = fields.traits_meters as TraitMeter[] | undefined;
  if (Array.isArray(traitsMeters)) {
    for (const meter of traitsMeters) {
      const colName = TRAIT_METER_TO_COLUMN[meter.id];
      if (colName && typeof meter.value === 'number') {
        // Only set if not already set (header meters take precedence for friendliness)
        if (result[colName] === undefined) {
          result[colName] = meter.value;
        }
      }
    }
  }
  
  // Extract key details (text descriptions)
  const keyDetails = fields['key details'] as Record<string, string> | undefined;
  if (keyDetails && typeof keyDetails === 'object') {
    for (const [key, colName] of Object.entries(KEY_DETAILS_TO_COLUMN)) {
      const value = keyDetails[key];
      if (value && typeof value === 'string') {
        result[colName] = value;
      }
    }
  }
  
  // Extract related breeds
  const relatedBreeds = fields.related_breeds as RelatedBreed[] | undefined;
  if (Array.isArray(relatedBreeds) && relatedBreeds.length > 0) {
    result.related_breeds = relatedBreeds;
  }
  
  // Extract header intro and updated
  if (typeof fields.header_intro === 'string') {
    result.header_intro = fields.header_intro;
  }
  if (typeof fields.header_updated === 'string') {
    result.header_updated = fields.header_updated;
  }
  
  // Add images as JSON string
  if (breed.images && breed.images.length > 0) {
    result.images = JSON.stringify(breed.images);
  }
  
  // Store the complete raw data as JSONB for future reference
  result.raw_data = breed;
  
  return result as unknown as NormalizedChewyBreedData;
}

/**
 * Saves a normalized breed to the Supabase chewy_breeds table
 */
export async function saveBreedToDatabase(breed: NormalizedChewyBreedData): Promise<{ success: boolean; error?: string }> {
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
      .from('chewy_breeds')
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




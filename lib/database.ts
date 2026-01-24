/**
 * Database query functions for the dog breed explorer
 * Updated to use Supabase instead of Drizzle ORM
 */

import {
  getBreedBySlug as supabaseGetBreedBySlug,
  getSimilarBreeds as supabaseGetSimilarBreeds,
  getRandomBreeds as supabaseGetRandomBreeds,
  getDatabaseStats as supabaseGetDatabaseStats,
  searchBreeds as supabaseSearchBreeds,
} from '@/db/queries/breeds';

// Re-export types from database queries
export type { BreedFilters, BreedListItem } from '@/db/queries/breeds';

// Type definitions for breed data
export interface Breed {
  id: number;
  name: string;
  slug: string;
  size: string | null;
  exercise: number | null;
  shedding: number | null;
  grooming: number | null;
  trainability: number | null;
  coat_length: string | null;
  life_expectancy_min: number | null;
  life_expectancy_max: number | null;
  images: string | null;
}

export interface BreedWithDetails extends Breed {
  breed_group: string | null;
  purpose: string | null;
  origin_regions: string | null;
  weight_male_min: number | null;
  weight_male_max: number | null;
  weight_female_min: number | null;
  weight_female_max: number | null;
  height_male_min: number | null;
  height_male_max: number | null;
  height_female_min: number | null;
  height_female_max: number | null;
  activity_minutes_per_day: number | null;
  walk_mileage_per_week: number | null;
  brushing_frequency: string | null;
  coat_texture: string | null;
  coat_density: string | null;
  
  // Related data arrays
  coat_colors: { color: string }[];
  eye_colors: { color: string }[];
  nose_colors: { color: string }[];
  grooming_tools: { tool_name: string }[];
  health_risks: { condition: string; sources: string[] }[];
  health_tests: { test_name: string; sources: string[] }[];
  content: { content_type: string; content: string; source_name: string }[];
  standards: { section_name: string; section_content: string }[];
  food_info: {
    cups_per_day: number | null;
    daily_cost_min: number | null;
    daily_cost_max: number | null;
    monthly_cost_min: number | null;
    monthly_cost_max: number | null;
  }[];
  growth_data: {
    age_months: number;
    male_height_inches: number | null;
    male_weight_lbs: number | null;
    female_height_inches: number | null;
    female_weight_lbs: number | null;
  }[];
  similar_maintenance: { similar_breed_name: string; similarity_score: number | null }[];
  similar_size: { similar_breed_name: string; similarity_score: number | null }[];
  source_info: { source_name: string; source_url: string | null }[];
}

/**
 * Get all breeds with basic information
 */
export async function getAllBreeds() {
  const breeds = await supabaseSearchBreeds('', 10000); // Get all breeds
  return breeds;
}

/**
 * Get a single breed by slug with full details
 */
export async function getBreedBySlug(slug: string) {
  return await supabaseGetBreedBySlug(slug);
}

/**
 * Search and filter breeds
 * Note: This is now handled by the API route which uses Supabase directly
 * This function is kept for backwards compatibility
 */
export async function searchBreeds(search?: string, limit: number = 10) {
  return await supabaseSearchBreeds(search || '', limit);
}

// Note: These helper functions can now be implemented using the Supabase API
// They are kept here for backwards compatibility but will use the new system

/**
 * Get database statistics
 */
export async function getDatabaseStats() {
  return await supabaseGetDatabaseStats();
}

/**
 * Get random breed recommendations
 */
export async function getRandomBreeds(count: number = 5) {
  return await supabaseGetRandomBreeds(count);
}

/**
 * Get breeds similar to a given breed (same size + similar exercise level)
 */
export async function getSimilarBreeds(breedSlug: string, count: number = 5) {
  return await supabaseGetSimilarBreeds(breedSlug, count);
}

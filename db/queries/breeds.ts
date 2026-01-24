/**
 * Breed queries for Supabase
 */

import { supabase } from '../client';

export interface BreedFilters {
  search?: string;
  size?: string;
  coat_length?: string;
  exercise_min?: number;
  exercise_max?: number;
  shedding_min?: number;
  shedding_max?: number;
  grooming_min?: number;
  grooming_max?: number;
  trainability_min?: number;
  trainability_max?: number;
  lifespan_min?: number;
  lifespan_max?: number;
}

export interface BreedListParams extends BreedFilters {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// Return type for breed list items
export interface BreedListItem {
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

// Columns to select for list view (using actual Supabase column names)
const LIST_COLUMNS = `
  id,
  slug,
  canonical_name,
  size_category,
  rating_exercise_needs,
  rating_shedding_level,
  rating_grooming_needs,
  rating_trainability,
  coat_length,
  lifespan_min_years,
  lifespan_max_years,
  images
`;

interface SupabaseBreedRow {
  id: number;
  canonical_name: string;
  slug: string;
  size_category: string | null;
  rating_exercise_needs: number | null;
  rating_shedding_level: number | null;
  rating_grooming_needs: number | null;
  rating_trainability: number | null;
  coat_length: string | null;
  lifespan_min_years: number | null;
  lifespan_max_years: number | null;
  images: unknown;
}

/**
 * Transform Supabase row to BreedListItem
 */
function transformToBreedListItem(row: SupabaseBreedRow): BreedListItem {
  return {
    id: row.id,
    name: row.canonical_name,
    slug: row.slug,
    size: row.size_category,
    exercise: row.rating_exercise_needs,
    shedding: row.rating_shedding_level,
    grooming: row.rating_grooming_needs,
    trainability: row.rating_trainability,
    coat_length: row.coat_length,
    life_expectancy_min: row.lifespan_min_years,
    life_expectancy_max: row.lifespan_max_years,
    images: row.images ? JSON.stringify(row.images) : null,
  };
}

/**
 * Get paginated and filtered list of breeds
 */
export async function getBreeds(params: BreedListParams = {}) {
  const {
    page = 1,
    pageSize = 20,
    sortBy = 'canonical_name',
    sortOrder = 'asc',
    search,
    size,
    coat_length,
    exercise_min = 1,
    exercise_max = 5,
    shedding_min = 1,
    shedding_max = 5,
    grooming_min = 1,
    grooming_max = 5,
    trainability_min = 1,
    trainability_max = 5,
    lifespan_min = 5,
    lifespan_max = 20,
  } = params;

  // Map sortBy to actual column names
  const columnMap: Record<string, string> = {
    name: 'canonical_name',
    size: 'size_category',
    exercise: 'rating_exercise_needs',
    shedding: 'rating_shedding_level',
    grooming: 'rating_grooming_needs',
    trainability: 'rating_trainability',
    life_expectancy_min: 'lifespan_min_years',
    life_expectancy_max: 'lifespan_max_years',
  };
  const actualSortBy = columnMap[sortBy] || sortBy;

  let query = supabase
    .from('breeds')
    .select(LIST_COLUMNS, { count: 'exact' });

  // Apply filters
  if (search) {
    query = query.or(`canonical_name.ilike.%${search}%,slug.ilike.%${search}%`);
  }

  if (size && size !== 'all') {
    query = query.ilike('size_category', `%${size}%`);
  }

  if (coat_length && coat_length !== 'all') {
    query = query.ilike('coat_length', `%${coat_length}%`);
  }

  if (exercise_min !== 1 || exercise_max !== 5) {
    query = query.gte('rating_exercise_needs', exercise_min).lte('rating_exercise_needs', exercise_max);
  }

  if (shedding_min !== 1 || shedding_max !== 5) {
    query = query.gte('rating_shedding_level', shedding_min).lte('rating_shedding_level', shedding_max);
  }

  if (grooming_min !== 1 || grooming_max !== 5) {
    query = query.gte('rating_grooming_needs', grooming_min).lte('rating_grooming_needs', grooming_max);
  }

  if (trainability_min !== 1 || trainability_max !== 5) {
    query = query.gte('rating_trainability', trainability_min).lte('rating_trainability', trainability_max);
  }

  if (lifespan_min !== 5 || lifespan_max !== 20) {
    query = query.gte('lifespan_min_years', lifespan_min).lte('lifespan_max_years', lifespan_max);
  }

  // Apply sorting
  query = query.order(actualSortBy, { ascending: sortOrder === 'asc' });

  // Apply pagination
  const offset = (page - 1) * pageSize;
  query = query.range(offset, offset + pageSize - 1);

  const { data, error, count } = await query;

  if (error) {
    throw new Error(`Failed to fetch breeds: ${error.message}`);
  }

  // Transform to expected format
  const breeds = (data || []).map(transformToBreedListItem);

  return {
    breeds,
    totalCount: count || 0,
    currentPage: page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

/**
 * Get a single breed by slug with all details
 */
export async function getBreedBySlug(slug: string) {
  const { data: breed, error } = await supabase
    .from('breeds')
    .select('*')
    .eq('slug', slug)
    .single();

  if (error || !breed) {
    return null;
  }

  // Transform core breed data to expected format for BreedDetail component
  const transformedBreed = {
    ...breed,
    // Map column names to expected names
    name: breed.canonical_name,
    size: breed.size_category,
    exercise: breed.rating_exercise_needs,
    shedding: breed.rating_shedding_level,
    grooming: breed.rating_grooming_needs,
    trainability: breed.rating_trainability,
    life_expectancy_min: breed.lifespan_min_years,
    life_expectancy_max: breed.lifespan_max_years,
    
    // Physical measurements
    weight_male_min: breed.weight_male_min_lbs,
    weight_male_max: breed.weight_male_max_lbs,
    weight_female_min: breed.weight_female_min_lbs,
    weight_female_max: breed.weight_female_max_lbs,
    height_male_min: breed.height_male_min_inches,
    height_male_max: breed.height_male_max_inches,
    height_female_min: breed.height_female_min_inches,
    height_female_max: breed.height_female_max_inches,
    
    // Additional ratings
    activity_minutes_per_day: breed.exercise_minutes_per_day,
    walk_mileage_per_week: breed.exercise_miles_per_week,
    brushing_frequency: breed.brushing_frequency,
    coat_texture: breed.coat_texture,
    coat_density: null, // Not in schema
    purpose: breed.original_purpose,
    origin_regions: breed.country_of_origin,
    
    // Images are already an array from JSONB, just pass through
    // BreedDetail will handle both string and array formats
    images: breed.images || null,
    
    // Transform arrays to expected format
    coat_colors: (breed.coat_colors || []).map((color: string) => ({ color })),
    eye_colors: [], // Not in current schema
    nose_colors: [], // Not in current schema
    grooming_tools: [], // Not in current schema
    
    // Health data from arrays
    health_risks: (breed.common_health_issues || []).map((condition: string) => ({
      condition,
      sources: [],
    })),
    health_tests: (breed.recommended_tests || []).map((test: string) => ({
      test_name: test,
      sources: [],
    })),
    
    // Content sections from text fields
    content: [
      breed.description_full && { content_type: 'description', content: breed.description_full, source_name: 'merged' },
      breed.text_history && { content_type: 'history', content: breed.text_history, source_name: 'merged' },
      breed.text_temperament && { content_type: 'temperament', content: breed.text_temperament, source_name: 'merged' },
      breed.text_appearance && { content_type: 'appearance', content: breed.text_appearance, source_name: 'merged' },
      breed.text_health && { content_type: 'health', content: breed.text_health, source_name: 'merged' },
      breed.text_grooming && { content_type: 'grooming', content: breed.text_grooming, source_name: 'merged' },
      breed.text_exercise && { content_type: 'exercise', content: breed.text_exercise, source_name: 'merged' },
      breed.text_training && { content_type: 'training', content: breed.text_training, source_name: 'merged' },
      breed.text_nutrition && { content_type: 'nutrition', content: breed.text_nutrition, source_name: 'merged' },
      breed.text_children_pets && { content_type: 'children_and_pets', content: breed.text_children_pets, source_name: 'merged' },
      breed.text_living_needs && { content_type: 'living_needs', content: breed.text_living_needs, source_name: 'merged' },
    ].filter(Boolean),
    
    // Standards from physical_standard JSONB
    standards: breed.physical_standard ? Object.entries(breed.physical_standard).map(([key, value]) => ({
      section_name: key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      section_content: String(value),
    })) : [],
    
    // Food info
    food_info: breed.cups_per_day ? [{
      cups_per_day: breed.cups_per_day,
      daily_cost_min: breed.daily_food_cost_min,
      daily_cost_max: breed.daily_food_cost_max,
      monthly_cost_min: breed.monthly_food_cost_min,
      monthly_cost_max: breed.monthly_food_cost_max,
    }] : [],
    
    // Growth data - not in current schema
    growth_data: [],
    
    // Similar breeds - not fetched from related tables in new schema
    similar_maintenance: [],
    similar_size: [],
    
    // Source info from JSONB
    source_info: breed.sources ? (Array.isArray(breed.sources) ? breed.sources : []).map((s: { table?: string; source?: string; url?: string }) => ({
      source_name: s.table || s.source || 'unknown',
      source_url: s.url || null,
    })) : [],
  };

  return transformedBreed;
}

/**
 * Get similar breeds based on size and exercise level
 */
export async function getSimilarBreeds(breedSlug: string, limit: number = 5) {
  // First get the target breed
  const { data: targetBreed } = await supabase
    .from('breeds')
    .select('id, size_category, rating_exercise_needs')
    .eq('slug', breedSlug)
    .single();

  if (!targetBreed) {
    return [];
  }

  // Find similar breeds
  let query = supabase
    .from('breeds')
    .select(LIST_COLUMNS)
    .neq('slug', breedSlug)
    .limit(limit * 3); // Get more to filter

  if (targetBreed.size_category) {
    query = query.eq('size_category', targetBreed.size_category);
  }

  const { data: breeds } = await query;

  if (!breeds) {
    return [];
  }

  // Sort by exercise similarity and return top matches
  const sorted = breeds
    .map(breed => ({
      ...transformToBreedListItem(breed),
      exerciseDiff: Math.abs((breed.rating_exercise_needs || 0) - (targetBreed.rating_exercise_needs || 0)),
    }))
    .sort((a, b) => a.exerciseDiff - b.exerciseDiff)
    .slice(0, limit);

  return sorted;
}

/**
 * Search breeds by name or content
 */
export async function searchBreeds(searchTerm: string, limit: number = 10) {
  const { data, error } = await supabase
    .from('breeds')
    .select('id, canonical_name, slug, size_category, images')
    .or(`canonical_name.ilike.%${searchTerm}%,slug.ilike.%${searchTerm}%`)
    .order('canonical_name', { ascending: true })
    .limit(limit);

  if (error) {
    throw new Error(`Search failed: ${error.message}`);
  }

  return (data || []).map(row => ({
    id: row.id,
    name: row.canonical_name,
    slug: row.slug,
    size: row.size_category,
    images: row.images ? JSON.stringify(row.images) : null,
  }));
}

/**
 * Get random breed recommendations
 */
export async function getRandomBreeds(count: number = 5) {
  const { data, error } = await supabase
    .from('breeds')
    .select(LIST_COLUMNS)
    .limit(count * 5);

  if (error || !data) {
    return [];
  }

  // Shuffle and return count items
  const shuffled = data.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count).map(transformToBreedListItem);
}

/**
 * Get database statistics
 */
export async function getDatabaseStats() {
  const [
    { count: totalBreeds },
  ] = await Promise.all([
    supabase.from('breeds').select('*', { count: 'exact', head: true }),
  ]);

  return {
    total_breeds: totalBreeds || 0,
  };
}

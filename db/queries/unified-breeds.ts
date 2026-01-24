/**
 * Unified Breed queries for Supabase
 * 
 * This module queries the new unified `breeds` table that consolidates
 * data from all source tables (akc, chewy, dogell, dogtime, gooddog, kennelclubuk, wagwalking).
 */

import { supabase } from '../client';
import type { Breed } from '@/data/schema';

export interface UnifiedBreedFilters {
  search?: string;
  size_category?: string;
  coat_length?: string;
  breed_type?: 'purebred' | 'mixed' | 'designer';
  hypoallergenic?: boolean;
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
  good_with_children_min?: number;
  good_with_dogs_min?: number;
  apartment_suitable_min?: number;
}

export interface UnifiedBreedListParams extends UnifiedBreedFilters {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// Fields to select for list view (lighter payload)
const LIST_SELECT = `
  id,
  slug,
  canonical_name,
  alternate_names,
  breed_group,
  breed_type,
  is_mix_breed,
  size_category,
  coat_length,
  hypoallergenic,
  rating_exercise_needs,
  rating_shedding_level,
  rating_grooming_needs,
  rating_trainability,
  rating_good_with_children,
  rating_good_with_other_dogs,
  rating_apartment_suitability,
  rating_energy_level,
  lifespan_min_years,
  lifespan_max_years,
  description_short,
  personality_traits,
  images
`;

/**
 * Get paginated and filtered list of unified breeds
 */
export async function getUnifiedBreeds(params: UnifiedBreedListParams = {}) {
  const {
    page = 1,
    pageSize = 20,
    sortBy = 'canonical_name',
    sortOrder = 'asc',
    search,
    size_category,
    coat_length,
    breed_type,
    hypoallergenic,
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
    good_with_children_min,
    good_with_dogs_min,
    apartment_suitable_min,
  } = params;

  let query = supabase
    .from('breeds')
    .select(LIST_SELECT, { count: 'exact' });

  // Text search
  if (search) {
    query = query.or(`canonical_name.ilike.%${search}%,slug.ilike.%${search}%`);
  }

  // Category filters
  if (size_category && size_category !== 'all') {
    query = query.eq('size_category', size_category);
  }

  if (coat_length && coat_length !== 'all') {
    query = query.eq('coat_length', coat_length);
  }

  if (breed_type) {
    query = query.eq('breed_type', breed_type);
  }

  if (hypoallergenic !== undefined) {
    query = query.eq('hypoallergenic', hypoallergenic);
  }

  // Rating range filters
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

  // Minimum rating filters
  if (good_with_children_min) {
    query = query.gte('rating_good_with_children', good_with_children_min);
  }

  if (good_with_dogs_min) {
    query = query.gte('rating_good_with_other_dogs', good_with_dogs_min);
  }

  if (apartment_suitable_min) {
    query = query.gte('rating_apartment_suitability', apartment_suitable_min);
  }

  // Apply sorting
  query = query.order(sortBy, { ascending: sortOrder === 'asc' });

  // Apply pagination
  const offset = (page - 1) * pageSize;
  query = query.range(offset, offset + pageSize - 1);

  const { data, error, count } = await query;

  if (error) {
    throw new Error(`Failed to fetch breeds: ${error.message}`);
  }

  return {
    breeds: data || [],
    totalCount: count || 0,
    currentPage: page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

/**
 * Get a single unified breed by slug with all details
 */
export async function getUnifiedBreedBySlug(slug: string): Promise<Breed | null> {
  const { data: breed, error } = await supabase
    .from('breeds')
    .select('*')
    .eq('slug', slug)
    .single();

  if (error || !breed) {
    return null;
  }

  return breed as Breed;
}

/**
 * Get similar breeds based on size, exercise, and other factors
 */
export async function getSimilarUnifiedBreeds(breedSlug: string, limit: number = 5) {
  // First get the target breed
  const { data: targetBreed } = await supabase
    .from('breeds')
    .select('id, size_category, rating_exercise_needs, rating_energy_level, breed_group')
    .eq('slug', breedSlug)
    .single();

  if (!targetBreed) {
    return [];
  }

  // Find similar breeds by size and breed group
  let query = supabase
    .from('breeds')
    .select(LIST_SELECT)
    .neq('slug', breedSlug)
    .limit(limit * 3);

  if (targetBreed.size_category) {
    query = query.eq('size_category', targetBreed.size_category);
  }

  const { data: breeds } = await query;

  if (!breeds) {
    return [];
  }

  // Score similarity and return top matches
  const scored = breeds
    .map(breed => {
      let score = 0;
      
      // Exercise similarity (max 30 points)
      if (breed.rating_exercise_needs && targetBreed.rating_exercise_needs) {
        score += 30 - Math.abs(breed.rating_exercise_needs - targetBreed.rating_exercise_needs) * 10;
      }
      
      // Energy similarity (max 20 points)
      if (breed.rating_energy_level && targetBreed.rating_energy_level) {
        score += 20 - Math.abs(breed.rating_energy_level - targetBreed.rating_energy_level) * 5;
      }
      
      // Same breed group (20 points)
      if (breed.breed_group === targetBreed.breed_group) {
        score += 20;
      }
      
      return { ...breed, similarityScore: score };
    })
    .sort((a, b) => b.similarityScore - a.similarityScore)
    .slice(0, limit);

  return scored;
}

/**
 * Search breeds with autocomplete
 */
export async function searchUnifiedBreeds(searchTerm: string, limit: number = 10) {
  const { data, error } = await supabase
    .from('breeds')
    .select('id, slug, canonical_name, size_category, breed_type, country_of_origin, images')
    .or(`canonical_name.ilike.%${searchTerm}%,slug.ilike.%${searchTerm}%`)
    .order('canonical_name', { ascending: true })
    .limit(limit);

  if (error) {
    throw new Error(`Search failed: ${error.message}`);
  }

  return data || [];
}

/**
 * Get breeds by hypoallergenic status
 */
export async function getHypoallergenicBreeds(limit: number = 50) {
  const { data, error } = await supabase
    .from('breeds')
    .select(LIST_SELECT)
    .eq('hypoallergenic', true)
    .order('canonical_name', { ascending: true })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to fetch hypoallergenic breeds: ${error.message}`);
  }

  return data || [];
}

/**
 * Get breeds by capability
 */
export async function getBreedsByCapability(
  capability: 'service_dog' | 'therapy_dog' | 'guard_dog' | 'herding' | 'hunting',
  limit: number = 50
) {
  const columnName = `capability_${capability}`;
  
  const { data, error } = await supabase
    .from('breeds')
    .select(LIST_SELECT)
    .eq(columnName, true)
    .order('canonical_name', { ascending: true })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to fetch ${capability} breeds: ${error.message}`);
  }

  return data || [];
}

/**
 * Get breed statistics
 */
export async function getUnifiedBreedStats() {
  const [
    { count: totalBreeds },
    { count: purebreds },
    { count: mixedBreeds },
    { count: hypoallergenicBreeds },
  ] = await Promise.all([
    supabase.from('breeds').select('*', { count: 'exact', head: true }),
    supabase.from('breeds').select('*', { count: 'exact', head: true }).eq('breed_type', 'purebred'),
    supabase.from('breeds').select('*', { count: 'exact', head: true }).eq('is_mix_breed', true),
    supabase.from('breeds').select('*', { count: 'exact', head: true }).eq('hypoallergenic', true),
  ]);

  return {
    total_breeds: totalBreeds || 0,
    purebreds: purebreds || 0,
    mixed_breeds: mixedBreeds || 0,
    hypoallergenic: hypoallergenicBreeds || 0,
  };
}

/**
 * Get random breed recommendations
 */
export async function getRandomUnifiedBreeds(count: number = 5) {
  const { data, error } = await supabase
    .from('breeds')
    .select(LIST_SELECT)
    .limit(count * 5);

  if (error || !data) {
    return [];
  }

  // Shuffle and return count items
  const shuffled = data.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

/**
 * Parent breed info for mix breed display
 */
export interface ParentBreedInfo {
  slug: string;
  canonical_name: string;
  images: unknown;
}

/**
 * Get breeds by their canonical names (for parent breed lookup)
 */
export async function getBreedsByNames(names: string[]): Promise<ParentBreedInfo[]> {
  if (!names || names.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from('breeds')
    .select('slug, canonical_name, images')
    .in('canonical_name', names);

  if (error) {
    console.error('Failed to fetch breeds by names:', error.message);
    return [];
  }

  return (data || []) as ParentBreedInfo[];
}

/**
 * Get breeds filtered by multiple criteria for "breed finder" feature
 */
export async function findMatchingBreeds(criteria: {
  size?: string[];
  exerciseLevel?: number;
  groomingLevel?: number;
  goodWithKids?: boolean;
  goodWithDogs?: boolean;
  apartmentFriendly?: boolean;
  hypoallergenic?: boolean;
  experienceLevel?: 'novice' | 'experienced';
}) {
  let query = supabase
    .from('breeds')
    .select(LIST_SELECT);

  if (criteria.size && criteria.size.length > 0) {
    query = query.in('size_category', criteria.size);
  }

  if (criteria.exerciseLevel) {
    query = query.lte('rating_exercise_needs', criteria.exerciseLevel);
  }

  if (criteria.groomingLevel) {
    query = query.lte('rating_grooming_needs', criteria.groomingLevel);
  }

  if (criteria.goodWithKids) {
    query = query.gte('rating_good_with_children', 4);
  }

  if (criteria.goodWithDogs) {
    query = query.gte('rating_good_with_other_dogs', 4);
  }

  if (criteria.apartmentFriendly) {
    query = query.gte('rating_apartment_suitability', 4);
  }

  if (criteria.hypoallergenic) {
    query = query.eq('hypoallergenic', true);
  }

  if (criteria.experienceLevel === 'novice') {
    query = query.gte('rating_good_for_novice_owners', 4);
  }

  const { data, error } = await query
    .order('canonical_name', { ascending: true })
    .limit(50);

  if (error) {
    throw new Error(`Failed to find matching breeds: ${error.message}`);
  }

  return data || [];
}

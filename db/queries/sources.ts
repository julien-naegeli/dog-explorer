/**
 * Source scraper queries for Supabase
 */

import { supabase } from '../client';

/**
 * Get AKC breed data
 */
export async function getAkcBreeds(limit?: number) {
  let query = supabase
    .from('akc_breeds')
    .select('*')
    .order('original_name', { ascending: true });

  if (limit) {
    query = query.limit(limit);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to fetch AKC breeds: ${error.message}`);
  }

  return data || [];
}

/**
 * Get GoodDog breed data
 */
export async function getGooddogBreeds(limit?: number) {
  let query = supabase
    .from('gooddog_breeds')
    .select('*')
    .order('original_name', { ascending: true });

  if (limit) {
    query = query.limit(limit);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to fetch GoodDog breeds: ${error.message}`);
  }

  return data || [];
}

/**
 * Get WagWalking breed data
 */
export async function getWagwalkingBreeds(limit?: number) {
  let query = supabase
    .from('wagwalking_breeds')
    .select('*')
    .order('original_name', { ascending: true });

  if (limit) {
    query = query.limit(limit);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to fetch WagWalking breeds: ${error.message}`);
  }

  return data || [];
}

/**
 * Get Kennel Club UK breed data
 */
export async function getKennelclubukBreeds(limit?: number) {
  let query = supabase
    .from('kennelclubuk_breeds')
    .select('*')
    .order('original_name', { ascending: true });

  if (limit) {
    query = query.limit(limit);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to fetch Kennel Club UK breeds: ${error.message}`);
  }

  return data || [];
}

/**
 * Get Chewy breed data
 */
export async function getChewyBreeds(limit?: number) {
  let query = supabase
    .from('chewy_breeds')
    .select('*')
    .order('original_name', { ascending: true });

  if (limit) {
    query = query.limit(limit);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to fetch Chewy breeds: ${error.message}`);
  }

  return data || [];
}

/**
 * Get Dogell breed data
 */
export async function getDogellBreeds(limit?: number) {
  let query = supabase
    .from('dogell_breeds')
    .select('*')
    .order('original_name', { ascending: true });

  if (limit) {
    query = query.limit(limit);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to fetch Dogell breeds: ${error.message}`);
  }

  return data || [];
}

/**
 * Get DogTime breed data
 */
export async function getDogtimeBreeds(limit?: number) {
  let query = supabase
    .from('dogtime_breeds')
    .select('*')
    .order('original_name', { ascending: true });

  if (limit) {
    query = query.limit(limit);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to fetch DogTime breeds: ${error.message}`);
  }

  return data || [];
}

/**
 * Get source attribution for a breed
 */
export async function getBreedSources(breedId: number) {
  const { data, error } = await supabase
    .from('breed_sources')
    .select('*')
    .eq('breed_id', breedId)
    .order('source_name', { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch breed sources: ${error.message}`);
  }

  return data || [];
}

/**
 * Add source data for AKC
 */
export async function addAkcBreed(breedData: Record<string, unknown>) {
  const { data, error } = await supabase
    .from('akc_breeds')
    .insert(breedData)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to add AKC breed: ${error.message}`);
  }

  return data;
}

/**
 * Add source data for GoodDog
 */
export async function addGooddogBreed(breedData: Record<string, unknown>) {
  const { data, error } = await supabase
    .from('gooddog_breeds')
    .insert(breedData)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to add GoodDog breed: ${error.message}`);
  }

  return data;
}

/**
 * Add source data for WagWalking
 */
export async function addWagwalkingBreed(breedData: Record<string, unknown>) {
  const { data, error } = await supabase
    .from('wagwalking_breeds')
    .insert(breedData)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to add WagWalking breed: ${error.message}`);
  }

  return data;
}

/**
 * Generic function to get data from any source table
 */
export async function getSourceBreeds(sourceName: string, limit?: number) {
  const tableMap: Record<string, string> = {
    akc: 'akc_breeds',
    gooddog: 'gooddog_breeds',
    wagwalking: 'wagwalking_breeds',
    kennelclub_uk: 'kennelclubuk_breeds',
    chewy: 'chewy_breeds',
    dogell: 'dogell_breeds',
    dogtime: 'dogtime_breeds',
  };

  const tableName = tableMap[sourceName];
  if (!tableName) {
    throw new Error(`Unknown source: ${sourceName}`);
  }

  let query = supabase
    .from(tableName)
    .select('*')
    .order('original_name', { ascending: true });

  if (limit) {
    query = query.limit(limit);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to fetch ${sourceName} breeds: ${error.message}`);
  }

  return data || [];
}

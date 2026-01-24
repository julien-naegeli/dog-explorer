/**
 * Backfill script to populate popularity_rank and popularity_level columns
 * 
 * Sources:
 * - dogell_breeds.popularity_rank (text, exact rankings 1-2020)
 * - gooddog_breeds.popularity_level (integer, 1-5 scale)
 * 
 * Logic:
 * - popularity_rank: Directly from dogell (cast to integer)
 * - popularity_level: Convert dogell rank to 1-5 buckets, average with gooddog if both exist
 * 
 * Buckets for dogell rank → level:
 *   Ranks 1-25: level 5
 *   Ranks 26-50: level 4
 *   Ranks 51-150: level 3
 *   Ranks 151-300: level 2
 *   Ranks 301+: level 1
 * 
 * Usage: npx ts-node --compiler-options '{"module":"commonjs"}' scripts/backfill-popularity.ts
 */

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

// Load environment variables from .env.local
config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Supabase environment variables not set. Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Convert dogell popularity_rank to a 1-5 level using defined buckets
 */
function rankToLevel(rank: number): number {
  if (rank <= 25) return 5;
  if (rank <= 50) return 4;
  if (rank <= 150) return 3;
  if (rank <= 300) return 2;
  return 1;
}

interface PopularityData {
  slug: string;
  dogellRank: number | null;
  gooddogLevel: number | null;
}

async function fetchAllPaginated<T>(
  table: string,
  select: string,
  filter?: { column: string; value: string }
): Promise<T[]> {
  const PAGE_SIZE = 1000;
  let allData: T[] = [];
  let from = 0;
  
  while (true) {
    let query = supabase.from(table).select(select).range(from, from + PAGE_SIZE - 1);
    
    if (filter) {
      query = query.eq(filter.column, filter.value);
    }
    
    const { data, error } = await query;
    
    if (error) {
      console.error(`❌ Failed to fetch from ${table}:`, error.message);
      break;
    }
    
    if (!data || data.length === 0) break;
    
    allData = allData.concat(data as T[]);
    
    if (data.length < PAGE_SIZE) break;
    from += PAGE_SIZE;
  }
  
  return allData;
}

async function fetchDogellPopularity(): Promise<Map<string, number>> {
  console.log('📥 Fetching dogell popularity data via breed_name_mappings...');
  
  // Step 1: Get all mappings for dogell_breeds (with pagination)
  const mappings = await fetchAllPaginated<{ canonical_id: string; source_id: number }>(
    'breed_name_mappings',
    'canonical_id, source_id',
    { column: 'source_table', value: 'dogell_breeds' }
  );
  
  if (mappings.length === 0) {
    console.log('  No dogell mappings found');
    return new Map();
  }
  
  console.log(`  Found ${mappings.length} dogell mappings`);
  
  // Step 2: Get all dogell_breeds with popularity_rank (with pagination)
  const dogellBreeds = await fetchAllPaginated<{ id: number; popularity_rank: string }>(
    'dogell_breeds',
    'id, popularity_rank'
  );
  
  // Create a lookup map: dogell id → popularity_rank
  const dogellLookup = new Map<number, number>();
  for (const breed of dogellBreeds) {
    if (breed.popularity_rank) {
      const rank = parseInt(breed.popularity_rank, 10);
      if (!isNaN(rank)) {
        dogellLookup.set(breed.id, rank);
      }
    }
  }
  
  console.log(`  Found ${dogellLookup.size} dogell breeds with popularity data`);
  
  // Step 3: Build result map: canonical_id → best popularity_rank
  const result = new Map<string, number>();
  
  for (const mapping of mappings) {
    const rank = dogellLookup.get(mapping.source_id);
    if (rank !== undefined) {
      // If multiple dogell entries map to the same breed, use the lowest (best) rank
      const existing = result.get(mapping.canonical_id);
      if (!existing || rank < existing) {
        result.set(mapping.canonical_id, rank);
      }
    }
  }
  
  console.log(`  Matched ${result.size} breeds with dogell popularity data`);
  return result;
}

async function fetchGooddogPopularity(): Promise<Map<string, number>> {
  console.log('📥 Fetching gooddog popularity data via breed_name_mappings...');
  
  // Step 1: Get all mappings for gooddog_breeds (with pagination)
  const mappings = await fetchAllPaginated<{ canonical_id: string; source_id: number }>(
    'breed_name_mappings',
    'canonical_id, source_id',
    { column: 'source_table', value: 'gooddog_breeds' }
  );
  
  if (mappings.length === 0) {
    console.log('  No gooddog mappings found');
    return new Map();
  }
  
  console.log(`  Found ${mappings.length} gooddog mappings`);
  
  // Step 2: Get all gooddog_breeds with popularity_level (with pagination)
  const gooddogBreeds = await fetchAllPaginated<{ id: number; popularity_level: number | null }>(
    'gooddog_breeds',
    'id, popularity_level'
  );
  
  // Create a lookup map: gooddog id → popularity_level
  const gooddogLookup = new Map<number, number>();
  for (const breed of gooddogBreeds) {
    if (breed.popularity_level !== null) {
      gooddogLookup.set(breed.id, breed.popularity_level);
    }
  }
  
  console.log(`  Found ${gooddogLookup.size} gooddog breeds with popularity data`);
  
  // Step 3: Build result map: canonical_id → popularity_level
  const result = new Map<string, number>();
  
  for (const mapping of mappings) {
    const level = gooddogLookup.get(mapping.source_id);
    if (level !== undefined) {
      result.set(mapping.canonical_id, level);
    }
  }
  
  console.log(`  Matched ${result.size} breeds with gooddog popularity data`);
  return result;
}

async function fetchAllBreedSlugs(): Promise<string[]> {
  console.log('📥 Fetching all breed slugs...');
  
  const breeds = await fetchAllPaginated<{ slug: string }>(
    'breeds',
    'slug'
  );
  
  const slugs = breeds.map(b => b.slug);
  console.log(`  Found ${slugs.length} breeds in unified table`);
  return slugs;
}

async function updateBreedPopularity(
  slug: string,
  popularityRank: number | null,
  popularityLevel: number | null
): Promise<boolean> {
  const { error } = await supabase
    .from('breeds')
    .update({
      popularity_rank: popularityRank,
      popularity_level: popularityLevel,
    })
    .eq('slug', slug);
  
  if (error) {
    console.error(`  ❌ ${slug}: ${error.message}`);
    return false;
  }
  
  return true;
}

async function main() {
  console.log('🔄 Starting popularity backfill...\n');
  
  // Fetch all source data
  const [dogellData, gooddogData, allSlugs] = await Promise.all([
    fetchDogellPopularity(),
    fetchGooddogPopularity(),
    fetchAllBreedSlugs(),
  ]);
  
  if (allSlugs.length === 0) {
    console.error('❌ No breeds found in unified table');
    process.exit(1);
  }
  
  console.log('\n📊 Processing breeds...\n');
  
  let updated = 0;
  let skipped = 0;
  let failed = 0;
  
  for (const slug of allSlugs) {
    const dogellRank = dogellData.get(slug) ?? null;
    const gooddogLevel = gooddogData.get(slug) ?? null;
    
    // Compute popularity_rank (strictly from dogell)
    const popularityRank = dogellRank;
    
    // Compute popularity_level
    let popularityLevel: number | null = null;
    
    if (dogellRank !== null && gooddogLevel !== null) {
      // Both sources available - average the two levels
      const dogellLevel = rankToLevel(dogellRank);
      popularityLevel = Math.round((dogellLevel + gooddogLevel) / 2);
    } else if (dogellRank !== null) {
      // Only dogell available
      popularityLevel = rankToLevel(dogellRank);
    } else if (gooddogLevel !== null) {
      // Only gooddog available
      popularityLevel = gooddogLevel;
    }
    
    // Skip if no data from either source
    if (popularityRank === null && popularityLevel === null) {
      skipped++;
      continue;
    }
    
    const success = await updateBreedPopularity(slug, popularityRank, popularityLevel);
    
    if (success) {
      updated++;
      if (updated % 100 === 0) {
        console.log(`  ✅ Processed ${updated} breeds...`);
      }
    } else {
      failed++;
    }
  }
  
  // Summary
  console.log('\n' + '='.repeat(50));
  console.log('📊 BACKFILL SUMMARY');
  console.log('='.repeat(50));
  console.log(`\n✅ Updated: ${updated}`);
  console.log(`⏭️ Skipped (no data): ${skipped}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`\nTotal breeds: ${allSlugs.length}`);
  console.log(`Breeds with dogell data: ${dogellData.size}`);
  console.log(`Breeds with gooddog data: ${gooddogData.size}`);
  
  if (failed > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});


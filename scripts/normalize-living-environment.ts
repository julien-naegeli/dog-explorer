/**
 * Script to normalize living_environment field into boolean columns
 * 
 * This script:
 * 1. Reads all breeds from the database
 * 2. For breeds with existing living_environment text: parses it
 * 3. For breeds without: infers from ratings
 * 4. Updates the new boolean columns
 */

import { createClient } from '@supabase/supabase-js';
import { parseLivingEnvironmentText, inferLivingEnvironment, type NormalizedLivingEnvironment, type InferenceInput } from './normalize-living-environment.test';

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

interface BreedRow {
  id: number;
  slug: string;
  canonical_name: string;
  living_environment: string | null;
  rating_apartment_suitability: number | null;
  rating_exercise_needs: number | null;
  rating_energy_level: number | null;
  rating_barking_level: number | null;
  size_category: string | null;
}

async function fetchAllBreeds(): Promise<BreedRow[]> {
  console.log('Fetching all breeds from database...');
  
  const allBreeds: BreedRow[] = [];
  let offset = 0;
  const pageSize = 1000;
  
  while (true) {
    const { data, error } = await supabase
      .from('breeds')
      .select(`
        id,
        slug,
        canonical_name,
        living_environment,
        rating_apartment_suitability,
        rating_exercise_needs,
        rating_energy_level,
        rating_barking_level,
        size_category
      `)
      .order('id')
      .range(offset, offset + pageSize - 1);
    
    if (error) {
      throw new Error(`Failed to fetch breeds: ${error.message}`);
    }
    
    if (!data || data.length === 0) {
      break;
    }
    
    allBreeds.push(...(data as BreedRow[]));
    console.log(`  Fetched ${allBreeds.length} breeds so far...`);
    
    if (data.length < pageSize) {
      break;
    }
    
    offset += pageSize;
  }
  
  console.log(`  Total: ${allBreeds.length} breeds`);
  return allBreeds;
}

function normalizeBreed(breed: BreedRow): { 
  normalized: NormalizedLivingEnvironment; 
  source: 'parsed' | 'inferred_from_ratings';
} {
  // If we have living_environment text, parse it
  if (breed.living_environment && breed.living_environment.trim() !== '') {
    try {
      const normalized = parseLivingEnvironmentText(breed.living_environment);
      return { normalized, source: 'parsed' };
    } catch (e) {
      console.warn(`  Failed to parse "${breed.living_environment}" for ${breed.slug}, falling back to inference`);
    }
  }
  
  // Otherwise, infer from ratings
  const input: InferenceInput = {
    rating_apartment_suitability: breed.rating_apartment_suitability,
    rating_exercise_needs: breed.rating_exercise_needs,
    rating_energy_level: breed.rating_energy_level,
    rating_barking_level: breed.rating_barking_level,
    size_category: breed.size_category as InferenceInput['size_category'],
  };
  
  const normalized = inferLivingEnvironment(input);
  return { normalized, source: 'inferred_from_ratings' };
}

async function updateBreed(
  breedId: number, 
  normalized: NormalizedLivingEnvironment, 
  source: 'parsed' | 'inferred_from_ratings'
): Promise<void> {
  const { error } = await supabase
    .from('breeds')
    .update({
      living_suitable_urban: normalized.suitable_urban,
      living_suitable_suburban: normalized.suitable_suburban,
      living_suitable_rural: normalized.suitable_rural,
      living_ideal_urban: normalized.ideal_urban,
      living_ideal_suburban: normalized.ideal_suburban,
      living_ideal_rural: normalized.ideal_rural,
      living_environment_source: source,
    })
    .eq('id', breedId);
  
  if (error) {
    throw new Error(`Failed to update breed ${breedId}: ${error.message}`);
  }
}

async function main() {
  console.log('='.repeat(60));
  console.log('Living Environment Normalization Script');
  console.log('='.repeat(60));
  console.log();
  
  // Fetch all breeds
  const breeds = await fetchAllBreeds();
  
  // Track statistics
  let parsedCount = 0;
  let inferredCount = 0;
  let errorCount = 0;
  
  console.log('\nProcessing breeds...');
  
  // Process in batches of 50
  const batchSize = 50;
  for (let i = 0; i < breeds.length; i += batchSize) {
    const batch = breeds.slice(i, i + batchSize);
    
    await Promise.all(batch.map(async (breed) => {
      try {
        const { normalized, source } = normalizeBreed(breed);
        await updateBreed(breed.id, normalized, source);
        
        if (source === 'parsed') {
          parsedCount++;
        } else {
          inferredCount++;
        }
      } catch (e) {
        console.error(`  Error processing ${breed.slug}: ${e}`);
        errorCount++;
      }
    }));
    
    // Progress update
    const processed = Math.min(i + batchSize, breeds.length);
    process.stdout.write(`\r  Processed ${processed}/${breeds.length} breeds...`);
  }
  
  console.log('\n');
  console.log('='.repeat(60));
  console.log('Summary');
  console.log('='.repeat(60));
  console.log(`  Total breeds: ${breeds.length}`);
  console.log(`  Parsed from text: ${parsedCount}`);
  console.log(`  Inferred from ratings: ${inferredCount}`);
  console.log(`  Errors: ${errorCount}`);
  console.log();
  
  if (errorCount > 0) {
    process.exit(1);
  }
}

main().catch((e) => {
  console.error('Fatal error:', e);
  process.exit(1);
});

/**
 * Export all exercise-related source data for each breed
 * Creates a JSON file with all data needed for exercise decisions
 */

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

interface SourceExerciseData {
  source: string;
  trust_level: number;
  fields: Record<string, unknown>;
}

interface BreedExerciseExport {
  slug: string;
  canonical_name: string;
  breed_group: string | null;
  size_category: string | null;
  original_purpose: string | null;
  bred_for: string[] | null;
  is_mix_breed: boolean;
  parent_breeds: string[] | null;
  
  // Current values in breeds table
  current: {
    rating_exercise_needs: number | null;
    exercise_minutes_per_day: number | null;
    exercise_miles_per_week: number | null;
    exercise_time_text: string | null;
    text_exercise: string | null;
  };
  
  // Original snapshot values
  original: {
    rating_exercise_needs: number | null;
    exercise_minutes_per_day: number | null;
    exercise_miles_per_week: number | null;
    exercise_time_text: string | null;
  };
  
  // Source data from each table
  sources: SourceExerciseData[];
  
  // Parent breed exercise data (for mixes)
  parent_exercise_data?: Array<{
    name: string;
    rating: number | null;
    minutes: number | null;
    miles: number | null;
  }>;
}

const SOURCE_TRUST: Record<string, number> = {
  'akc_breeds': 1,
  'kennelclubuk_breeds': 2,
  'gooddog_breeds': 3,
  'dogtime_breeds': 4,
  'chewy_breeds': 5,
  'dogell_breeds': 6,
  'wagwalking_breeds': 7,
};

// Fields to fetch from each source
const SOURCE_FIELDS: Record<string, string[]> = {
  'akc_breeds': ['id', 'original_name', 'energy_level', 'exercise_info', 'exercise_description'],
  'kennelclubuk_breeds': ['id', 'original_name', 'exercise', 'group'],
  'gooddog_breeds': ['id', 'original_name', 'exercise_needs', 'exercise_time', 'exercise', 'mental_exercise_needs'],
  'dogtime_breeds': ['id', 'original_name', 'exercise_needs', 'high_energy_level', 'intensity'],
  'chewy_breeds': ['id', 'original_name', 'exercise_needs', 'energy_level', 'exercise_description'],
  'dogell_breeds': ['id', 'original_name', 'activity_requirement_exercise_need_rating', 'energy_rating_rating', 'activity_requirement', 'energy_rating'],
  'wagwalking_breeds': ['id', 'original_name', 'activity_level', 'activity_minutes_per_day', 'walk_mileage_per_week', 'activity_requirements'],
};

async function fetchWithPagination<T>(
  table: string,
  select: string,
  batchSize = 1000
): Promise<T[]> {
  const allRows: T[] = [];
  let offset = 0;
  
  while (true) {
    const { data, error } = await supabase
      .from(table)
      .select(select)
      .range(offset, offset + batchSize - 1);
    
    if (error) throw new Error(`Error fetching ${table}: ${error.message}`);
    if (!data || data.length === 0) break;
    
    allRows.push(...(data as T[]));
    if (data.length < batchSize) break;
    offset += batchSize;
  }
  
  return allRows;
}

async function main() {
  console.log('Exporting exercise source data for all breeds...\n');
  
  // 1. Fetch all breeds with relevant fields
  console.log('Fetching breeds...');
  const breeds = await fetchWithPagination<{
    id: number;
    slug: string;
    canonical_name: string;
    breed_group: string | null;
    size_category: string | null;
    original_purpose: string | null;
    bred_for: string[] | null;
    is_mix_breed: boolean;
    parent_breeds: string[] | null;
    rating_exercise_needs: number | null;
    exercise_minutes_per_day: number | null;
    exercise_miles_per_week: number | null;
    exercise_time_text: string | null;
    text_exercise: string | null;
  }>('breeds', `
    id, slug, canonical_name, breed_group, size_category,
    original_purpose, bred_for, is_mix_breed, parent_breeds,
    rating_exercise_needs, exercise_minutes_per_day,
    exercise_miles_per_week, exercise_time_text, text_exercise
  `);
  console.log(`  Fetched ${breeds.length} breeds`);
  
  // 2. Fetch snapshots
  console.log('Fetching snapshots...');
  const snapshots = await fetchWithPagination<{
    breed_id: number;
    original_rating_exercise_needs: number | null;
    original_exercise_minutes_per_day: number | null;
    original_exercise_miles_per_week: number | null;
    original_exercise_time_text: string | null;
  }>('breeds_exercise_snapshot', `
    breed_id, original_rating_exercise_needs,
    original_exercise_minutes_per_day, original_exercise_miles_per_week,
    original_exercise_time_text
  `);
  const snapshotMap = new Map(snapshots.map(s => [s.breed_id, s]));
  console.log(`  Fetched ${snapshots.length} snapshots`);
  
  // 3. Fetch breed name mappings
  console.log('Fetching mappings...');
  const mappings = await fetchWithPagination<{
    canonical_id: string;
    source_table: string;
    source_id: number;
  }>('breed_name_mappings', 'canonical_id, source_table, source_id');
  
  // Group by canonical_id
  const mappingsByBreed = new Map<string, Array<{ source_table: string; source_id: number }>>();
  for (const m of mappings) {
    const existing = mappingsByBreed.get(m.canonical_id) || [];
    existing.push({ source_table: m.source_table, source_id: m.source_id });
    mappingsByBreed.set(m.canonical_id, existing);
  }
  console.log(`  Fetched ${mappings.length} mappings for ${mappingsByBreed.size} breeds`);
  
  // 4. Fetch source data from each table
  console.log('Fetching source data...');
  const sourceData = new Map<string, Map<number, Record<string, unknown>>>();
  
  for (const [table, fields] of Object.entries(SOURCE_FIELDS)) {
    console.log(`  Fetching ${table}...`);
    const data = await fetchWithPagination<Record<string, unknown>>(table, fields.join(', '));
    const tableMap = new Map<number, Record<string, unknown>>();
    for (const row of data) {
      if (typeof row.id === 'number') {
        tableMap.set(row.id, row);
      }
    }
    sourceData.set(table, tableMap);
    console.log(`    Fetched ${tableMap.size} records`);
  }
  
  // 5. Build export data
  console.log('\nBuilding export data...');
  const exports: BreedExerciseExport[] = [];
  
  // Create a map for parent breed lookup
  const breedBySlug = new Map(breeds.map(b => [b.slug, b]));
  const breedByName = new Map(breeds.map(b => [b.canonical_name.toLowerCase(), b]));
  
  for (const breed of breeds) {
    const snapshot = snapshotMap.get(breed.id);
    const breedMappings = mappingsByBreed.get(breed.slug) || [];
    
    // Collect source data
    const sources: SourceExerciseData[] = [];
    for (const mapping of breedMappings) {
      const tableData = sourceData.get(mapping.source_table);
      const row = tableData?.get(mapping.source_id);
      
      if (row) {
        // Filter to only exercise-related fields (exclude id, original_name)
        const fields: Record<string, unknown> = {};
        for (const [key, value] of Object.entries(row)) {
          if (key !== 'id' && key !== 'original_name' && value !== null && value !== undefined) {
            fields[key] = value;
          }
        }
        
        if (Object.keys(fields).length > 0) {
          sources.push({
            source: mapping.source_table,
            trust_level: SOURCE_TRUST[mapping.source_table] || 99,
            fields,
          });
        }
      }
    }
    
    // Sort by trust level
    sources.sort((a, b) => a.trust_level - b.trust_level);
    
    // Get parent breed data for mixes
    let parentExerciseData: BreedExerciseExport['parent_exercise_data'];
    if (breed.is_mix_breed && breed.parent_breeds && breed.parent_breeds.length > 0) {
      parentExerciseData = [];
      for (const parentName of breed.parent_breeds) {
        const parentSlug = parentName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
        const parent = breedBySlug.get(parentSlug) || breedByName.get(parentName.toLowerCase());
        if (parent) {
          parentExerciseData.push({
            name: parent.canonical_name,
            rating: parent.rating_exercise_needs,
            minutes: parent.exercise_minutes_per_day,
            miles: parent.exercise_miles_per_week,
          });
        }
      }
    }
    
    exports.push({
      slug: breed.slug,
      canonical_name: breed.canonical_name,
      breed_group: breed.breed_group,
      size_category: breed.size_category,
      original_purpose: breed.original_purpose,
      bred_for: breed.bred_for,
      is_mix_breed: breed.is_mix_breed,
      parent_breeds: breed.parent_breeds,
      current: {
        rating_exercise_needs: breed.rating_exercise_needs,
        exercise_minutes_per_day: breed.exercise_minutes_per_day,
        exercise_miles_per_week: breed.exercise_miles_per_week,
        exercise_time_text: breed.exercise_time_text,
        text_exercise: breed.text_exercise,
      },
      original: {
        rating_exercise_needs: snapshot?.original_rating_exercise_needs ?? null,
        exercise_minutes_per_day: snapshot?.original_exercise_minutes_per_day ?? null,
        exercise_miles_per_week: snapshot?.original_exercise_miles_per_week ?? null,
        exercise_time_text: snapshot?.original_exercise_time_text ?? null,
      },
      sources,
      parent_exercise_data: parentExerciseData,
    });
  }
  
  // Sort by name
  exports.sort((a, b) => a.canonical_name.localeCompare(b.canonical_name));
  
  // 6. Write JSON file
  const outputDir = path.join(process.cwd(), 'data');
  const jsonPath = path.join(outputDir, 'exercise-source-data.json');
  
  const output = {
    generated_at: new Date().toISOString(),
    total_breeds: exports.length,
    source_trust_levels: SOURCE_TRUST,
    source_fields: SOURCE_FIELDS,
    breeds: exports,
  };
  
  fs.writeFileSync(jsonPath, JSON.stringify(output, null, 2));
  console.log(`\n✅ Exported ${exports.length} breeds to ${jsonPath}`);
  
  // 7. Also create a simplified CSV for quick viewing
  const csvPath = path.join(outputDir, 'exercise-source-data.csv');
  const csvHeader = [
    'Breed Name',
    'Slug',
    'Group',
    'Size',
    'Is Mix',
    'Current Rating',
    'Current Minutes',
    'Current Miles',
    'Original Rating',
    'Original Minutes',
    'Original Miles',
    'AKC Energy Level',
    'KC UK Exercise',
    'GoodDog Needs',
    'GoodDog Time',
    'DogTime Needs',
    'Chewy Needs',
    'Dogell Rating',
    'WagWalking Minutes',
    'WagWalking Miles',
    'Source Count',
  ].join(',');
  
  const csvRows = exports.map(e => {
    const akc = e.sources.find(s => s.source === 'akc_breeds');
    const kc = e.sources.find(s => s.source === 'kennelclubuk_breeds');
    const gooddog = e.sources.find(s => s.source === 'gooddog_breeds');
    const dogtime = e.sources.find(s => s.source === 'dogtime_breeds');
    const chewy = e.sources.find(s => s.source === 'chewy_breeds');
    const dogell = e.sources.find(s => s.source === 'dogell_breeds');
    const wag = e.sources.find(s => s.source === 'wagwalking_breeds');
    
    return [
      `"${e.canonical_name.replace(/"/g, '""')}"`,
      e.slug,
      e.breed_group || '',
      e.size_category || '',
      e.is_mix_breed ? 'Yes' : 'No',
      e.current.rating_exercise_needs ?? '',
      e.current.exercise_minutes_per_day ?? '',
      e.current.exercise_miles_per_week ?? '',
      e.original.rating_exercise_needs ?? '',
      e.original.exercise_minutes_per_day ?? '',
      e.original.exercise_miles_per_week ?? '',
      akc?.fields.energy_level ?? '',
      `"${String(kc?.fields.exercise || '').replace(/"/g, '""')}"`,
      gooddog?.fields.exercise_needs ?? '',
      `"${String(gooddog?.fields.exercise_time || '').replace(/"/g, '""')}"`,
      dogtime?.fields.exercise_needs ?? '',
      chewy?.fields.exercise_needs ?? '',
      dogell?.fields.activity_requirement_exercise_need_rating ?? '',
      `"${String(wag?.fields.activity_minutes_per_day || '').replace(/"/g, '""')}"`,
      `"${String(wag?.fields.walk_mileage_per_week || '').replace(/"/g, '""')}"`,
      e.sources.length,
    ].join(',');
  });
  
  fs.writeFileSync(csvPath, [csvHeader, ...csvRows].join('\n'));
  console.log(`✅ Exported CSV summary to ${csvPath}`);
  
  // Print some stats
  const withSources = exports.filter(e => e.sources.length > 0);
  const withAKC = exports.filter(e => e.sources.some(s => s.source === 'akc_breeds'));
  const withKC = exports.filter(e => e.sources.some(s => s.source === 'kennelclubuk_breeds'));
  const withWag = exports.filter(e => e.sources.some(s => s.source === 'wagwalking_breeds'));
  
  console.log('\n=== Source Coverage ===');
  console.log(`Breeds with any source data: ${withSources.length}`);
  console.log(`Breeds with AKC data: ${withAKC.length}`);
  console.log(`Breeds with Kennel Club UK data: ${withKC.length}`);
  console.log(`Breeds with WagWalking data: ${withWag.length}`);
}

main().catch(console.error);

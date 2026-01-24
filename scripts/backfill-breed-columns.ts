/**
 * Backfill script to populate new columns from existing raw_data
 * 
 * This script reads existing rows from chewy_breeds and akc_breeds,
 * parses the raw_data JSON, and updates the new columns.
 * 
 * Usage: npx ts-node --compiler-options '{"module":"commonjs"}' scripts/backfill-breed-columns.ts [--source chewy|akc|all]
 */

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { normalizeBreedData as normalizeChewyData } from './sources/chewy-db';
import { normalizeBreedData as normalizeAkcData } from './sources/akc-db';
import { RawBreed } from './sources/types';

// Load environment variables from .env.local
config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Supabase environment variables not set. Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function backfillChewy(): Promise<{ updated: number; failed: number; errors: string[] }> {
  const results = { updated: 0, failed: 0, errors: [] as string[] };
  
  console.log('\n📦 Backfilling chewy_breeds...');
  
  // Fetch all rows with raw_data
  const { data: rows, error: fetchError } = await supabase
    .from('chewy_breeds')
    .select('id, source_url, original_name, images, raw_data')
    .not('raw_data', 'is', null);
  
  if (fetchError) {
    console.error('❌ Failed to fetch chewy_breeds:', fetchError.message);
    results.errors.push(`Fetch error: ${fetchError.message}`);
    return results;
  }
  
  if (!rows || rows.length === 0) {
    console.log('ℹ️ No rows with raw_data found in chewy_breeds');
    return results;
  }
  
  console.log(`  Found ${rows.length} rows to process`);
  
  for (const row of rows) {
    try {
      // Parse raw_data - it contains just the fields, not the full RawBreed
      let fields: Record<string, unknown>;
      if (typeof row.raw_data === 'string') {
        fields = JSON.parse(row.raw_data);
      } else {
        fields = row.raw_data as Record<string, unknown>;
      }
      
      // Parse images if stored as JSON string
      let images: string[] = [];
      if (row.images) {
        try {
          images = typeof row.images === 'string' ? JSON.parse(row.images) : row.images;
        } catch { /* ignore */ }
      }
      
      // Construct a RawBreed-like object
      const rawBreed: RawBreed = {
        source: 'chewy',
        url: row.source_url,
        original_name: row.original_name,
        images,
        fields,
        text: '',
      };
      
      // Normalize the data
      const normalized = normalizeChewyData(rawBreed);
      
      // Remove fields that shouldn't be updated (core fields, raw_data)
      const { source_url, original_name, raw_data, ...updateFields } = normalized;
      
      // Update the row
      const { error: updateError } = await supabase
        .from('chewy_breeds')
        .update({
          ...updateFields,
          updated_at: new Date().toISOString(),
        })
        .eq('id', row.id);
      
      if (updateError) {
        results.failed++;
        results.errors.push(`${row.original_name}: ${updateError.message}`);
        console.log(`  ❌ ${row.original_name}: ${updateError.message}`);
      } else {
        results.updated++;
        console.log(`  ✅ ${row.original_name}`);
      }
    } catch (err) {
      results.failed++;
      results.errors.push(`${row.original_name}: ${String(err)}`);
      console.log(`  ❌ ${row.original_name}: ${String(err)}`);
    }
  }
  
  return results;
}

async function backfillAkc(): Promise<{ updated: number; failed: number; errors: string[] }> {
  const results = { updated: 0, failed: 0, errors: [] as string[] };
  
  console.log('\n📦 Backfilling akc_breeds...');
  
  // Fetch all rows with raw_data
  const { data: rows, error: fetchError } = await supabase
    .from('akc_breeds')
    .select('id, source_url, original_name, images, raw_data')
    .not('raw_data', 'is', null);
  
  if (fetchError) {
    console.error('❌ Failed to fetch akc_breeds:', fetchError.message);
    results.errors.push(`Fetch error: ${fetchError.message}`);
    return results;
  }
  
  if (!rows || rows.length === 0) {
    console.log('ℹ️ No rows with raw_data found in akc_breeds');
    return results;
  }
  
  console.log(`  Found ${rows.length} rows to process`);
  
  for (const row of rows) {
    try {
      // Parse raw_data - it contains just the fields, not the full RawBreed
      let fields: Record<string, unknown>;
      if (typeof row.raw_data === 'string') {
        fields = JSON.parse(row.raw_data);
      } else {
        fields = row.raw_data as Record<string, unknown>;
      }
      
      // Parse images if stored as JSON string
      let images: string[] = [];
      if (row.images) {
        try {
          images = typeof row.images === 'string' ? JSON.parse(row.images) : row.images;
        } catch { /* ignore */ }
      }
      
      // Construct a RawBreed-like object
      const rawBreed: RawBreed = {
        source: 'akc',
        url: row.source_url,
        original_name: row.original_name,
        images,
        fields,
        text: '',
      };
      
      // Normalize the data
      const normalized = normalizeAkcData(rawBreed);
      
      // Only update the new columns (keep existing data)
      const updateFields: Record<string, unknown> = {};
      
      // New columns added in migration
      if (normalized.about_the_breed) updateFields.about_the_breed = normalized.about_the_breed;
      if (normalized.health_description) updateFields.health_description = normalized.health_description;
      if (normalized.nutrition_description) updateFields.nutrition_description = normalized.nutrition_description;
      if (normalized.grooming_description) updateFields.grooming_description = normalized.grooming_description;
      if (normalized.exercise_description) updateFields.exercise_description = normalized.exercise_description;
      if (normalized.training_description) updateFields.training_description = normalized.training_description;
      
      // Skip if no new fields to update
      if (Object.keys(updateFields).length === 0) {
        console.log(`  ⏭️ ${row.original_name} - no new fields to update`);
        continue;
      }
      
      // Update the row
      const { error: updateError } = await supabase
        .from('akc_breeds')
        .update({
          ...updateFields,
          updated_at: new Date().toISOString(),
        })
        .eq('id', row.id);
      
      if (updateError) {
        results.failed++;
        results.errors.push(`${row.original_name}: ${updateError.message}`);
        console.log(`  ❌ ${row.original_name}: ${updateError.message}`);
      } else {
        results.updated++;
        console.log(`  ✅ ${row.original_name}`);
      }
    } catch (err) {
      results.failed++;
      results.errors.push(`${row.original_name}: ${String(err)}`);
      console.log(`  ❌ ${row.original_name}: ${String(err)}`);
    }
  }
  
  return results;
}

async function main() {
  const args = process.argv.slice(2);
  const sourceArg = args.find(a => a.startsWith('--source='))?.split('=')[1] 
    || (args.includes('--source') ? args[args.indexOf('--source') + 1] : 'all');
  
  console.log('🔄 Starting backfill of breed columns from raw_data...');
  console.log(`   Source: ${sourceArg}`);
  
  const allResults = {
    chewy: { updated: 0, failed: 0, errors: [] as string[] },
    akc: { updated: 0, failed: 0, errors: [] as string[] },
  };
  
  if (sourceArg === 'chewy' || sourceArg === 'all') {
    allResults.chewy = await backfillChewy();
  }
  
  if (sourceArg === 'akc' || sourceArg === 'all') {
    allResults.akc = await backfillAkc();
  }
  
  // Summary
  console.log('\n' + '='.repeat(50));
  console.log('📊 BACKFILL SUMMARY');
  console.log('='.repeat(50));
  
  if (sourceArg === 'chewy' || sourceArg === 'all') {
    console.log(`\nchewy_breeds:`);
    console.log(`  ✅ Updated: ${allResults.chewy.updated}`);
    console.log(`  ❌ Failed: ${allResults.chewy.failed}`);
    if (allResults.chewy.errors.length > 0) {
      console.log(`  Errors:`);
      allResults.chewy.errors.forEach(err => console.log(`    - ${err}`));
    }
  }
  
  if (sourceArg === 'akc' || sourceArg === 'all') {
    console.log(`\nakc_breeds:`);
    console.log(`  ✅ Updated: ${allResults.akc.updated}`);
    console.log(`  ❌ Failed: ${allResults.akc.failed}`);
    if (allResults.akc.errors.length > 0) {
      console.log(`  Errors:`);
      allResults.akc.errors.forEach(err => console.log(`    - ${err}`));
    }
  }
  
  const totalUpdated = allResults.chewy.updated + allResults.akc.updated;
  const totalFailed = allResults.chewy.failed + allResults.akc.failed;
  
  console.log(`\n🎯 Total: ${totalUpdated} updated, ${totalFailed} failed`);
  
  if (totalFailed > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});




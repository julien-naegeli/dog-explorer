/**
 * Export exercise data changes to JSON and CSV files
 * 
 * Usage: npx tsx scripts/export-exercise-changes.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

// Load environment variables
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

interface ChangeRecord {
  breed_name: string;
  slug: string;
  original_minutes: number | null;
  new_minutes: number | null;
  original_miles: number | null;
  new_miles: number | null;
  original_rating: number | null;
  new_rating: number | null;
  fields_changed: string[];
  change_reason: string | null;
  last_modified_at: string | null;
}

async function exportChanges() {
  console.log('Fetching exercise data changes from Supabase...\n');

  // Fetch all changed breeds with pagination (Supabase default limit is 1000)
  const allData: any[] = [];
  const PAGE_SIZE = 1000;
  let offset = 0;
  let hasMore = true;

  while (hasMore) {
    const { data, error } = await supabase
      .from('breeds_exercise_snapshot')
      .select(`
        slug,
        original_rating_exercise_needs,
        original_exercise_minutes_per_day,
        original_exercise_miles_per_week,
        original_exercise_time_text,
        current_rating_exercise_needs,
        current_exercise_minutes_per_day,
        current_exercise_miles_per_week,
        current_exercise_time_text,
        minutes_changed,
        miles_changed,
        rating_changed,
        text_changed,
        change_reason,
        last_modified_at,
        breed_id
      `)
      .or('minutes_changed.eq.true,miles_changed.eq.true,rating_changed.eq.true,text_changed.eq.true')
      .order('slug')
      .range(offset, offset + PAGE_SIZE - 1);

    if (error) {
      console.error('Error fetching snapshot data:', error);
      process.exit(1);
    }

    if (data && data.length > 0) {
      allData.push(...data);
      offset += PAGE_SIZE;
      hasMore = data.length === PAGE_SIZE;
    } else {
      hasMore = false;
    }
  }

  const data = allData;

  // Get breed names
  const breedIds = data.map(d => d.breed_id);
  const { data: breeds, error: breedsError } = await supabase
    .from('breeds')
    .select('id, canonical_name')
    .in('id', breedIds);

  if (breedsError) {
    console.error('Error fetching breed names:', breedsError);
    process.exit(1);
  }

  const breedNameMap = new Map(breeds.map(b => [b.id, b.canonical_name]));

  // Transform to change records
  const changes: ChangeRecord[] = data.map(row => {
    const fieldsChanged: string[] = [];
    if (row.minutes_changed) fieldsChanged.push('minutes');
    if (row.miles_changed) fieldsChanged.push('miles');
    if (row.rating_changed) fieldsChanged.push('rating');
    if (row.text_changed) fieldsChanged.push('text');

    return {
      breed_name: breedNameMap.get(row.breed_id) || row.slug,
      slug: row.slug,
      original_minutes: row.minutes_changed ? row.original_exercise_minutes_per_day : null,
      new_minutes: row.minutes_changed ? row.current_exercise_minutes_per_day : null,
      original_miles: row.miles_changed ? row.original_exercise_miles_per_week : null,
      new_miles: row.miles_changed ? row.current_exercise_miles_per_week : null,
      original_rating: row.rating_changed ? row.original_rating_exercise_needs : null,
      new_rating: row.rating_changed ? row.current_rating_exercise_needs : null,
      fields_changed: fieldsChanged,
      change_reason: row.change_reason,
      last_modified_at: row.last_modified_at,
    };
  });

  // Sort by breed name
  changes.sort((a, b) => a.breed_name.localeCompare(b.breed_name));

  const outputDir = path.join(process.cwd(), 'data');

  // Export as JSON
  const jsonPath = path.join(outputDir, 'exercise-changes-report.json');
  fs.writeFileSync(jsonPath, JSON.stringify(changes, null, 2));
  console.log(`✓ Exported ${changes.length} changed breeds to ${jsonPath}`);

  // Export as CSV
  const csvHeader = 'Breed Name,Slug,Original Minutes,New Minutes,Original Miles,New Miles,Original Rating,New Rating,Fields Changed,Reason,Modified At';
  const csvRows = changes.map(row => [
    `"${row.breed_name.replace(/"/g, '""')}"`,
    row.slug,
    row.original_minutes ?? '',
    row.new_minutes ?? '',
    row.original_miles ?? '',
    row.new_miles ?? '',
    row.original_rating ?? '',
    row.new_rating ?? '',
    `"${row.fields_changed.join(', ')}"`,
    `"${(row.change_reason ?? '').replace(/"/g, '""')}"`,
    row.last_modified_at ?? ''
  ].join(','));

  const csv = [csvHeader, ...csvRows].join('\n');
  const csvPath = path.join(outputDir, 'exercise-changes-report.csv');
  fs.writeFileSync(csvPath, csv);
  console.log(`✓ Exported ${changes.length} changed breeds to ${csvPath}`);

  // Print summary
  console.log('\n=== Change Summary ===');
  const minutesChanges = changes.filter(c => c.fields_changed.includes('minutes'));
  const milesChanges = changes.filter(c => c.fields_changed.includes('miles'));
  const ratingChanges = changes.filter(c => c.fields_changed.includes('rating'));

  console.log(`Minutes modified: ${minutesChanges.length} breeds`);
  console.log(`Miles computed:   ${milesChanges.length} breeds`);
  console.log(`Ratings changed:  ${ratingChanges.length} breeds`);
  console.log(`Total changed:    ${changes.length} breeds`);

  // Show sample of minutes changes
  if (minutesChanges.length > 0) {
    console.log('\n=== Sample Minutes Changes ===');
    minutesChanges.slice(0, 5).forEach(c => {
      console.log(`  ${c.breed_name}: ${c.original_minutes} → ${c.new_minutes} (${c.change_reason})`);
    });
    if (minutesChanges.length > 5) {
      console.log(`  ... and ${minutesChanges.length - 5} more`);
    }
  }
}

exportChanges().catch(console.error);

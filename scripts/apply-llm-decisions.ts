/**
 * Apply saved LLM decisions from JSON file
 * 
 * Usage: npx tsx scripts/apply-llm-decisions.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

interface DecisionRecord {
  slug: string;
  breed_name: string;
  rating: number;
  minutes: number;
  miles: number;
  confidence: string;
  reasoning: string;
  sources_used: string[];
  data_concerns: string | null;
  original_rating: number | null;
  original_minutes: number | null;
  original_miles: number | null;
  rating_changed: boolean;
  minutes_changed: boolean;
  miles_changed: boolean;
  processed_at: string;
}

async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
  }
  
  const supabase = createClient(supabaseUrl, supabaseKey);
  
  // Load saved decisions
  const jsonPath = path.join(process.cwd(), 'data', 'llm-exercise-decisions.json');
  const jsonData = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
  const decisions: DecisionRecord[] = jsonData.decisions;
  
  console.log(`Loaded ${decisions.length} decisions from ${jsonPath}`);
  
  // Generate CSV report first
  const csvPath = path.join(process.cwd(), 'data', 'llm-exercise-changes.csv');
  const csvHeader = 'Breed Name,Slug,Original Rating,New Rating,Original Minutes,New Minutes,Original Miles,New Miles,Confidence,Reasoning,Data Concerns';
  const csvRows = decisions.map(d => [
    `"${d.breed_name.replace(/"/g, '""')}"`,
    d.slug,
    d.original_rating ?? '',
    d.rating,
    d.original_minutes ?? '',
    d.minutes,
    d.original_miles ?? '',
    d.miles,
    d.confidence,
    `"${d.reasoning.replace(/"/g, '""')}"`,
    `"${(typeof d.data_concerns === 'string' ? d.data_concerns : JSON.stringify(d.data_concerns) || '').replace(/"/g, '""')}"`,
  ].join(','));
  
  fs.writeFileSync(csvPath, [csvHeader, ...csvRows].join('\n'));
  console.log(`Saved CSV report to ${csvPath}`);
  
  // Apply changes
  const changes = decisions.filter(d => d.rating_changed || d.minutes_changed || d.miles_changed);
  console.log(`\nApplying changes to ${changes.length} breeds...`);
  
  let applied = 0;
  let errors = 0;
  
  for (const decision of changes) {
    const { error } = await supabase
      .from('breeds')
      .update({
        rating_exercise_needs: decision.rating,
        exercise_minutes_per_day: decision.minutes,
        exercise_miles_per_week: decision.miles,
        exercise_minutes_source: 'corrected',
        exercise_miles_source: 'corrected',
        exercise_data_confidence: decision.confidence,
      })
      .eq('slug', decision.slug);
    
    if (error) {
      console.error(`  Error updating ${decision.slug}: ${error.message}`);
      errors++;
    } else {
      applied++;
    }
    
    // Update snapshot with current values
    await supabase
      .from('breeds_exercise_snapshot')
      .update({
        current_rating_exercise_needs: decision.rating,
        current_exercise_minutes_per_day: decision.minutes,
        current_exercise_miles_per_week: decision.miles,
        rating_changed: decision.rating_changed,
        minutes_changed: decision.minutes_changed,
        miles_changed: decision.miles_changed,
        change_reason: `LLM review: ${decision.reasoning}`,
        change_source: 'llm-exercise-review',
        last_modified_at: new Date().toISOString(),
      })
      .eq('slug', decision.slug);
    
    if ((applied + errors) % 100 === 0) {
      console.log(`  Progress: ${applied + errors}/${changes.length}`);
    }
  }
  
  console.log(`\n=== Complete ===`);
  console.log(`Applied: ${applied}`);
  console.log(`Errors: ${errors}`);
  
  // Summary stats
  const ratingChanges = decisions.filter(d => d.rating_changed).length;
  const minutesChanges = decisions.filter(d => d.minutes_changed).length;
  const milesChanges = decisions.filter(d => d.miles_changed).length;
  
  console.log(`\n=== Summary ===`);
  console.log(`Total breeds: ${decisions.length}`);
  console.log(`Rating changes: ${ratingChanges}`);
  console.log(`Minutes changes: ${minutesChanges}`);
  console.log(`Miles changes: ${milesChanges}`);
}

main().catch(console.error);

/**
 * LLM Exercise Data Review Script
 * 
 * Uses GPT-4o to review and correct exercise data for all breeds,
 * leveraging original source data and expert dog breed knowledge.
 * 
 * Usage:
 *   npx tsx scripts/llm-exercise-review.ts [--dry-run] [--limit N] [--apply]
 * 
 * Phases:
 *   1. Fetch all breeds with source data
 *   2. Process through GPT-4o in batches
 *   3. Save decisions to JSON (before any DB changes)
 *   4. Apply changes (only with --apply flag)
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import OpenAI from 'openai';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

// ============================================================================
// Configuration
// ============================================================================

const BATCH_SIZE = 20;
const API_DELAY_MS = 500; // Delay between API calls

const SOURCE_TRUST: Record<string, { trust: number; name: string }> = {
  'akc_breeds': { trust: 1, name: 'AKC (American Kennel Club)' },
  'kennelclubuk_breeds': { trust: 2, name: 'Kennel Club UK' },
  'gooddog_breeds': { trust: 3, name: 'Good Dog' },
  'dogtime_breeds': { trust: 4, name: 'DogTime' },
  'chewy_breeds': { trust: 5, name: 'Chewy' },
  'dogell_breeds': { trust: 6, name: 'Dogell' },
  'wagwalking_breeds': { trust: 7, name: 'WagWalking' },
};

// Fields to fetch from each source table
const SOURCE_EXERCISE_FIELDS: Record<string, string[]> = {
  'akc_breeds': ['energy_level', 'exercise_info', 'exercise_description'],
  'kennelclubuk_breeds': ['exercise'],
  'gooddog_breeds': ['exercise_needs', 'exercise_time', 'exercise'],
  'dogtime_breeds': ['exercise_needs', 'high_energy_level'],
  'chewy_breeds': ['exercise_needs', 'energy_level', 'exercise_description'],
  'dogell_breeds': ['activity_requirement_exercise_need_rating', 'energy_rating_rating', 'activity_requirement'],
  'wagwalking_breeds': ['activity_minutes_per_day', 'walk_mileage_per_week', 'activity_requirements'],
};

// ============================================================================
// Types
// ============================================================================

interface BreedData {
  id: number;
  slug: string;
  canonical_name: string;
  breed_group: string | null;
  akc_group: string | null;
  size_category: string | null;
  weight_min_lbs: number | null;
  weight_max_lbs: number | null;
  original_purpose: string | null;
  bred_for: string[] | null;
  text_exercise: string | null;
  is_mix_breed: boolean;
  parent_breeds: string[] | null;
}

interface SnapshotData {
  original_rating_exercise_needs: number | null;
  original_exercise_minutes_per_day: number | null;
  original_exercise_miles_per_week: number | null;
  original_exercise_time_text: string | null;
}

interface SourceData {
  [source: string]: Record<string, unknown>;
}

interface ParentBreedData {
  slug: string;
  name: string;
  rating: number | null;
  minutes: number | null;
  miles: number | null;
}

interface BreedInput {
  slug: string;
  name: string;
  breed_group: string | null;
  size: string | null;
  original_purpose: string | null;
  bred_for: string[] | null;
  text_exercise: string | null;
  is_mix: boolean;
  parent_data?: ParentBreedData[];
  sources: SourceData;
  original: {
    rating: number | null;
    minutes: number | null;
    miles: number | null;
    text: string | null;
  };
}

interface LLMDecision {
  slug: string;
  rating: number;
  minutes: number;
  miles: number;
  confidence: 'high' | 'medium' | 'low';
  reasoning: string;
  sources_used: string[];
  data_concerns: string | null;
}

interface DecisionRecord extends LLMDecision {
  breed_name: string;
  original_rating: number | null;
  original_minutes: number | null;
  original_miles: number | null;
  rating_changed: boolean;
  minutes_changed: boolean;
  miles_changed: boolean;
  processed_at: string;
}

// ============================================================================
// System Prompt
// ============================================================================

const SYSTEM_PROMPT = `You are an expert dog breed specialist. Your task is to determine accurate exercise requirements for dog breeds.

## CRITICAL CONSTRAINT: Rating and Minutes MUST Be Consistent

Ratings 1-4 have FIXED minute/mile values. Rating 5 has a MINIMUM but can go higher.

| Rating | Minutes | Miles | Energy Level |
|--------|---------|-------|--------------|
| 1 | 15-30 | 3-5 | Very low - limited stamina or breathing constraints |
| 2 | 45 | 7 | Low - calm, relaxed temperament |
| 3 | 60 | 10 | Moderate - typical family pet energy |
| 4 | 90 | 15 | High - needs regular vigorous activity |
| 5 | 120+ | 20+ | Very high - see scale below |

### Rating 5 Scale
Pick based on the breed's historical work demands and energy level:
| Minutes | Miles | Use when |
|---------|-------|----------|
| 120 | 20 | High energy, needs significant daily exercise |
| 150 | 25 | Extreme drive, bred for sustained activity |
| 180 | 30 | Endurance worker, bred to work for hours |
| 210 | 35 | Elite endurance, can work all day without tiring |

**RULES:**
- Ratings 1-4: minutes and miles are FIXED to the tier values
- Rating 5: pick the appropriate level (120/150/180/210) based on breed drive
- You CANNOT mix tiers (e.g., rating 4 with 60 mins is INVALID)

## Your Decision Process

1. **Analyze the data provided**: Consider breed group, original purpose, size, and source ratings
2. **Apply your breed expertise**: You know dogs - use your knowledge to validate or correct source data
3. **For mixed breeds**: Consider parent breed data if provided, average their needs

## Source Data Context
BE SKEPTICAL of sources. Many underestimate exercise needs.
- AKC, Kennel Club UK - Most reliable
- Good Dog, DogTime - Generally good  
- Others - Use with caution

## Valid Combinations

Rating 1: minutes=15|30, miles=3|5
Rating 2: minutes=45, miles=7
Rating 3: minutes=60, miles=10
Rating 4: minutes=90, miles=15
Rating 5: minutes=120|150|180|210, miles=20|25|30|35

## Response Format

Return a JSON object with a "decisions" array:
{
  "slug": "exact-slug-from-input",
  "rating": 1-5,
  "minutes": 15|30|45|60|90|120|150|180|210,
  "miles": 3|5|7|10|15|20|25|30|35,
  "confidence": "high"|"medium"|"low",
  "reasoning": "Brief explanation",
  "sources_used": ["source1", "source2"],
  "data_concerns": "Issues with source data" or null
}

VALIDATION: Verify every breed follows the tier rules before returning.`;

// ============================================================================
// Database Functions
// ============================================================================

async function fetchAllBreeds(supabase: SupabaseClient): Promise<BreedData[]> {
  console.log('Fetching all breeds...');
  
  // Fetch in batches to avoid Supabase row limit
  const allBreeds: BreedData[] = [];
  const batchSize = 1000;
  let offset = 0;
  
  while (true) {
    const { data, error } = await supabase
      .from('breeds')
      .select(`
        id, slug, canonical_name, breed_group, akc_group,
        size_category, weight_min_lbs, weight_max_lbs,
        original_purpose, bred_for, text_exercise,
        is_mix_breed, parent_breeds
      `)
      .order('slug')
      .range(offset, offset + batchSize - 1);
    
    if (error) throw new Error(`Failed to fetch breeds: ${error.message}`);
    
    allBreeds.push(...data);
    
    if (data.length < batchSize) break;
    offset += batchSize;
  }
  
  console.log(`  Fetched ${allBreeds.length} breeds`);
  return allBreeds;
}

async function fetchSnapshots(supabase: SupabaseClient): Promise<Map<number, SnapshotData>> {
  console.log('Fetching exercise snapshots...');
  
  // Fetch in batches to avoid Supabase row limit
  const allSnapshots: Array<{
    breed_id: number;
    original_rating_exercise_needs: number | null;
    original_exercise_minutes_per_day: number | null;
    original_exercise_miles_per_week: number | null;
    original_exercise_time_text: string | null;
  }> = [];
  const batchSize = 1000;
  let offset = 0;
  
  while (true) {
    const { data, error } = await supabase
      .from('breeds_exercise_snapshot')
      .select(`
        breed_id,
        original_rating_exercise_needs,
        original_exercise_minutes_per_day,
        original_exercise_miles_per_week,
        original_exercise_time_text
      `)
      .range(offset, offset + batchSize - 1);
    
    if (error) throw new Error(`Failed to fetch snapshots: ${error.message}`);
    
    allSnapshots.push(...data);
    
    if (data.length < batchSize) break;
    offset += batchSize;
  }
  
  const map = new Map<number, SnapshotData>();
  for (const row of allSnapshots) {
    map.set(row.breed_id, {
      original_rating_exercise_needs: row.original_rating_exercise_needs,
      original_exercise_minutes_per_day: row.original_exercise_minutes_per_day,
      original_exercise_miles_per_week: row.original_exercise_miles_per_week,
      original_exercise_time_text: row.original_exercise_time_text,
    });
  }
  
  console.log(`  Fetched ${map.size} snapshots`);
  return map;
}

async function fetchBreedMappings(supabase: SupabaseClient): Promise<Map<string, { source_table: string; source_id: number }[]>> {
  console.log('Fetching breed name mappings...');
  
  // Fetch in batches to avoid Supabase row limit
  const allMappings: Array<{ canonical_id: string; source_table: string; source_id: number }> = [];
  const batchSize = 1000;
  let offset = 0;
  
  while (true) {
    const { data, error } = await supabase
      .from('breed_name_mappings')
      .select('canonical_id, source_table, source_id')
      .range(offset, offset + batchSize - 1);
    
    if (error) throw new Error(`Failed to fetch mappings: ${error.message}`);
    
    allMappings.push(...data);
    
    if (data.length < batchSize) break;
    offset += batchSize;
  }
  
  const map = new Map<string, { source_table: string; source_id: number }[]>();
  for (const row of allMappings) {
    const existing = map.get(row.canonical_id) || [];
    existing.push({ source_table: row.source_table, source_id: row.source_id });
    map.set(row.canonical_id, existing);
  }
  
  console.log(`  Fetched mappings for ${map.size} breeds`);
  return map;
}

async function fetchSourceData(
  supabase: SupabaseClient,
  sourceTable: string,
  sourceIds: number[]
): Promise<Map<number, Record<string, unknown>>> {
  if (sourceIds.length === 0) return new Map();
  
  const fields = SOURCE_EXERCISE_FIELDS[sourceTable];
  if (!fields) return new Map();
  
  const map = new Map<number, Record<string, unknown>>();
  
  // Fetch in batches to avoid URL length limits with large IN clauses
  const batchSize = 500;
  for (let i = 0; i < sourceIds.length; i += batchSize) {
    const batchIds = sourceIds.slice(i, i + batchSize);
    
    const { data, error } = await supabase
      .from(sourceTable)
      .select(['id', ...fields].join(', '))
      .in('id', batchIds);
    
    if (error) {
      console.warn(`  Warning: Failed to fetch batch from ${sourceTable}: ${error.message}`);
      continue;
    }
    
    for (const row of data) {
      const record: Record<string, unknown> = {};
      const rowData = row as unknown as Record<string, unknown>;
      for (const field of fields) {
        if (rowData[field] !== null && rowData[field] !== undefined) {
          record[field] = rowData[field];
        }
      }
      if (Object.keys(record).length > 0) {
        map.set(rowData.id as number, record);
      }
    }
  }
  
  return map;
}

async function fetchParentBreedData(
  supabase: SupabaseClient,
  parentSlugs: string[]
): Promise<ParentBreedData[]> {
  if (parentSlugs.length === 0) return [];
  
  // Normalize parent breed names to slugs
  const normalizedSlugs = parentSlugs.map(name => 
    name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
  );
  
  const { data, error } = await supabase
    .from('breeds')
    .select('slug, canonical_name, rating_exercise_needs, exercise_minutes_per_day, exercise_miles_per_week')
    .in('slug', normalizedSlugs);
  
  if (error) {
    console.warn(`  Warning: Failed to fetch parent breeds: ${error.message}`);
    return [];
  }
  
  return data.map(row => ({
    slug: row.slug,
    name: row.canonical_name,
    rating: row.rating_exercise_needs,
    minutes: row.exercise_minutes_per_day,
    miles: row.exercise_miles_per_week,
  }));
}

// ============================================================================
// Data Preparation
// ============================================================================

async function prepareBreedInputs(supabase: SupabaseClient, limit?: number): Promise<BreedInput[]> {
  console.log('\n=== Phase 1: Data Collection ===\n');
  
  // Fetch all base data
  const breeds = await fetchAllBreeds(supabase);
  const snapshots = await fetchSnapshots(supabase);
  const mappings = await fetchBreedMappings(supabase);
  
  // Group mappings by source table for batch fetching
  console.log('Fetching source data from all tables...');
  const sourceDataByTable = new Map<string, Map<number, Record<string, unknown>>>();
  
  for (const sourceTable of Object.keys(SOURCE_EXERCISE_FIELDS)) {
    const allSourceIds: number[] = [];
    for (const [, breedMappings] of mappings) {
      for (const mapping of breedMappings) {
        if (mapping.source_table === sourceTable) {
          allSourceIds.push(mapping.source_id);
        }
      }
    }
    
    const uniqueIds = [...new Set(allSourceIds)];
    if (uniqueIds.length > 0) {
      console.log(`  Fetching ${uniqueIds.length} records from ${sourceTable}...`);
      const sourceData = await fetchSourceData(supabase, sourceTable, uniqueIds);
      sourceDataByTable.set(sourceTable, sourceData);
    }
  }
  
  // Prepare breed inputs
  console.log('\nPreparing breed inputs...');
  const breedInputs: BreedInput[] = [];
  const breedsToProcess = limit ? breeds.slice(0, limit) : breeds;
  
  // Collect all parent breeds needed
  const allParentBreeds = new Set<string>();
  for (const breed of breedsToProcess) {
    if (breed.is_mix_breed && breed.parent_breeds) {
      for (const parent of breed.parent_breeds) {
        allParentBreeds.add(parent);
      }
    }
  }
  
  // Fetch all parent breed data at once
  const parentDataMap = new Map<string, ParentBreedData>();
  if (allParentBreeds.size > 0) {
    console.log(`  Fetching data for ${allParentBreeds.size} parent breeds...`);
    const parentData = await fetchParentBreedData(supabase, [...allParentBreeds]);
    for (const parent of parentData) {
      parentDataMap.set(parent.slug, parent);
      // Also map by name for matching
      parentDataMap.set(parent.name.toLowerCase(), parent);
    }
  }
  
  for (const breed of breedsToProcess) {
    const snapshot = snapshots.get(breed.id);
    const breedMappings = mappings.get(breed.slug) || [];
    
    // Collect source data for this breed
    const sources: SourceData = {};
    for (const mapping of breedMappings) {
      const sourceData = sourceDataByTable.get(mapping.source_table);
      if (sourceData) {
        const data = sourceData.get(mapping.source_id);
        if (data) {
          // Merge if we already have data from this source
          sources[mapping.source_table] = {
            ...sources[mapping.source_table],
            ...data,
          };
        }
      }
    }
    
    // Get parent data for mixed breeds
    let parentData: ParentBreedData[] | undefined;
    if (breed.is_mix_breed && breed.parent_breeds) {
      parentData = breed.parent_breeds
        .map(name => {
          const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
          return parentDataMap.get(slug) || parentDataMap.get(name.toLowerCase());
        })
        .filter((p): p is ParentBreedData => p !== undefined);
    }
    
    breedInputs.push({
      slug: breed.slug,
      name: breed.canonical_name,
      breed_group: breed.breed_group || breed.akc_group,
      size: breed.size_category,
      original_purpose: breed.original_purpose,
      bred_for: breed.bred_for,
      text_exercise: breed.text_exercise,
      is_mix: breed.is_mix_breed,
      parent_data: parentData && parentData.length > 0 ? parentData : undefined,
      sources,
      original: {
        rating: snapshot?.original_rating_exercise_needs ?? null,
        minutes: snapshot?.original_exercise_minutes_per_day ?? null,
        miles: snapshot?.original_exercise_miles_per_week ?? null,
        text: snapshot?.original_exercise_time_text ?? null,
      },
    });
  }
  
  console.log(`  Prepared ${breedInputs.length} breed inputs`);
  return breedInputs;
}

// ============================================================================
// LLM Processing
// ============================================================================

async function processBreedBatch(
  openai: OpenAI,
  breeds: BreedInput[]
): Promise<LLMDecision[]> {
  const userPrompt = `Review and determine accurate exercise data for these ${breeds.length} breeds:

${JSON.stringify(breeds, null, 2)}

Return a JSON object with a "decisions" array containing one decision object per breed. Each decision must have: slug, rating, minutes, miles, confidence, reasoning, sources_used, data_concerns.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.3,
    response_format: { type: 'json_object' },
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error('Empty response from OpenAI');
  }

  try {
    const parsed = JSON.parse(content);
    // Handle various response structures
    let decisions: LLMDecision[];
    if (Array.isArray(parsed)) {
      decisions = parsed;
    } else if (parsed.decisions) {
      decisions = parsed.decisions;
    } else if (parsed.breeds) {
      decisions = parsed.breeds;
    } else {
      // Try to find any array in the response
      const arrays = Object.values(parsed).filter(Array.isArray);
      if (arrays.length > 0) {
        decisions = arrays[0] as LLMDecision[];
      } else {
        console.error('Unexpected response structure:', JSON.stringify(parsed, null, 2));
        return [];
      }
    }
    
    // Validate decisions have required fields
    return decisions.filter(d => d.slug && typeof d.rating === 'number');
  } catch (e) {
    console.error('Failed to parse LLM response:', content);
    throw new Error(`Failed to parse LLM response: ${e}`);
  }
}

async function processAllBreeds(
  openai: OpenAI,
  breedInputs: BreedInput[],
  dryRun: boolean
): Promise<DecisionRecord[]> {
  console.log('\n=== Phase 2: LLM Processing ===\n');
  
  const allDecisions: DecisionRecord[] = [];
  const batches = [];
  
  for (let i = 0; i < breedInputs.length; i += BATCH_SIZE) {
    batches.push(breedInputs.slice(i, i + BATCH_SIZE));
  }
  
  console.log(`Processing ${breedInputs.length} breeds in ${batches.length} batches...`);
  
  if (dryRun) {
    console.log('  [DRY RUN] Skipping actual API calls');
    // Generate placeholder decisions for dry run
    for (const breed of breedInputs) {
      allDecisions.push({
        slug: breed.slug,
        breed_name: breed.name,
        rating: breed.original.rating || 3,
        minutes: breed.original.minutes || 60,
        miles: breed.original.miles || 10,
        confidence: 'low',
        reasoning: '[DRY RUN] No actual LLM processing',
        sources_used: [],
        data_concerns: null,
        original_rating: breed.original.rating,
        original_minutes: breed.original.minutes,
        original_miles: breed.original.miles,
        rating_changed: false,
        minutes_changed: false,
        miles_changed: false,
        processed_at: new Date().toISOString(),
      });
    }
    return allDecisions;
  }
  
  for (let i = 0; i < batches.length; i++) {
    const batch = batches[i];
    console.log(`  Processing batch ${i + 1}/${batches.length} (${batch.length} breeds)...`);
    
    try {
      const decisions = await processBreedBatch(openai, batch);
      
      // Map decisions back to breed inputs
      const inputMap = new Map(batch.map(b => [b.slug, b]));
      
      for (const decision of decisions) {
        const input = inputMap.get(decision.slug);
        if (!input) {
          console.warn(`    Warning: Decision for unknown slug: ${decision.slug}`);
          continue;
        }
        
        allDecisions.push({
          ...decision,
          breed_name: input.name,
          original_rating: input.original.rating,
          original_minutes: input.original.minutes,
          original_miles: input.original.miles,
          rating_changed: decision.rating !== input.original.rating,
          minutes_changed: decision.minutes !== input.original.minutes,
          miles_changed: decision.miles !== input.original.miles,
          processed_at: new Date().toISOString(),
        });
      }
      
      console.log(`    Received ${decisions.length} decisions`);
      
      // Delay between batches
      if (i < batches.length - 1) {
        await new Promise(resolve => setTimeout(resolve, API_DELAY_MS));
      }
    } catch (error) {
      console.error(`    Error processing batch ${i + 1}:`, error);
      // Add placeholder decisions for failed batch
      for (const breed of batch) {
        allDecisions.push({
          slug: breed.slug,
          breed_name: breed.name,
          rating: breed.original.rating || 3,
          minutes: breed.original.minutes || 60,
          miles: breed.original.miles || 10,
          confidence: 'low',
          reasoning: `[ERROR] Failed to process: ${error}`,
          sources_used: [],
          data_concerns: 'Processing failed',
          original_rating: breed.original.rating,
          original_minutes: breed.original.minutes,
          original_miles: breed.original.miles,
          rating_changed: false,
          minutes_changed: false,
          miles_changed: false,
          processed_at: new Date().toISOString(),
        });
      }
    }
  }
  
  console.log(`  Completed: ${allDecisions.length} decisions`);
  return allDecisions;
}

// ============================================================================
// Save Decisions
// ============================================================================

function saveDecisions(decisions: DecisionRecord[]): void {
  console.log('\n=== Phase 3: Saving Decisions ===\n');
  
  const outputDir = path.join(process.cwd(), 'data');
  
  // Save full JSON
  const jsonPath = path.join(outputDir, 'llm-exercise-decisions.json');
  const jsonOutput = {
    generated_at: new Date().toISOString(),
    total_breeds: decisions.length,
    summary: {
      rating_changes: decisions.filter(d => d.rating_changed).length,
      minutes_changes: decisions.filter(d => d.minutes_changed).length,
      miles_changes: decisions.filter(d => d.miles_changed).length,
      high_confidence: decisions.filter(d => d.confidence === 'high').length,
      medium_confidence: decisions.filter(d => d.confidence === 'medium').length,
      low_confidence: decisions.filter(d => d.confidence === 'low').length,
      with_concerns: decisions.filter(d => d.data_concerns).length,
    },
    decisions,
  };
  fs.writeFileSync(jsonPath, JSON.stringify(jsonOutput, null, 2));
  console.log(`  Saved ${decisions.length} decisions to ${jsonPath}`);
  
  // Save CSV for easy viewing
  const csvPath = path.join(outputDir, 'llm-exercise-changes.csv');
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
  console.log(`  Saved CSV report to ${csvPath}`);
  
  // Save flagged breeds separately
  const flagged = decisions.filter(d => d.data_concerns);
  if (flagged.length > 0) {
    const flaggedPath = path.join(outputDir, 'llm-exercise-flagged.json');
    fs.writeFileSync(flaggedPath, JSON.stringify(flagged, null, 2));
    console.log(`  Saved ${flagged.length} flagged breeds to ${flaggedPath}`);
  }
  
  // Print summary
  console.log('\n=== Summary ===');
  console.log(`Total breeds processed: ${decisions.length}`);
  console.log(`Rating changes: ${jsonOutput.summary.rating_changes}`);
  console.log(`Minutes changes: ${jsonOutput.summary.minutes_changes}`);
  console.log(`Miles changes: ${jsonOutput.summary.miles_changes}`);
  console.log(`High confidence: ${jsonOutput.summary.high_confidence}`);
  console.log(`Medium confidence: ${jsonOutput.summary.medium_confidence}`);
  console.log(`Low confidence: ${jsonOutput.summary.low_confidence}`);
  console.log(`With data concerns: ${jsonOutput.summary.with_concerns}`);
}

// ============================================================================
// Apply Changes
// ============================================================================

async function applyChanges(
  supabase: SupabaseClient,
  decisions: DecisionRecord[]
): Promise<void> {
  console.log('\n=== Phase 4: Applying Changes ===\n');
  
  const changes = decisions.filter(d => d.rating_changed || d.minutes_changed || d.miles_changed);
  console.log(`Applying changes to ${changes.length} breeds...`);
  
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
  }
  
  console.log(`  Applied: ${applied}`);
  console.log(`  Errors: ${errors}`);
}

// ============================================================================
// Main
// ============================================================================

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const shouldApply = args.includes('--apply');
  const limitArg = args.find(a => a.startsWith('--limit='));
  const limit = limitArg ? parseInt(limitArg.split('=')[1]) : undefined;
  
  console.log('='.repeat(60));
  console.log('LLM Exercise Data Review');
  console.log('='.repeat(60));
  console.log(`Mode: ${dryRun ? 'DRY RUN' : 'LIVE'}`);
  console.log(`Apply changes: ${shouldApply ? 'YES' : 'NO (use --apply to enable)'}`);
  if (limit) console.log(`Limit: ${limit} breeds`);
  console.log('='.repeat(60));
  
  // Initialize clients
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;
  
  if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
  }
  
  if (!openaiKey && !dryRun) {
    console.error('Missing OPENAI_API_KEY (use --dry-run to skip LLM calls)');
    process.exit(1);
  }
  
  const supabase = createClient(supabaseUrl, supabaseKey);
  const openai = new OpenAI({ apiKey: openaiKey });
  
  try {
    // Phase 1: Collect data
    const breedInputs = await prepareBreedInputs(supabase, limit);
    
    // Phase 2: Process through LLM
    const decisions = await processAllBreeds(openai, breedInputs, dryRun);
    
    // Phase 3: Save decisions (always, before any changes)
    saveDecisions(decisions);
    
    // Phase 4: Apply changes (only if --apply flag)
    if (shouldApply && !dryRun) {
      await applyChanges(supabase, decisions);
    } else if (!dryRun) {
      console.log('\n⚠️  Changes NOT applied. Run with --apply to apply changes.');
    }
    
    console.log('\n✅ Done!');
  } catch (error) {
    console.error('Fatal error:', error);
    process.exit(1);
  }
}

main();

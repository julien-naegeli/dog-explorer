/**
 * Run the 5-phase breed name matching pipeline
 * 
 * This script:
 * 1. Fetches all breed names from all source tables
 * 2. Builds the alias map from dogell
 * 3. Runs phases 1-4 of matching
 * 4. Populates the breed_name_mappings table
 * 5. Outputs uncertain matches for Phase 5 AI review
 * 
 * Usage: npx ts-node scripts/merge/run-matching.ts
 */

import * as dotenv from 'dotenv';
dotenv.config();

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { 
  normalizeName, 
  matchNames, 
  combinedSimilarity,
  getNameVariants,
  MATCH_THRESHOLDS,
  MatchMethod,
} from './name-normalizer';
import { 
  buildAliasMapFromSupabase, 
  mergeManualAliases,
  matchViaAlias,
  AliasMap,
  shouldNeverMerge,
} from './alias-map';
import { createSlug } from '../../data/schema';

// Source tables configuration
const SOURCE_TABLES = [
  'akc_breeds',
  'chewy_breeds', 
  'dogell_breeds',
  'dogtime_breeds',
  'gooddog_breeds',
  'kennelclubuk_breeds',
  'wagwalking_breeds',
] as const;

type SourceTable = typeof SOURCE_TABLES[number];

interface SourceBreed {
  id: number;
  original_name: string;
  source_table: SourceTable;
}

interface BreedGroup {
  canonical_id: string;
  canonical_name: string;
  members: Array<{
    source_table: SourceTable;
    source_id: number;
    original_name: string;
    normalized_name: string;
    match_method: MatchMethod;
    match_confidence: number;
    matched_to_name: string | null;
  }>;
}

interface MatchingResult {
  groups: BreedGroup[];
  uncertainMatches: Array<{
    name1: string;
    source1: SourceTable;
    id1: number;
    name2: string;
    source2: SourceTable;
    id2: number;
    similarity: number;
  }>;
  stats: {
    totalSourceRows: number;
    uniqueGroups: number;
    exactMatches: number;
    aliasMatches: number;
    tokenMatches: number;
    uncertainMatches: number;
    unmatchedBreeds: number;
  };
}

/**
 * Fetch all breed names from all source tables with pagination
 * Supabase has a default limit of 1000 rows, so we need to paginate
 */
async function fetchAllBreeds(supabase: SupabaseClient): Promise<SourceBreed[]> {
  const allBreeds: SourceBreed[] = [];
  const PAGE_SIZE = 1000;
  
  for (const table of SOURCE_TABLES) {
    console.log(`Fetching from ${table}...`);
    
    let offset = 0;
    let hasMore = true;
    let tableCount = 0;
    
    while (hasMore) {
      const { data, error } = await supabase
        .from(table)
        .select('id, original_name')
        .range(offset, offset + PAGE_SIZE - 1)
        .order('id');
      
      if (error) {
        console.error(`Error fetching from ${table}:`, error.message);
        break;
      }
      
      if (!data || data.length === 0) {
        hasMore = false;
        break;
      }
      
      for (const row of data) {
        allBreeds.push({
          id: row.id,
          original_name: row.original_name,
          source_table: table,
        });
      }
      
      tableCount += data.length;
      offset += PAGE_SIZE;
      
      // If we got less than PAGE_SIZE, we're done
      if (data.length < PAGE_SIZE) {
        hasMore = false;
      }
    }
    
    console.log(`  Found ${tableCount} breeds`);
  }
  
  return allBreeds;
}

/**
 * Run the matching pipeline (Phases 1-4)
 */
function runMatchingPipeline(
  breeds: SourceBreed[],
  aliasMap: AliasMap
): MatchingResult {
  const groups = new Map<string, BreedGroup>();
  const uncertainMatches: MatchingResult['uncertainMatches'] = [];
  const stats = {
    totalSourceRows: breeds.length,
    uniqueGroups: 0,
    exactMatches: 0,
    aliasMatches: 0,
    tokenMatches: 0,
    uncertainMatches: 0,
    unmatchedBreeds: 0,
  };
  
  // Index for quick lookup by normalized name
  const normalizedIndex = new Map<string, string>(); // normalized -> canonical_id
  // Also index by name variants for parenthetical matching
  const variantIndex = new Map<string, string>(); // variant -> canonical_id
  
  console.log('\nRunning matching pipeline...');
  
  for (let i = 0; i < breeds.length; i++) {
    const breed = breeds[i];
    const normalized = normalizeName(breed.original_name);
    const variants = getNameVariants(breed.original_name);
    
    if (i % 1000 === 0) {
      console.log(`  Processing ${i}/${breeds.length}...`);
    }
    
    let matchedGroupId: string | null = null;
    let matchMethod: MatchMethod = 'exact';
    let matchConfidence = 1.0;
    let matchedToName: string | null = null;
    
    // Phase 3: Check for exact normalized match
    if (normalizedIndex.has(normalized)) {
      matchedGroupId = normalizedIndex.get(normalized)!;
      matchMethod = 'exact';
      matchConfidence = 1.0;
      stats.exactMatches++;
    }
    
    // Phase 3b: Check for variant match (handles parenthetical reordering)
    // e.g., "Spaniel (American Cocker)" matches "American Cocker Spaniel"
    if (!matchedGroupId) {
      for (const variant of variants) {
        if (variantIndex.has(variant)) {
          const potentialGroupId = variantIndex.get(variant)!;
          const existingGroup = groups.get(potentialGroupId);
          
          // Check if this would be a forbidden merge
          if (existingGroup && !shouldNeverMerge(breed.original_name, existingGroup.canonical_name)) {
            matchedGroupId = potentialGroupId;
            matchMethod = 'exact';
            matchConfidence = 0.98; // Slightly less confident than direct match
            matchedToName = variant;
            stats.exactMatches++;
            break;
          }
        }
      }
    }
    
    // Phase 2: Check alias match
    if (!matchedGroupId) {
      for (const [existingNormalized, existingGroupId] of normalizedIndex) {
        const existingGroup = groups.get(existingGroupId);
        
        // Skip if this would be a forbidden merge
        if (existingGroup && shouldNeverMerge(breed.original_name, existingGroup.canonical_name)) {
          continue;
        }
        
        if (matchViaAlias(aliasMap, breed.original_name, existingNormalized)) {
          matchedGroupId = existingGroupId;
          matchMethod = 'alias';
          matchConfidence = 0.95;
          matchedToName = existingNormalized;
          stats.aliasMatches++;
          break;
        }
      }
    }
    
    // Phase 4: Token-set similarity for remaining
    if (!matchedGroupId) {
      let bestMatch: { groupId: string; similarity: number; name: string } | null = null;
      
      for (const [existingNormalized, existingGroupId] of normalizedIndex) {
        const existingGroup = groups.get(existingGroupId);
        
        // Skip if this would be a forbidden merge
        if (existingGroup && shouldNeverMerge(breed.original_name, existingGroup.canonical_name)) {
          continue;
        }
        
        const similarity = combinedSimilarity(normalized, existingNormalized);
        
        if (similarity >= MATCH_THRESHOLDS.HIGH_CONFIDENCE) {
          if (!bestMatch || similarity > bestMatch.similarity) {
            bestMatch = { groupId: existingGroupId, similarity, name: existingNormalized };
          }
        } else if (similarity >= MATCH_THRESHOLDS.LOW_CONFIDENCE) {
          // Track uncertain matches for AI review
          if (existingGroup) {
            uncertainMatches.push({
              name1: breed.original_name,
              source1: breed.source_table,
              id1: breed.id,
              name2: existingGroup.canonical_name,
              source2: existingGroup.members[0].source_table,
              id2: existingGroup.members[0].source_id,
              similarity,
            });
          }
        }
      }
      
      if (bestMatch) {
        matchedGroupId = bestMatch.groupId;
        matchMethod = 'token';
        matchConfidence = bestMatch.similarity;
        matchedToName = bestMatch.name;
        stats.tokenMatches++;
      }
    }
    
    // Create new group if no match found
    if (!matchedGroupId) {
      const canonical_id = createSlug(breed.original_name);
      matchedGroupId = canonical_id;
      
      groups.set(canonical_id, {
        canonical_id,
        canonical_name: breed.original_name,
        members: [],
      });
      
      normalizedIndex.set(normalized, canonical_id);
      
      // Also index all variants for future parenthetical matching
      for (const variant of variants) {
        if (!variantIndex.has(variant)) {
          variantIndex.set(variant, canonical_id);
        }
      }
      
      stats.unmatchedBreeds++;
    }
    
    // Add to group
    const group = groups.get(matchedGroupId)!;
    group.members.push({
      source_table: breed.source_table,
      source_id: breed.id,
      original_name: breed.original_name,
      normalized_name: normalized,
      match_method: matchMethod,
      match_confidence: matchConfidence,
      matched_to_name: matchedToName,
    });
  }
  
  stats.uniqueGroups = groups.size;
  stats.uncertainMatches = uncertainMatches.length;
  
  // Deduplicate uncertain matches
  const seenPairs = new Set<string>();
  const dedupedUncertain = uncertainMatches.filter(m => {
    const key = [m.name1, m.name2].sort().join('|||');
    if (seenPairs.has(key)) return false;
    seenPairs.add(key);
    return true;
  });
  
  return {
    groups: Array.from(groups.values()),
    uncertainMatches: dedupedUncertain,
    stats,
  };
}

/**
 * Insert mappings into the breed_name_mappings table
 */
async function insertMappings(
  supabase: SupabaseClient,
  groups: BreedGroup[]
): Promise<void> {
  console.log('\nInserting mappings into breed_name_mappings table...');
  
  // Clear existing mappings
  const { error: deleteError } = await supabase
    .from('breed_name_mappings')
    .delete()
    .neq('id', 0); // Delete all
  
  if (deleteError) {
    console.error('Error clearing existing mappings:', deleteError.message);
  }
  
  // Prepare rows for insertion
  const rows: Array<{
    canonical_id: string;
    source_table: string;
    source_id: number;
    original_name: string;
    normalized_name: string;
    match_method: string;
    match_confidence: number | null;
    matched_to_name: string | null;
    ai_review_status: string | null;
  }> = [];
  
  for (const group of groups) {
    for (const member of group.members) {
      rows.push({
        canonical_id: group.canonical_id,
        source_table: member.source_table,
        source_id: member.source_id,
        original_name: member.original_name,
        normalized_name: member.normalized_name,
        match_method: member.match_method,
        match_confidence: member.match_confidence,
        matched_to_name: member.matched_to_name,
        ai_review_status: member.match_confidence < MATCH_THRESHOLDS.HIGH_CONFIDENCE 
          ? 'pending' 
          : null,
      });
    }
  }
  
  // Insert in batches
  const BATCH_SIZE = 500;
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const batch = rows.slice(i, i + BATCH_SIZE);
    
    const { error } = await supabase
      .from('breed_name_mappings')
      .insert(batch);
    
    if (error) {
      console.error(`Error inserting batch ${i / BATCH_SIZE}:`, error.message);
    } else {
      console.log(`  Inserted ${Math.min(i + BATCH_SIZE, rows.length)}/${rows.length} mappings`);
    }
  }
}

/**
 * Main function
 */
async function main() {
  // Get Supabase credentials from environment
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
  }
  
  const supabase = createClient(supabaseUrl, supabaseKey);
  
  console.log('='.repeat(60));
  console.log('BREED NAME MATCHING PIPELINE');
  console.log('='.repeat(60));
  
  // Step 1: Build alias map
  console.log('\n[Phase 2] Building alias map from dogell...');
  const aliasMap = await buildAliasMapFromSupabase(supabaseUrl, supabaseKey);
  mergeManualAliases(aliasMap);
  
  // Step 2: Fetch all breeds
  console.log('\n[Phase 1] Fetching all breeds from source tables...');
  const allBreeds = await fetchAllBreeds(supabase);
  console.log(`\nTotal breeds across all sources: ${allBreeds.length}`);
  
  // Step 3: Run matching
  console.log('\n[Phases 3-4] Running matching pipeline...');
  const result = runMatchingPipeline(allBreeds, aliasMap);
  
  // Step 4: Print stats
  console.log('\n' + '='.repeat(60));
  console.log('MATCHING RESULTS');
  console.log('='.repeat(60));
  console.log(`Total source rows:    ${result.stats.totalSourceRows}`);
  console.log(`Unique breed groups:  ${result.stats.uniqueGroups}`);
  console.log(`Exact matches:        ${result.stats.exactMatches}`);
  console.log(`Alias matches:        ${result.stats.aliasMatches}`);
  console.log(`Token matches:        ${result.stats.tokenMatches}`);
  console.log(`Uncertain matches:    ${result.stats.uncertainMatches} (need AI review)`);
  console.log(`New breeds created:   ${result.stats.unmatchedBreeds}`);
  
  // Step 5: Insert mappings
  await insertMappings(supabase, result.groups);
  
  // Step 6: Output uncertain matches for AI review
  if (result.uncertainMatches.length > 0) {
    console.log('\n' + '='.repeat(60));
    console.log('UNCERTAIN MATCHES (Need AI Review)');
    console.log('='.repeat(60));
    
    // Save to file
    const fs = await import('fs');
    const uncertainPath = './scripts/merge/uncertain-matches.json';
    fs.writeFileSync(uncertainPath, JSON.stringify(result.uncertainMatches, null, 2));
    console.log(`\nSaved ${result.uncertainMatches.length} uncertain matches to ${uncertainPath}`);
    
    // Show first 10
    console.log('\nFirst 10 uncertain matches:');
    for (const match of result.uncertainMatches.slice(0, 10)) {
      console.log(`  "${match.name1}" (${match.source1}) <-> "${match.name2}" (${match.source2}) [${(match.similarity * 100).toFixed(1)}%]`);
    }
  }
  
  // Step 7: Show sample groups
  console.log('\n' + '='.repeat(60));
  console.log('SAMPLE BREED GROUPS (with multiple sources)');
  console.log('='.repeat(60));
  
  const multiSourceGroups = result.groups
    .filter(g => g.members.length > 1)
    .sort((a, b) => b.members.length - a.members.length)
    .slice(0, 10);
  
  for (const group of multiSourceGroups) {
    console.log(`\n${group.canonical_name} (${group.members.length} sources):`);
    for (const member of group.members) {
      console.log(`  - ${member.source_table}: "${member.original_name}" [${member.match_method}, ${(member.match_confidence * 100).toFixed(0)}%]`);
    }
  }
  
  console.log('\n✅ Matching pipeline complete!');
}

// Run
main().catch(console.error);





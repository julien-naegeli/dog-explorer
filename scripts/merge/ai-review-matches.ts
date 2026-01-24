/**
 * Phase 5: AI Review for Uncertain Matches
 * 
 * This script uses GPT-4o-mini to review uncertain breed name matches
 * and update the breed_name_mappings table with AI decisions.
 * 
 * Usage: npx ts-node scripts/merge/ai-review-matches.ts
 */

import * as dotenv from 'dotenv';
dotenv.config();

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import OpenAI from 'openai';
import * as fs from 'fs';
import { shouldNeverMerge } from './alias-map';

interface UncertainMatch {
  name1: string;
  source1: string;
  id1: number;
  name2: string;
  source2: string;
  id2: number;
  similarity: number;
}

type AIDecision = 'SAME' | 'DIFFERENT' | 'RELATED';

interface ReviewResult {
  match: UncertainMatch;
  decision: AIDecision;
  reasoning: string;
}

const SYSTEM_PROMPT = `You are an expert on dog breeds. Your task is to determine if two breed names refer to the same breed, different breeds, or related breeds (like a parent breed and its mix).

Consider:
- Regional naming variations (e.g., "Alsatian" = "German Shepherd")
- Kennel club naming differences (e.g., "English Bulldog" = "Bulldog")
- Abbreviations (e.g., "GSD" = "German Shepherd Dog")
- Minor spelling/formatting differences
- Parent breeds vs mixes (e.g., "Golden Retriever" is RELATED to "Goldendoodle")

Respond with exactly one word: SAME, DIFFERENT, or RELATED
- SAME: These names refer to the exact same breed
- DIFFERENT: These are completely different breeds
- RELATED: One is a mix or variant of the other (e.g., parent breed and its mix)`;

/**
 * Call GPT-4o-mini to classify a match
 */
async function classifyMatch(
  openai: OpenAI,
  match: UncertainMatch
): Promise<{ decision: AIDecision; reasoning: string }> {
  const userPrompt = `Are these the same dog breed?

Name A: "${match.name1}" (from ${match.source1})
Name B: "${match.name2}" (from ${match.source2})

Similarity score: ${(match.similarity * 100).toFixed(1)}%`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: 50,
      temperature: 0,
    });

    const content = response.choices[0]?.message?.content?.trim().toUpperCase() || '';
    
    let decision: AIDecision = 'DIFFERENT';
    if (content.includes('SAME')) {
      decision = 'SAME';
    } else if (content.includes('RELATED')) {
      decision = 'RELATED';
    }
    
    return {
      decision,
      reasoning: content,
    };
  } catch (error) {
    console.error(`Error classifying match: ${error}`);
    return {
      decision: 'DIFFERENT',
      reasoning: `Error: ${error}`,
    };
  }
}

/**
 * Update breed_name_mappings with AI decision
 */
async function updateMapping(
  supabase: SupabaseClient,
  sourceTable: string,
  sourceId: number,
  decision: AIDecision,
  reasoning: string
): Promise<void> {
  const newStatus = decision === 'SAME' ? 'confirmed' : 
                    decision === 'RELATED' ? 'reviewed' : 'rejected';
  
  const { error } = await supabase
    .from('breed_name_mappings')
    .update({
      ai_review_status: newStatus,
      ai_response: reasoning,
      updated_at: new Date().toISOString(),
    })
    .eq('source_table', sourceTable)
    .eq('source_id', sourceId);
  
  if (error) {
    console.error(`Error updating mapping: ${error.message}`);
  }
}

/**
 * Main function
 */
async function main() {
  // Check for OpenAI key
  const openaiKey = process.env.OPENAI_API_KEY;
  if (!openaiKey) {
    console.error('Missing OPENAI_API_KEY environment variable');
    process.exit(1);
  }
  
  // Check for Supabase credentials
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
  }
  
  const openai = new OpenAI({ apiKey: openaiKey });
  const supabase = createClient(supabaseUrl, supabaseKey);
  
  console.log('='.repeat(60));
  console.log('AI REVIEW OF UNCERTAIN MATCHES');
  console.log('='.repeat(60));
  
  // Load uncertain matches
  const uncertainPath = './scripts/merge/uncertain-matches.json';
  if (!fs.existsSync(uncertainPath)) {
    console.error(`No uncertain matches file found at ${uncertainPath}`);
    console.log('Run the matching pipeline first: npx ts-node scripts/merge/run-matching.ts');
    process.exit(1);
  }
  
  const uncertainMatches: UncertainMatch[] = JSON.parse(
    fs.readFileSync(uncertainPath, 'utf-8')
  );
  
  console.log(`\nLoaded ${uncertainMatches.length} uncertain matches for review`);
  
  // Process matches
  const results: ReviewResult[] = [];
  const stats = { same: 0, different: 0, related: 0, errors: 0 };
  
  for (let i = 0; i < uncertainMatches.length; i++) {
    const match = uncertainMatches[i];
    
    if (i % 10 === 0) {
      console.log(`\nProcessing ${i + 1}/${uncertainMatches.length}...`);
    }
    
    // Check blocklist first - skip AI call if these should never be merged
    if (shouldNeverMerge(match.name1, match.name2)) {
      const decision: AIDecision = 'DIFFERENT';
      const reasoning = 'Blocklist: These are known to be different breeds';
      results.push({ match, decision, reasoning });
      stats.different++;
      await updateMapping(supabase, match.source1, match.id1, decision, reasoning);
      console.log(`  🚫 "${match.name1}" <-> "${match.name2}": BLOCKED (never merge)`);
      continue;
    }
    
    const { decision, reasoning } = await classifyMatch(openai, match);
    
    results.push({ match, decision, reasoning });
    
    // Update stats
    if (decision === 'SAME') stats.same++;
    else if (decision === 'DIFFERENT') stats.different++;
    else if (decision === 'RELATED') stats.related++;
    
    // Update database
    await updateMapping(supabase, match.source1, match.id1, decision, reasoning);
    
    // Log decision
    const emoji = decision === 'SAME' ? '✅' : decision === 'RELATED' ? '🔗' : '❌';
    console.log(`  ${emoji} "${match.name1}" <-> "${match.name2}": ${decision}`);
    
    // Rate limiting: ~20 requests per second is safe for GPT-4o-mini
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  
  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('AI REVIEW SUMMARY');
  console.log('='.repeat(60));
  console.log(`Total reviewed:  ${results.length}`);
  console.log(`Same breed:      ${stats.same}`);
  console.log(`Different breed: ${stats.different}`);
  console.log(`Related breeds:  ${stats.related}`);
  
  // Save results
  const resultsPath = './scripts/merge/ai-review-results.json';
  fs.writeFileSync(resultsPath, JSON.stringify(results, null, 2));
  console.log(`\nResults saved to ${resultsPath}`);
  
  // Handle SAME decisions: merge groups
  const sameDecisions = results.filter(r => r.decision === 'SAME');
  if (sameDecisions.length > 0) {
    console.log('\n' + '='.repeat(60));
    console.log('MERGING CONFIRMED MATCHES');
    console.log('='.repeat(60));
    
    for (const result of sameDecisions) {
      console.log(`Merging "${result.match.name1}" into "${result.match.name2}" group`);
      
      // Get the canonical_id of name2
      const { data: existingMapping } = await supabase
        .from('breed_name_mappings')
        .select('canonical_id')
        .eq('source_table', result.match.source2)
        .eq('source_id', result.match.id2)
        .single();
      
      if (existingMapping) {
        // Update name1's mapping to use the same canonical_id
        await supabase
          .from('breed_name_mappings')
          .update({
            canonical_id: existingMapping.canonical_id,
            match_method: 'ai',
            match_confidence: 0.9,
            matched_to_name: result.match.name2,
          })
          .eq('source_table', result.match.source1)
          .eq('source_id', result.match.id1);
      }
    }
    
    console.log(`\nMerged ${sameDecisions.length} breed groups`);
  }
  
  console.log('\n✅ AI review complete!');
}

// Run
main().catch(console.error);





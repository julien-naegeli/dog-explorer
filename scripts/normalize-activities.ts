/**
 * Activity Normalization Script
 * 
 * This script:
 * 1. Queries all unique favorite_activities from Supabase
 * 2. Applies canonical mappings from activity-map.ts
 * 3. Reports unmapped activities
 * 4. Generates SQL to update breeds table
 * 5. Optionally applies the updates
 */

import { createClient } from "@supabase/supabase-js";
import { 
  ACTIVITY_NORMALIZATION, 
  CANONICAL_ACTIVITIES,
  normalizeActivities,
  getUnmappedActivities 
} from "../data/activity-map";

// ============================================================================
// Configuration
// ============================================================================

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// ============================================================================
// Types
// ============================================================================

interface BreedWithActivities {
  id: number;
  slug: string;
  canonical_name: string;
  favorite_activities: string[] | null;
}

interface NormalizationReport {
  totalBreeds: number;
  breedsWithActivities: number;
  totalActivityInstances: number;
  uniqueActivitiesBefore: number;
  uniqueActivitiesAfter: number;
  unmappedActivities: string[];
  mappingCoverage: number;
  breedChanges: {
    slug: string;
    before: string[];
    after: string[];
    reduced: boolean;
  }[];
}

// ============================================================================
// Main Functions
// ============================================================================

async function fetchAllBreeds(): Promise<BreedWithActivities[]> {
  console.log("Fetching all breeds with favorite_activities...");
  
  const { data, error } = await supabase
    .from("breeds")
    .select("id, slug, canonical_name, favorite_activities")
    .not("favorite_activities", "is", null);
  
  if (error) {
    throw new Error(`Failed to fetch breeds: ${error.message}`);
  }
  
  return data as BreedWithActivities[];
}

function analyzeActivities(breeds: BreedWithActivities[]): NormalizationReport {
  console.log("Analyzing activities...");
  
  const allActivitiesBefore = new Set<string>();
  const allActivitiesAfter = new Set<string>();
  const unmappedSet = new Set<string>();
  let totalInstances = 0;
  
  const breedChanges: NormalizationReport["breedChanges"] = [];
  
  for (const breed of breeds) {
    if (!breed.favorite_activities || breed.favorite_activities.length === 0) {
      continue;
    }
    
    const before = breed.favorite_activities;
    const after = normalizeActivities(before);
    const unmapped = getUnmappedActivities(before);
    
    totalInstances += before.length;
    before.forEach(a => allActivitiesBefore.add(a));
    after.forEach(a => allActivitiesAfter.add(a));
    unmapped.forEach(a => unmappedSet.add(a));
    
    // Track if this breed's activities changed
    const reduced = after.length < before.length || 
      !before.every((a, i) => after[i] === a);
    
    if (reduced) {
      breedChanges.push({
        slug: breed.slug,
        before,
        after,
        reduced: after.length < before.length,
      });
    }
  }
  
  const uniqueBefore = allActivitiesBefore.size;
  const uniqueAfter = allActivitiesAfter.size;
  const unmappedActivities = Array.from(unmappedSet).sort();
  const mappedCount = uniqueBefore - unmappedActivities.length;
  
  return {
    totalBreeds: breeds.length,
    breedsWithActivities: breeds.filter(b => b.favorite_activities && b.favorite_activities.length > 0).length,
    totalActivityInstances: totalInstances,
    uniqueActivitiesBefore: uniqueBefore,
    uniqueActivitiesAfter: uniqueAfter,
    unmappedActivities,
    mappingCoverage: mappedCount / uniqueBefore,
    breedChanges,
  };
}

function printReport(report: NormalizationReport): void {
  console.log("\n" + "=".repeat(70));
  console.log("ACTIVITY NORMALIZATION REPORT");
  console.log("=".repeat(70));
  
  console.log("\n📊 STATISTICS:");
  console.log(`   Total breeds in database: ${report.totalBreeds}`);
  console.log(`   Breeds with activities: ${report.breedsWithActivities}`);
  console.log(`   Total activity instances: ${report.totalActivityInstances}`);
  console.log(`   Unique activities BEFORE: ${report.uniqueActivitiesBefore}`);
  console.log(`   Unique activities AFTER: ${report.uniqueActivitiesAfter}`);
  console.log(`   Reduction: ${((1 - report.uniqueActivitiesAfter / report.uniqueActivitiesBefore) * 100).toFixed(1)}%`);
  console.log(`   Mapping coverage: ${(report.mappingCoverage * 100).toFixed(1)}%`);
  
  console.log(`\n📝 BREEDS WITH CHANGES: ${report.breedChanges.length}`);
  
  if (report.breedChanges.length > 0 && report.breedChanges.length <= 20) {
    report.breedChanges.forEach(change => {
      console.log(`\n   ${change.slug}:`);
      console.log(`     Before (${change.before.length}): ${change.before.slice(0, 5).join(", ")}${change.before.length > 5 ? "..." : ""}`);
      console.log(`     After  (${change.after.length}): ${change.after.slice(0, 5).join(", ")}${change.after.length > 5 ? "..." : ""}`);
    });
  } else if (report.breedChanges.length > 20) {
    console.log(`   (showing first 10 of ${report.breedChanges.length})`);
    report.breedChanges.slice(0, 10).forEach(change => {
      console.log(`\n   ${change.slug}:`);
      console.log(`     Before (${change.before.length}): ${change.before.slice(0, 3).join(", ")}${change.before.length > 3 ? "..." : ""}`);
      console.log(`     After  (${change.after.length}): ${change.after.slice(0, 3).join(", ")}${change.after.length > 3 ? "..." : ""}`);
    });
  }
  
  if (report.unmappedActivities.length > 0) {
    console.log(`\n⚠️  UNMAPPED ACTIVITIES (${report.unmappedActivities.length}):`);
    report.unmappedActivities.forEach(activity => {
      console.log(`   - "${activity}"`);
    });
  } else {
    console.log("\n✅ All activities are mapped!");
  }
  
  console.log("\n" + "=".repeat(70));
}

async function applyNormalization(breeds: BreedWithActivities[], dryRun: boolean = true): Promise<void> {
  console.log(`\n${dryRun ? "🔍 DRY RUN" : "🚀 APPLYING"} normalization...`);
  
  let updateCount = 0;
  let errorCount = 0;
  
  for (const breed of breeds) {
    if (!breed.favorite_activities || breed.favorite_activities.length === 0) {
      continue;
    }
    
    const normalized = normalizeActivities(breed.favorite_activities);
    
    // Check if normalization changed anything
    const changed = normalized.length !== breed.favorite_activities.length ||
      !breed.favorite_activities.every((a, i) => normalized[i] === a);
    
    if (!changed) {
      continue;
    }
    
    if (dryRun) {
      console.log(`   Would update ${breed.slug}: ${breed.favorite_activities.length} → ${normalized.length} activities`);
      updateCount++;
    } else {
      const { error } = await supabase
        .from("breeds")
        .update({ favorite_activities: normalized })
        .eq("id", breed.id);
      
      if (error) {
        console.error(`   ❌ Failed to update ${breed.slug}: ${error.message}`);
        errorCount++;
      } else {
        updateCount++;
      }
    }
  }
  
  console.log(`\n${dryRun ? "Would update" : "Updated"} ${updateCount} breeds`);
  if (errorCount > 0) {
    console.log(`❌ ${errorCount} errors occurred`);
  }
}

function generateCanonicalList(): void {
  console.log("\n📋 CANONICAL ACTIVITIES LIST:");
  console.log("=".repeat(70));
  
  CANONICAL_ACTIVITIES.forEach((activity, index) => {
    const variations = Object.entries(ACTIVITY_NORMALIZATION)
      .filter(([, canonical]) => canonical === activity)
      .map(([variation]) => variation);
    
    console.log(`${(index + 1).toString().padStart(2)}. ${activity} (${variations.length} variations)`);
  });
  
  console.log(`\nTotal canonical activities: ${CANONICAL_ACTIVITIES.length}`);
}

// ============================================================================
// CLI
// ============================================================================

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const dryRun = !args.includes("--apply");
  const showList = args.includes("--list");
  const showHelp = args.includes("--help") || args.includes("-h");
  
  if (showHelp) {
    console.log(`
Activity Normalization Script

Usage:
  npx tsx scripts/normalize-activities.ts [options]

Options:
  --apply    Actually apply changes to Supabase (default is dry run)
  --list     Show list of canonical activities
  --help     Show this help message

Examples:
  npx tsx scripts/normalize-activities.ts           # Dry run, show report
  npx tsx scripts/normalize-activities.ts --apply   # Apply changes
  npx tsx scripts/normalize-activities.ts --list    # Show canonical list
`);
    return;
  }
  
  if (showList) {
    generateCanonicalList();
    return;
  }
  
  try {
    // Fetch breeds
    const breeds = await fetchAllBreeds();
    console.log(`Found ${breeds.length} breeds with favorite_activities`);
    
    // Analyze
    const report = analyzeActivities(breeds);
    printReport(report);
    
    // Apply (or dry run)
    if (report.breedChanges.length > 0) {
      await applyNormalization(breeds, dryRun);
      
      if (dryRun) {
        console.log("\n💡 To apply changes, run with --apply flag");
      }
    } else {
      console.log("\n✅ No changes needed - all activities are already normalized");
    }
    
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
}

main();

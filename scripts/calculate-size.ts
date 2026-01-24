#!/usr/bin/env tsx

import { db } from "../db/index.js";
import { breeds } from "../db/schema.js";
import { eq, isNull, and, isNotNull, count } from "drizzle-orm";

/**
 * Auto-calculate size classifications based on weight and height data
 * 
 * Standard size classifications based on weight (using average of male/female):
 * - toy: < 10 lbs
 * - small: 10-25 lbs  
 * - medium: 25-60 lbs
 * - large: 60-90 lbs
 * - giant: > 90 lbs
 * 
 * With height validation to handle edge cases:
 * - toy: < 10 inches
 * - small: 10-16 inches
 * - medium: 16-22 inches  
 * - large: 22-27 inches
 * - giant: > 27 inches
 */

type Size = "toy" | "small" | "medium" | "large" | "giant";

function calculateSize(
  weightMaleMin: number,
  weightMaleMax: number,
  weightFemaleMin: number,
  weightFemaleMax: number,
  heightMaleMin?: number,
  heightMaleMax?: number,
  heightFemaleMin?: number,
  heightFemaleMax?: number
): Size {
  // Calculate average weight across all ranges
  const avgWeight = (weightMaleMin + weightMaleMax + weightFemaleMin + weightFemaleMax) / 4;
  
  // Calculate average height if available
  let avgHeight: number | undefined;
  if (heightMaleMin && heightMaleMax && heightFemaleMin && heightFemaleMax) {
    avgHeight = (heightMaleMin + heightMaleMax + heightFemaleMin + heightFemaleMax) / 4;
  }
  
  // Primary classification by weight
  let sizeByWeight: Size;
  if (avgWeight < 10) {
    sizeByWeight = "toy";
  } else if (avgWeight < 25) {
    sizeByWeight = "small";
  } else if (avgWeight < 60) {
    sizeByWeight = "medium";
  } else if (avgWeight < 90) {
    sizeByWeight = "large";
  } else {
    sizeByWeight = "giant";
  }
  
  // Validate with height if available
  if (avgHeight) {
    let sizeByHeight: Size;
    if (avgHeight < 10) {
      sizeByHeight = "toy";
    } else if (avgHeight < 16) {
      sizeByHeight = "small";
    } else if (avgHeight < 22) {
      sizeByHeight = "medium";
    } else if (avgHeight < 27) {
      sizeByHeight = "large";
    } else {
      sizeByHeight = "giant";
    }
    
    // If height and weight disagree, prefer weight but log the discrepancy
    if (sizeByWeight !== sizeByHeight) {
      console.log(`Size discrepancy: weight suggests ${sizeByWeight}, height suggests ${sizeByHeight}, using ${sizeByWeight} (weight: ${avgWeight}lbs, height: ${avgHeight}in)`);
    }
  }
  
  return sizeByWeight;
}

async function main() {
  console.log("🐕 Starting size auto-calculation...");
  
  // Get all breeds that are missing size but have weight data
  const breedsToUpdate = await db
    .select()
    .from(breeds)
    .where(
      and(
        isNull(breeds.size),
        isNotNull(breeds.weight_male_min),
        isNotNull(breeds.weight_male_max),
        isNotNull(breeds.weight_female_min),
        isNotNull(breeds.weight_female_max)
      )
    );
  
  console.log(`Found ${breedsToUpdate.length} breeds missing size classification`);
  
  if (breedsToUpdate.length === 0) {
    console.log("No breeds need size calculation!");
    return;
  }
  
  let updated = 0;
  let errors = 0;
  
  for (const breed of breedsToUpdate) {
    try {
      const calculatedSize = calculateSize(
        breed.weight_male_min!,
        breed.weight_male_max!,
        breed.weight_female_min!,
        breed.weight_female_max!,
        breed.height_male_min ?? undefined,
        breed.height_male_max ?? undefined,
        breed.height_female_min ?? undefined,
        breed.height_female_max ?? undefined
      );
      
      await db
        .update(breeds)
        .set({ size: calculatedSize })
        .where(eq(breeds.id, breed.id));
      
      console.log(`✅ ${breed.name}: ${calculatedSize} (avg weight: ${((breed.weight_male_min! + breed.weight_male_max! + breed.weight_female_min! + breed.weight_female_max!) / 4).toFixed(1)}lbs)`);
      updated++;
      
    } catch (error) {
      console.error(`❌ Error updating ${breed.name}:`, error);
      errors++;
    }
  }
  
  console.log(`\n🎉 Size calculation complete!`);
  console.log(`✅ Updated: ${updated} breeds`);
  console.log(`❌ Errors: ${errors} breeds`);
  
  // Show final size distribution
  console.log("\n📊 Final size distribution:");
  const sizeDistribution = await db
    .select({
      size: breeds.size,
      count: count()
    })
    .from(breeds)
    .where(isNotNull(breeds.size))
    .groupBy(breeds.size);
  
  for (const { size, count } of sizeDistribution) {
    console.log(`${size}: ${count} breeds`);
  }
}

main().catch(console.error);

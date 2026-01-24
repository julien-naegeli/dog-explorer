#!/usr/bin/env tsx
/**
 * Script to seed extended breed data from Wagwalking source
 * This includes food costs, growth data, colors, grooming tools, and breed similarities
 */

import { readFileSync } from 'fs';
import { join } from 'path';
import { eq, count } from 'drizzle-orm';
import { 
  db, 
  breeds, 
  breedFoodInfo,
  breedGrowthData,
  breedCoatColors,
  breedEyeColors,
  breedNoseColors,
  breedGroomingTools,
  breedSimilarMaintenance,
  breedSimilarSize
} from '../db/index.js';
import type { WagWalkingBreedData } from '../data/source-types';

interface ParsedFoodCost {
  min: number;
  max: number;
}

class ExtendedDataProcessor {
  constructor(private dataDir: string = 'data/raw') {}

  /**
   * Parse cost range like "$1.20 - $1.40" or "$34.00 - $45.00"
   */
  private parseCostRange(costStr: string): ParsedFoodCost | null {
    if (!costStr) return null;
    
    const match = costStr.match(/\$(\d+\.\d+)\s*-\s*\$(\d+\.\d+)/);
    if (match) {
      return {
        min: parseFloat(match[1]),
        max: parseFloat(match[2])
      };
    }
    return null;
  }

  /**
   * Parse height/weight from growth data
   */
  private parseGrowthMeasurement(measurement: string): number | null {
    if (!measurement) return null;
    
    const match = measurement.match(/(\d+\.?\d*)/);
    return match ? parseFloat(match[1]) : null;
  }

  /**
   * Normalize breed slug like the main system does
   */
  private normalizeSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }

  /**
   * Load Wagwalking breed data
   */
  loadWagWalkingBreeds(): WagWalkingBreedData[] {
    const filePath = join(this.dataDir, 'wagwalking.jsonl');
    const content = readFileSync(filePath, 'utf-8');
    const lines = content.trim().split('\n');
    const breeds: WagWalkingBreedData[] = [];

    for (const line of lines) {
      if (!line.trim()) continue;
      
      try {
        const item = JSON.parse(line);
        if (item.source === 'wagwalking') {
          breeds.push(item as WagWalkingBreedData);
        }
      } catch (error) {
        console.warn('Failed to parse line:', line);
      }
    }

    return breeds;
  }

  /**
   * Process a single breed's extended data
   */
  async processBreedExtendedData(breed: WagWalkingBreedData, breedId: number): Promise<void> {
    const fields = breed.fields;
    
    // 1. Process food information
    if (fields.food) {
      const dailyCost = this.parseCostRange(fields.food.daily_cost);
      const monthlyCost = this.parseCostRange(fields.food.monthly_cost);
      
      await db.insert(breedFoodInfo).values({
        breed_id: breedId,
        cups_per_day: fields.food.cups_per_day,
        daily_cost_min: dailyCost?.min,
        daily_cost_max: dailyCost?.max,
        monthly_cost_min: monthlyCost?.min,
        monthly_cost_max: monthlyCost?.max,
        source_name: 'wagwalking'
      });
    }

    // 2. Process growth data
    if (fields.growth_by_month && Array.isArray(fields.growth_by_month)) {
      for (const growthPoint of fields.growth_by_month) {
        const ageMatch = growthPoint.age?.match(/(\d+)/);
        const ageMonths = ageMatch ? parseInt(ageMatch[1]) : null;
        
        if (ageMonths) {
          await db.insert(breedGrowthData).values({
            breed_id: breedId,
            age_months: ageMonths,
            male_height_inches: this.parseGrowthMeasurement(growthPoint.male?.height),
            male_weight_lbs: this.parseGrowthMeasurement(growthPoint.male?.weight),
            female_height_inches: this.parseGrowthMeasurement(growthPoint.female?.height),
            female_weight_lbs: this.parseGrowthMeasurement(growthPoint.female?.weight),
            source_name: 'wagwalking'
          });
        }
      }
    }

    // 3. Process coat colors
    if (fields['coat colors'] && Array.isArray(fields['coat colors'])) {
      for (const color of fields['coat colors']) {
        await db.insert(breedCoatColors).values({
          breed_id: breedId,
          color: color,
          source_name: 'wagwalking'
        });
      }
    }

    // 4. Process eye colors
    if (fields['eye colors'] && Array.isArray(fields['eye colors'])) {
      for (const color of fields['eye colors']) {
        await db.insert(breedEyeColors).values({
          breed_id: breedId,
          color: color,
          source_name: 'wagwalking'
        });
      }
    }

    // 5. Process nose colors
    if (fields['nose colors'] && Array.isArray(fields['nose colors'])) {
      for (const color of fields['nose colors']) {
        await db.insert(breedNoseColors).values({
          breed_id: breedId,
          color: color,
          source_name: 'wagwalking'
        });
      }
    }

    // 6. Process grooming tools/brushes
    if (fields.brushes && Array.isArray(fields.brushes)) {
      for (const tool of fields.brushes) {
        await db.insert(breedGroomingTools).values({
          breed_id: breedId,
          tool_name: tool,
          source_name: 'wagwalking'
        });
      }
    }

    // 7. Process similar maintenance breeds
    if (fields['similar maintenance breeds'] && Array.isArray(fields['similar maintenance breeds'])) {
      for (const similarBreed of fields['similar maintenance breeds']) {
        await db.insert(breedSimilarMaintenance).values({
          breed_id: breedId,
          similar_breed_name: similarBreed.name,
          similarity_score: similarBreed.similarity,
          source_name: 'wagwalking'
        });
      }
    }

    // 8. Process similarly sized breeds
    if (fields['similarly sized breeds'] && Array.isArray(fields['similarly sized breeds'])) {
      for (const similarBreed of fields['similarly sized breeds']) {
        await db.insert(breedSimilarSize).values({
          breed_id: breedId,
          similar_breed_name: similarBreed.name,
          similarity_score: similarBreed.similarity,
          source_name: 'wagwalking'
        });
      }
    }
  }

  /**
   * Update main breeds table with additional fields
   */
  async updateBreedMainFields(breed: WagWalkingBreedData, breedId: number): Promise<void> {
    const fields = breed.fields;
    
    const updateData: any = {};
    
    if (fields.purpose) {
      updateData.purpose = fields.purpose;
    }
    if (fields['origin regions']) {
      updateData.origin_regions = fields['origin regions'];
    }
    if (fields['coat texture']) {
      updateData.coat_texture = fields['coat texture'];
    }
    if (fields['coat density']) {
      updateData.coat_density = fields['coat density'];
    }
    if (fields['brushing frequency']) {
      updateData.brushing_frequency = fields['brushing frequency'];
    }
    
    if (Object.keys(updateData).length > 0) {
      await db.update(breeds)
        .set(updateData)
        .where(eq(breeds.id, breedId));
    }
  }

  /**
   * Main processing function
   */
  async processAll(): Promise<void> {
    console.log('🔄 Starting extended data processing...');

    // Load existing breeds
    const existingBreeds = await db.select({ 
      id: breeds.id, 
      slug: breeds.slug, 
      name: breeds.name 
    }).from(breeds);
    
    const breedMap = new Map(existingBreeds.map(b => [b.slug, { id: b.id, name: b.name }]));
    console.log(`Found ${existingBreeds.length} existing breeds in database`);

    // Load Wagwalking data
    const wagwalkingBreeds = this.loadWagWalkingBreeds();
    console.log(`Loaded ${wagwalkingBreeds.length} breeds from Wagwalking`);

    // Clear existing extended data
    console.log('🧹 Clearing existing extended data...');
    await db.delete(breedFoodInfo);
    await db.delete(breedGrowthData);
    await db.delete(breedCoatColors);
    await db.delete(breedEyeColors);
    await db.delete(breedNoseColors);
    await db.delete(breedGroomingTools);
    await db.delete(breedSimilarMaintenance);
    await db.delete(breedSimilarSize);

    // Process each breed
    let processedCount = 0;
    let skippedCount = 0;
    let updatedMainCount = 0;

    for (const breed of wagwalkingBreeds) {
      const slug = this.normalizeSlug(breed.original_name);
      const breedInfo = breedMap.get(slug);
      
      if (!breedInfo) {
        skippedCount++;
        console.log(`⚠️  Skipping ${breed.original_name} (slug: ${slug}) - not found in database`);
        continue;
      }

      try {
        // Process extended data
        await this.processBreedExtendedData(breed, breedInfo.id);
        
        // Update main breed fields
        await this.updateBreedMainFields(breed, breedInfo.id);
        updatedMainCount++;
        
        processedCount++;
        
        if (processedCount % 100 === 0) {
          console.log(`Processed ${processedCount} breeds...`);
        }
      } catch (error) {
        console.error(`Failed to process ${breed.original_name}:`, error);
        skippedCount++;
      }
    }

    console.log('\n✅ Extended data processing completed!');
    console.log(`- Processed: ${processedCount} breeds`);
    console.log(`- Updated main fields: ${updatedMainCount} breeds`);
    console.log(`- Skipped: ${skippedCount} breeds`);

    // Show summary statistics
    const [foodCount] = await db.select({ count: count() }).from(breedFoodInfo);
    const [growthCount] = await db.select({ count: count() }).from(breedGrowthData);
    const [colorCount] = await db.select({ count: count() }).from(breedCoatColors);
    const [toolCount] = await db.select({ count: count() }).from(breedGroomingTools);
    const [maintenanceCount] = await db.select({ count: count() }).from(breedSimilarMaintenance);
    const [sizeCount] = await db.select({ count: count() }).from(breedSimilarSize);

    console.log('\n📊 Data Summary:');
    console.log(`- Food info records: ${foodCount.count}`);
    console.log(`- Growth data points: ${growthCount.count}`);
    console.log(`- Coat color records: ${colorCount.count}`);
    console.log(`- Grooming tool records: ${toolCount.count}`);
    console.log(`- Similar maintenance records: ${maintenanceCount.count}`);
    console.log(`- Similar size records: ${sizeCount.count}`);
  }
}

async function main() {
  try {
    const processor = new ExtendedDataProcessor();
    await processor.processAll();
    console.log('🎉 All done!');
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { ExtendedDataProcessor };

#!/usr/bin/env tsx
/**
 * TypeScript data analysis and classes for merging dog breed data from multiple sources.
 * 
 * This script analyzes the raw JSONL data from different sources and provides
 * utilities to understand and normalize the data for merging.
 */

import { readFileSync } from 'fs';
import { join } from 'path';
import type { 
  RawBreedData, 
  AKCBreedData, 
  KennelClubUKBreedData, 
  WagWalkingBreedData, 
  GoodDogBreedData, 
  ChewyBreedData,
  DogellBreedData,
  DogtimeBreedData,
  ExtractedBreedData 
} from '../data/source-types';

export class BreedDataExtractor {
  constructor(private dataDir: string = 'data/raw') {}

  /**
   * Load all breeds from a specific source JSONL file
   */
  loadBreeds<T extends RawBreedData>(source: string): T[] {
    const filePath = join(this.dataDir, `${source}.jsonl`);
    
    try {
      const content = readFileSync(filePath, 'utf-8');
      const lines = content.trim().split('\n');
      
      return lines.map((line, index) => {
        try {
          return JSON.parse(line) as T;
        } catch (error) {
          console.error(`Error parsing line ${index + 1} in ${source}.jsonl:`, error);
          throw error;
        }
      });
    } catch (error) {
      console.error(`Error loading ${filePath}:`, error);
      return [];
    }
  }

  /**
   * Extract normalized data from AKC breed
   */
  extractAKCData(breed: AKCBreedData): ExtractedBreedData {
    const traits = breed.fields.traits_all || [];
    const traitMap = new Map(traits.map(t => [t.id, t.score]));
    
    // Extract health tests from health sections
    const healthTests = breed.fields.health_sections?.recommended_tests || [];

    // Extract rich content sections from AKC
    const contentSections: Record<string, string> = {};
    if (breed.fields.description_ld) {
      contentSections.overview = breed.fields.description_ld;
    }
    if (breed.fields['about the breed']) {
      contentSections.about = breed.fields['about the breed'];
    }
    if (breed.fields['key details']) {
      if (breed.fields['key details'].health) {
        contentSections.health = breed.fields['key details'].health;
      }
      if (breed.fields['key details'].nutrition) {
        contentSections.nutrition = breed.fields['key details'].nutrition;
      }
      if (breed.fields['key details'].grooming) {
        contentSections.grooming_guide = breed.fields['key details'].grooming;
      }
      if (breed.fields['key details'].exercise) {
        contentSections.exercise_guide = breed.fields['key details'].exercise;
      }
      if (breed.fields['key details'].training) {
        contentSections.training = breed.fields['key details'].training;
      }
    }

    return {
      source: breed.source,
      original_name: breed.original_name,
      url: breed.url,
      exercise: traitMap.get('energy_level') || undefined,
      shedding: traitMap.get('shedding_level') || undefined,
      grooming: traitMap.get('coat_grooming_frequency') || undefined,
      trainability: traitMap.get('trainability_level') || undefined,
      coat_length: traits.find(t => t.id === 'coat_length')?.selected?.join(','),
      coat_type: traits.find(t => t.id === 'coat_type')?.selected,
      group: breed.fields.group,
      health_tests: healthTests,
      content_sections: contentSections,
      images: breed.images,
      raw_data: breed.fields
    };
  }

  /**
   * Extract normalized data from Kennel Club UK breed
   */
  extractKennelClubUKData(breed: KennelClubUKBreedData): ExtractedBreedData {
    // Map exercise descriptions to numeric values
    const exerciseMap: Record<string, number> = {
      'Up to 30 minutes per day': 1,
      'Up to 1 hour per day': 2,
      'More than 2 hours per day': 4
    };

    // Map grooming descriptions to numeric values
    const groomingMap: Record<string, number> = {
      'Once a week': 1,
      'More than once a week': 3,
      'Every day': 5
    };

    // Map shedding descriptions to numeric values
    const sheddingMap: Record<string, number> = {
      'Yes': 4, // If they specifically mention shedding, it's significant
      'No': 1,  // Non-shedding breeds
    };

    // Parse lifespan to range
    let lifespanRange: [number, number] | undefined;
    if (breed.fields.Lifespan === 'Over 12 years') {
      lifespanRange = [12, 16];
    } else if (breed.fields.Lifespan === 'Over 10 years') {
      lifespanRange = [10, 14];
    }

    // Extract rich content sections from Kennel Club UK
    const contentSections: Record<string, string> = {};
    if (breed.fields.about) {
      contentSections.overview = breed.fields.about;
    }
    if (breed.fields.breed_standard) {
      if (breed.fields.breed_standard['General appearance']) {
        contentSections.appearance = breed.fields.breed_standard['General appearance'];
      }
      if (breed.fields.breed_standard.Temperament) {
        contentSections.temperament = breed.fields.breed_standard.Temperament;
      }
      if (breed.fields.breed_standard.Characteristics) {
        contentSections.characteristics = breed.fields.breed_standard.Characteristics;
      }
    }

    return {
      source: breed.source,
      original_name: breed.original_name,
      url: breed.url,
      exercise: exerciseMap[breed.fields.Exercise],
      shedding: sheddingMap[breed.fields.Sheds],
      grooming: groomingMap[breed.fields.Grooming],
      size_category: breed.fields.Size,
      coat_length: breed.fields['Coat length'],
      lifespan_range: lifespanRange,
      lifespan_description: breed.fields.Lifespan,
      group: breed.fields.group,
      content_sections: contentSections,
      images: breed.images,
      raw_data: breed.fields
    };
  }

  /**
   * Extract normalized data from WagWalking breed
   */
  extractWagWalkingData(breed: WagWalkingBreedData): ExtractedBreedData {
    // Map activity levels to numeric values
    const activityMap: Record<string, number> = {
      'low': 1,
      'medium': 3,
      'high': 5
    };

    // Map brushing frequency to grooming score
    const groomingMap: Record<string, number> = {
      'weekly': 1,
      'daily': 5
    };

    // Parse lifespan range
    let lifespanRange: [number, number] | undefined;
    if (breed.fields.lifespan) {
      const lifespanMatch = breed.fields.lifespan.match(/(\d+)-(\d+)/);
      if (lifespanMatch) {
        lifespanRange = [parseInt(lifespanMatch[1]), parseInt(lifespanMatch[2])];
      }
    }

    // Parse weight ranges for male/female
    let weightRangeMale: [number, number] | undefined;
    let weightRangeFemale: [number, number] | undefined;
    
    if (breed.fields['average size']) {
      const maleWeight = breed.fields['average size'].male?.weight;
      const femaleWeight = breed.fields['average size'].female?.weight;
      
      if (maleWeight) {
        const maleMatch = maleWeight.match(/(\d+)-(\d+)/);
        if (maleMatch) {
          weightRangeMale = [parseInt(maleMatch[1]), parseInt(maleMatch[2])];
        }
      }
      
      if (femaleWeight) {
        const femaleMatch = femaleWeight.match(/(\d+)-(\d+)/);
        if (femaleMatch) {
          weightRangeFemale = [parseInt(femaleMatch[1]), parseInt(femaleMatch[2])];
        }
      }
    }

    // Parse height ranges for male/female  
    let heightRangeMale: [number, number] | undefined;
    let heightRangeFemale: [number, number] | undefined;
    
    if (breed.fields['average size']) {
      const maleHeight = breed.fields['average size'].male?.height;
      const femaleHeight = breed.fields['average size'].female?.height;
      
      if (maleHeight) {
        const maleMatch = maleHeight.match(/(\d+)-(\d+)/);
        if (maleMatch) {
          heightRangeMale = [parseInt(maleMatch[1]), parseInt(maleMatch[2])];
        }
      }
      
      if (femaleHeight) {
        const femaleMatch = femaleHeight.match(/(\d+)-(\d+)/);
        if (femaleMatch) {
          heightRangeFemale = [parseInt(femaleMatch[1]), parseInt(femaleMatch[2])];
        }
      }
    }

    // Parse exercise metrics
    let walkMileage: number | undefined;
    if (breed.fields['rec walk mileage per week']) {
      const mileageMatch = breed.fields['rec walk mileage per week'].match(/(\d+)/);
      if (mileageMatch) {
        walkMileage = parseInt(mileageMatch[1]);
      }
    }

    let activityMinutes: number | undefined;
    if (breed.fields['minutes of activity per day']) {
      const minutesMatch = breed.fields['minutes of activity per day'].match(/(\d+)/);
      if (minutesMatch) {
        activityMinutes = parseInt(minutesMatch[1]);
      }
    }

    // Extract health risks if available (note: not all WagWalking breeds have this field)
    let healthRisks: string[] | undefined;
    const healthRisksField = (breed.fields as Record<string, unknown>)['health risks'];
    if (healthRisksField) {
      healthRisks = Array.isArray(healthRisksField) 
        ? healthRisksField 
        : [String(healthRisksField)];
    }

    // Extract mix relationships
    const mixParents = breed.fields.mix_of || [];

    // Extract rich content sections
    const contentSections: Record<string, string> = {};
    if (breed.fields['breed overview']) {
      contentSections.overview = breed.fields['breed overview'];
    }
    if (breed.fields['key details']) {
      if (breed.fields['key details']['breed history']) {
        contentSections.history = breed.fields['key details']['breed history'];
      }
      if (breed.fields['key details']['breed appearance']) {
        contentSections.appearance = breed.fields['key details']['breed appearance'];
      }
      if (breed.fields['key details']['temperament']) {
        contentSections.temperament = breed.fields['key details']['temperament'];
      }
      if (breed.fields['key details']['activity requirements']) {
        contentSections.activity_requirements = breed.fields['key details']['activity requirements'];
      }
    }

    return {
      source: breed.source,
      original_name: breed.original_name,
      url: breed.url,
      exercise: activityMap[breed.fields['activity level']],
      grooming: groomingMap[breed.fields['brushing frequency']],
      size_weight_range: breed.fields['weight range'],
      weight_range_male: weightRangeMale,
      weight_range_female: weightRangeFemale,
      height_range_male: heightRangeMale,
      height_range_female: heightRangeFemale,
      walk_mileage_per_week: walkMileage,
      activity_minutes_per_day: activityMinutes,
      coat_length: breed.fields['coat length'],
      // NEW: Additional Wagwalking fields
      purpose: breed.fields['purpose'],
      origin_regions: breed.fields['origin regions'],
      coat_texture: breed.fields['coat texture'],
      coat_density: breed.fields['coat density'],
      brushing_frequency: breed.fields['brushing frequency'],
      lifespan_range: lifespanRange,
      lifespan_description: breed.fields.lifespan,
      health_risks: healthRisks,
      mix_parents: mixParents,
      content_sections: contentSections,
      images: breed.images,
      raw_data: breed.fields
    };
  }

  /**
   * Extract normalized data from GoodDog breed
   */
  extractGoodDogData(breed: GoodDogBreedData): ExtractedBreedData {
    const scorecard = breed.fields.scorecard;

    // Parse height from scorecard (e.g., "24-26 inches")
    let heightRangeMale: [number, number] | undefined;
    let heightRangeFemale: [number, number] | undefined;
    
    if (scorecard.height) {
      const heightMatch = scorecard.height.match(/(\d+)-(\d+)/);
      if (heightMatch) {
        // GoodDog typically gives combined ranges, so we use same for both
        heightRangeMale = [parseInt(heightMatch[1]), parseInt(heightMatch[2])];
        heightRangeFemale = [parseInt(heightMatch[1]), parseInt(heightMatch[2])];
      }
    }

    // Parse exercise time to minutes
    let activityMinutes: number | undefined;
    if (scorecard.exercise_time) {
      const minutesMatch = scorecard.exercise_time.match(/(\d+)/);
      if (minutesMatch) {
        activityMinutes = parseInt(minutesMatch[1]);
      }
    }

    return {
      source: breed.source,
      original_name: breed.original_name,
      url: breed.url,
      exercise: scorecard.exercise_needs,
      grooming: scorecard.grooming_needs,
      trainability: scorecard.trainability,
      size_category: scorecard.size,
      height_range_male: heightRangeMale,
      height_range_female: heightRangeFemale,
      activity_minutes_per_day: activityMinutes,
      coat_length: scorecard.coat_length || undefined,
      coat_type: scorecard.coat_type ? [scorecard.coat_type] : undefined,
      lifespan_range: breed.fields.lifespan_years_range,
      health_risks: scorecard.health_issues || undefined,
      images: breed.images,
      raw_data: breed.fields
    };
  }

  /**
   * Extract normalized data from Chewy breed
   */
  extractChewyData(breed: ChewyBreedData): ExtractedBreedData {
    return {
      source: breed.source,
      original_name: breed.original_name,
      url: breed.url,
      images: breed.images,
      raw_data: breed.fields
    };
  }

  /**
   * Extract normalized data from Dogell breed
   */
  extractDogellData(breed: DogellBreedData): ExtractedBreedData {
    const fields = breed.fields;
    
    // Parse exercise level from activity requirement
    let exercise: number | undefined;
    const activityText = fields['activity requirement / exercise need']?.toLowerCase();
    if (activityText?.includes('high') || activityText?.includes('very active')) {
      exercise = 5;
    } else if (activityText?.includes('moderate') || activityText?.includes('average')) {
      exercise = 3;
    } else if (activityText?.includes('low') || activityText?.includes('minimal')) {
      exercise = 1;
    }

    // Parse shedding level
    let shedding: number | undefined;
    const sheddingText = fields['shedding level']?.toLowerCase();
    if (sheddingText?.includes('heavy') || sheddingText?.includes('high')) {
      shedding = 5;
    } else if (sheddingText?.includes('moderate')) {
      shedding = 3;
    } else if (sheddingText?.includes('minimal') || sheddingText?.includes('low')) {
      shedding = 1;
    }

    // Parse grooming requirements
    let grooming: number | undefined;
    const groomingText = fields['grooming requirements']?.toLowerCase();
    if (groomingText?.includes('high') || groomingText?.includes('daily')) {
      grooming = 5;
    } else if (groomingText?.includes('average') || groomingText?.includes('weekly')) {
      grooming = 3;
    } else if (groomingText?.includes('minimal') || groomingText?.includes('effortless')) {
      grooming = 1;
    }

    // Parse trainability from intelligence and training difficulty
    let trainability: number | undefined;
    const intelligenceText = fields['intelligence rating']?.toLowerCase();
    const trainingText = fields['training difficulty']?.toLowerCase();
    if (intelligenceText?.includes('outstanding') || trainingText?.includes('easy')) {
      trainability = 5;
    } else if (intelligenceText?.includes('above average') || trainingText?.includes('moderate')) {
      trainability = 3;
    } else if (intelligenceText?.includes('average') || trainingText?.includes('difficult')) {
      trainability = 2;
    }

    // TODO: Parse physical measurements from weight statistics and height fields
    // const weightText = fields['weight statistics'] || '';
    // const heightText = fields['height'] || '';
    // const avgWeightText = fields['average weight'] || '';
    // const avgHeightText = fields['average height'] || '';

    // Extract lifespan
    let lifespanRange: [number, number] | undefined;
    const lifespanText = fields['average lifespan'];
    if (lifespanText) {
      const match = lifespanText.match(/(\d+)-(\d+)\s*years?/);
      if (match) {
        lifespanRange = [parseInt(match[1]), parseInt(match[2])];
      }
    }

    // Extract health problems
    let healthRisks: string[] | undefined;
    if (fields['health problems']) {
      healthRisks = fields['health problems']
        .split(/[,\n]/)
        .map(risk => risk.trim())
        .filter(risk => risk.length > 0);
    }

    return {
      source: breed.source,
      original_name: breed.original_name,
      url: breed.url,
      exercise,
      shedding,
      grooming,
      trainability,
      size_category: fields['size classification'],
      coat_length: fields['coat characteristics'],
      lifespan_range: lifespanRange,
      lifespan_description: fields['average lifespan'],
      group: fields.group,
      health_risks: healthRisks,
      images: breed.images,
      raw_data: breed.fields
    };
  }

  /**
   * Extract normalized data from DogTime breed
   */
  extractDogtimeData(breed: DogtimeBreedData): ExtractedBreedData {
    const fields = breed.fields;
    
    // DogTime uses 1-6 rating scale, normalize to 1-5
    const normalizeRating = (rating: number): number => {
      if (rating >= 6) return 5;
      if (rating <= 1) return 1;
      return Math.round((rating - 1) * 4 / 5) + 1;
    };

    return {
      source: breed.source,
      original_name: breed.original_name,
      url: breed.url,
      exercise: fields['exercise needs'] ? normalizeRating(fields['exercise needs']) : undefined,
      shedding: fields.shedding ? normalizeRating(fields.shedding) : undefined,
      grooming: fields['easy to groom'] ? 6 - normalizeRating(fields['easy to groom']) : undefined, // Invert scale
      trainability: fields['easy to train'] ? normalizeRating(fields['easy to train']) : undefined,
      size_category: fields['size (rating)'],
      images: breed.images,
      raw_data: breed.fields
    };
  }

  /**
   * Extract data from any breed source
   */
  extractBreedData(breed: RawBreedData): ExtractedBreedData {
    switch (breed.source) {
      case 'akc':
        return this.extractAKCData(breed as AKCBreedData);
      case 'kennelclub_uk':
        return this.extractKennelClubUKData(breed as KennelClubUKBreedData);
      case 'wagwalking':
        return this.extractWagWalkingData(breed as WagWalkingBreedData);
      case 'gooddog':
        return this.extractGoodDogData(breed as GoodDogBreedData);
      case 'chewy':
        return this.extractChewyData(breed as ChewyBreedData);
      case 'dogell':
        return this.extractDogellData(breed as DogellBreedData);
      case 'dogtime':
        return this.extractDogtimeData(breed as DogtimeBreedData);
      default:
        throw new Error(`Unknown source: ${(breed as RawBreedData).source}`);
    }
  }
}

export class DataAnalyzer {
  private extractor: BreedDataExtractor;

  constructor(dataDir: string = 'data/raw') {
    this.extractor = new BreedDataExtractor(dataDir);
  }

  /**
   * Analyze data from a specific source
   */
  analyzeSource(source: string): void {
    console.log(`\n=== Analyzing ${source.toUpperCase()} ===`);
    
    const breeds = this.extractor.loadBreeds(source);
    console.log(`Total breeds: ${breeds.length}`);

    if (breeds.length === 0) return;

    const sample = breeds[0];
    console.log(`Sample breed: ${sample.original_name}`);
    console.log(`URL: ${sample.url}`);
    console.log(`Images: ${sample.images.length}`);

    // Extract and analyze sample
    try {
      const extracted = this.extractor.extractBreedData(sample);
      
      if (extracted.exercise) console.log(`Exercise level: ${extracted.exercise}`);
      if (extracted.grooming) console.log(`Grooming level: ${extracted.grooming}`);
      if (extracted.trainability) console.log(`Trainability: ${extracted.trainability}`);
      if (extracted.size_category) console.log(`Size category: ${extracted.size_category}`);
      if (extracted.weight_range_male) console.log(`Weight (M): ${extracted.weight_range_male[0]}-${extracted.weight_range_male[1]} lbs`);
      if (extracted.weight_range_female) console.log(`Weight (F): ${extracted.weight_range_female[0]}-${extracted.weight_range_female[1]} lbs`);
      if (extracted.height_range_male) console.log(`Height (M): ${extracted.height_range_male[0]}-${extracted.height_range_male[1]} inches`);
      if (extracted.height_range_female) console.log(`Height (F): ${extracted.height_range_female[0]}-${extracted.height_range_female[1]} inches`);
      if (extracted.walk_mileage_per_week) console.log(`Walk mileage/week: ${extracted.walk_mileage_per_week} miles`);
      if (extracted.activity_minutes_per_day) console.log(`Activity minutes/day: ${extracted.activity_minutes_per_day}`);
      if (extracted.coat_length) console.log(`Coat length: ${extracted.coat_length}`);
      if (extracted.lifespan_range) console.log(`Lifespan: ${extracted.lifespan_range[0]}-${extracted.lifespan_range[1]} years`);
      if (extracted.health_risks) console.log(`Health risks: ${extracted.health_risks.length} identified`);
      if (extracted.health_tests) console.log(`Health tests: ${extracted.health_tests.length} recommended`);
      if (extracted.group) console.log(`Group: ${extracted.group}`);
    } catch (error) {
      console.log(`Error extracting sample data: ${error}`);
    }

    // Show sample breed names
    const sampleNames = breeds.slice(0, 10).map(b => b.original_name).sort();
    console.log(`Sample breed names: ${sampleNames.join(', ')}`);
  }

  /**
   * Analyze field mappings across sources
   */
  analyzeFieldMappings(): void {
    console.log('\n=== FIELD MAPPING ANALYSIS ===');

    const sources = ['akc', 'gooddog', 'chewy', 'kennelclub_uk', 'wagwalking', 'dogtime', 'dogell'];
    
    // Exercise/Activity Levels
    console.log('\n--- Exercise/Activity Levels ---');
    sources.forEach(source => {
      const breeds = this.extractor.loadBreeds(source).slice(0, 10);
      const exerciseLevels = breeds
        .map(breed => this.extractor.extractBreedData(breed))
        .map(data => data.exercise)
        .filter(Boolean);
      
      if (exerciseLevels.length > 0) {
        console.log(`${source.toUpperCase()} Exercise levels: ${exerciseLevels.join(', ')}`);
      }
    });

    // Grooming Levels  
    console.log('\n--- Grooming Levels ---');
    sources.forEach(source => {
      const breeds = this.extractor.loadBreeds(source).slice(0, 10);
      const groomingLevels = breeds
        .map(breed => this.extractor.extractBreedData(breed))
        .map(data => data.grooming)
        .filter(Boolean);
      
      if (groomingLevels.length > 0) {
        console.log(`${source.toUpperCase()} Grooming levels: ${groomingLevels.join(', ')}`);
      }
    });

    // Size Categories
    console.log('\n--- Size Categories ---');
    sources.forEach(source => {
      const breeds = this.extractor.loadBreeds(source).slice(0, 20);
      const sizes = new Set(breeds
        .map(breed => this.extractor.extractBreedData(breed))
        .map(data => data.size_category || data.size_weight_range)
        .filter(Boolean));
      
      if (sizes.size > 0) {
        console.log(`${source.toUpperCase()} Sizes: ${Array.from(sizes).join(', ')}`);
      }
    });

    // Coat Lengths
    console.log('\n--- Coat Length Categories ---');
    sources.forEach(source => {
      const breeds = this.extractor.loadBreeds(source).slice(0, 20);
      const coatLengths = new Set(breeds
        .map(breed => this.extractor.extractBreedData(breed))
        .map(data => data.coat_length)
        .filter(Boolean));
      
      if (coatLengths.size > 0) {
        console.log(`${source.toUpperCase()} Coat lengths: ${Array.from(coatLengths).join(', ')}`);
      }
    });

    // Lifespan Categories
    console.log('\n--- Lifespan Categories ---');
    sources.forEach(source => {
      const breeds = this.extractor.loadBreeds(source).slice(0, 20);
      const lifespans = new Set(breeds
        .map(breed => this.extractor.extractBreedData(breed))
        .map(data => data.lifespan_range ? `[${data.lifespan_range[0]}, ${data.lifespan_range[1]}]` : data.lifespan_description)
        .filter(Boolean));
      
      if (lifespans.size > 0) {
        console.log(`${source.toUpperCase()} Lifespans: ${Array.from(lifespans).join(', ')}`);
      }
    });

    // Physical Measurements
    console.log('\n--- Physical Measurements ---');
    sources.forEach(source => {
      const breeds = this.extractor.loadBreeds(source).slice(0, 10);
      const extractedData = breeds.map(breed => this.extractor.extractBreedData(breed));
      
      const weights = extractedData
        .filter(data => data.weight_range_male || data.weight_range_female)
        .slice(0, 3)
        .map(data => {
          const male = data.weight_range_male ? `M:${data.weight_range_male[0]}-${data.weight_range_male[1]}` : '';
          const female = data.weight_range_female ? `F:${data.weight_range_female[0]}-${data.weight_range_female[1]}` : '';
          return [male, female].filter(Boolean).join(' ');
        });
      
      if (weights.length > 0) {
        console.log(`${source.toUpperCase()} Weight ranges: ${weights.join(', ')}`);
      }
    });

    // Exercise Metrics
    console.log('\n--- Exercise Metrics ---');
    sources.forEach(source => {
      const breeds = this.extractor.loadBreeds(source).slice(0, 10);
      const extractedData = breeds.map(breed => this.extractor.extractBreedData(breed));
      
      const walkMileage = extractedData
        .map(data => data.walk_mileage_per_week)
        .filter(Boolean)
        .slice(0, 5);
      
      const activityMinutes = extractedData
        .map(data => data.activity_minutes_per_day)
        .filter(Boolean)
        .slice(0, 5);
      
      if (walkMileage.length > 0) {
        console.log(`${source.toUpperCase()} Walk mileage/week: ${walkMileage.join(', ')} miles`);
      }
      
      if (activityMinutes.length > 0) {
        console.log(`${source.toUpperCase()} Activity minutes/day: ${activityMinutes.join(', ')}`);
      }
    });

    // Health Information
    console.log('\n--- Health Information ---');
    sources.forEach(source => {
      const breeds = this.extractor.loadBreeds(source).slice(0, 10);
      const extractedData = breeds.map(breed => this.extractor.extractBreedData(breed));
      
      const healthRisksCount = extractedData
        .map(data => data.health_risks?.length || 0)
        .filter(count => count > 0);
      
      const healthTestsCount = extractedData
        .map(data => data.health_tests?.length || 0)
        .filter(count => count > 0);
      
      if (healthRisksCount.length > 0) {
        console.log(`${source.toUpperCase()} Health risks per breed: ${healthRisksCount.join(', ')}`);
      }
      
      if (healthTestsCount.length > 0) {
        console.log(`${source.toUpperCase()} Health tests per breed: ${healthTestsCount.join(', ')}`);
      }
    });
  }

  /**
   * Run complete analysis
   */
  analyzeAll(): void {
    console.log('=== DOG BREED DATA ANALYSIS ===');

    const sources = ['akc', 'chewy', 'gooddog', 'kennelclub_uk', 'wagwalking'];
    
    sources.forEach(source => {
      this.analyzeSource(source);
    });

    console.log('\n=== SUMMARY ===');
    let totalBreeds = 0;
    sources.forEach(source => {
      const breeds = this.extractor.loadBreeds(source);
      totalBreeds += breeds.length;
      console.log(`${source}: ${breeds.length} breeds`);
    });
    console.log(`Total across all sources: ${totalBreeds}`);

    this.analyzeFieldMappings();
  }
}

// Main execution when run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const analyzer = new DataAnalyzer();
  analyzer.analyzeAll();
}

#!/usr/bin/env tsx
/**
 * Combines all source data into the central breeds table
 * Uses name matching and conflict resolution to create canonical breed records
 */

import { readFileSync } from 'fs';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import { eq, sql } from 'drizzle-orm';
import { 
  newBreeds,
  breedMappings,
  akcBreeds, 
  gooddogBreeds, 
  wagwalkingBreeds, 
  kennelclubukBreeds, 
  chewyBreeds, 
  dogellBreeds, 
  dogtimeBreeds,
  newHealthRisks,
  newBreedAliases,
  newConflictResolutions,
  newBreedRelationships
} from '../db/new-schema.js';

const db = drizzle(new Database('data/breeds.db'));

// Load aliases/overrides for name resolution
const aliasOverrides = JSON.parse(readFileSync('data/aliases.overrides.json', 'utf-8'));

interface SourceBreedData {
  id: number;
  source: string;
  original_name: string;
  source_url: string;
  [key: string]: any;
}

interface ConflictValue {
  value: any;
  source: string;
  confidence: number;
}

interface CombinedBreedData {
  canonical_name: string;
  slug: string;
  exercise?: number;
  shedding?: number;
  grooming?: number;
  trainability?: number;
  size?: string;
  coat_length?: string;
  weight_male_min?: number;
  weight_male_max?: number;
  weight_female_min?: number;
  weight_female_max?: number;
  height_male_min?: number;
  height_male_max?: number;
  height_female_min?: number;
  height_female_max?: number;
  life_expectancy_min?: number;
  life_expectancy_max?: number;
  breed_group?: string;
  purpose?: string;
  origin_regions?: string;
  walk_mileage_per_week?: number;
  activity_minutes_per_day?: number;
  coat_texture?: string;
  coat_density?: string;
  brushing_frequency?: string;
  images: string[];
  source_count: number;
  confidence_score: number;
  needs_review: boolean;
  is_mixed_breed?: boolean;
  parent_breed_1?: string | null;
  parent_breed_2?: string | null;
  parent_breed_confidence?: number | null;
  
  // Comprehensive rating fields from Dogell and other sources
  energy_level?: number;
  shedding_level?: number;
  grooming_frequency?: number;
  trainability_level?: number;
  barking_level?: number;
  drooling_level?: number;
  affectionate_with_family?: number;
  good_with_young_children?: number;
  good_with_other_dogs?: number;
  openness_to_strangers?: number;
  playfulness_level?: number;
  watchdog_protective_nature?: number;
  adaptability_level?: number;
  mental_stimulation_needs?: number;
  intelligence_level?: number;
  apartment_adaptability?: number;
  social_needs?: number;
  general_health?: number;
  good_for_novice_owners?: number;
  sensitivity_level?: number;
  affection_level?: number;
  alone_time_tolerance?: number;
  availability?: number;
  bite_strength?: number;
  cat_friendly?: number;
  impulse_to_wander_or_roam?: number;
  mouthing_tendency?: number;
  obesity_tendency?: number;
  pet_compatibility?: number;
  prey_drive?: number;
  senior_citizens_friendly?: number;
  sleeping_need?: number;
  territorial_protection?: number;
  user_ratings?: number;
  allergy_friendliness?: boolean;
  draft_work_capability?: boolean;
  maritime_work_ability?: boolean;
  military_service_background?: boolean;
  office_friendly?: boolean;
  scent_detection_ability?: boolean;
  search_rescue_potential?: boolean;
  service_dog_capability?: boolean;
  therapy_work_suitability?: boolean;
}

// Source priority for conflict resolution (higher = more trusted)
const sourcePriority = {
  akc: 10,        // Highest priority - official kennel club
  kennelclub_uk: 9, // UK Kennel Club
  gooddog: 8,     // Professional breeding site
  wagwalking: 7,  // Comprehensive breed info
  dogtime: 6,     // Good rating system
  dogell: 5,      // Detailed but sometimes inconsistent
  chewy: 4        // Commercial, less reliable for traits
};

// Extract mix breed information from source data
function extractMixBreedInfo(breed: SourceBreedData): { 
  isMixed: boolean, 
  parentBreeds: string[], 
  confidence: number,
  source: string 
} | null {
  const source = breed.source;
  
  switch (source) {
    case 'wagwalking':
      if (breed.mix_of) {
        try {
          // WagWalking stores mix info as JSON array
          let mixData: any;
          if (typeof breed.mix_of === 'string') {
            mixData = JSON.parse(breed.mix_of);
          } else {
            mixData = breed.mix_of;
          }
          
          if (Array.isArray(mixData) && mixData.length >= 2) {
            const parents = mixData
              .filter(parent => parent.name && parent.name.trim())
              .map(parent => parent.name.trim())
              .slice(0, 2); // Take first 2 parents
            
            if (parents.length >= 2) {
              return {
                isMixed: true,
                parentBreeds: parents,
                confidence: 0.9,
                source: 'wagwalking'
              };
            }
          }
        } catch (e) {
          // Fallback to string parsing if JSON parsing fails
          const mixText = breed.mix_of.toString().trim();
          if (mixText && mixText.toLowerCase() !== 'no' && mixText.toLowerCase() !== 'n/a' && mixText !== '[]') {
            const parents = mixText
              .split(/\s+and\s+|\s*\+\s*|\s*x\s*|\s*\/\s*/i)
              .map((p: string) => p.trim())
              .filter((p: string) => p.length > 0);
            
            if (parents.length >= 2) {
              return {
                isMixed: true,
                parentBreeds: parents.slice(0, 2),
                confidence: 0.8,
                source: 'wagwalking'
              };
            }
          }
        }
      }
      break;
      
    case 'dogell':
      if (breed.parent_breeds) {
        // Dogell stores parent breeds information
        const parentText = breed.parent_breeds.toString().trim();
        if (parentText && parentText.toLowerCase() !== 'no' && parentText.toLowerCase() !== 'n/a') {
          const parents = parentText
            .split(/\s*,\s*|\s+and\s+|\s*\+\s*|\s*x\s*|\s*\/\s*/i)
            .map((p: string) => p.trim())
            .filter((p: string) => p.length > 0);
          
          if (parents.length >= 2) {
            return {
              isMixed: true,
              parentBreeds: parents.slice(0, 2),
              confidence: 0.8,
              source: 'dogell'
            };
          }
        }
      }
      break;
  }
  
  // Check if breed name suggests it's a mix
  const name = breed.original_name.toLowerCase();
  if (name.includes('doodle') || name.includes('poo') || name.includes('mix') || 
      name.includes('cross') || name.includes('hybrid')) {
    return {
      isMixed: true,
      parentBreeds: [], // Will try to infer from name
      confidence: 0.6,
      source: 'name_inference'
    };
  }
  
  return null;
}

// Infer parent breeds from mix breed name
function inferParentBreedsFromName(breedName: string): string[] {
  const name = breedName.toLowerCase();
  const parents: string[] = [];
  
  // Common patterns for mix breed names
  if (name.includes('doodle')) {
    parents.push('Poodle');
    // Try to extract the first part
    const firstPart = name.replace('doodle', '').trim();
    if (firstPart) {
      parents.unshift(capitalizeBreedName(firstPart));
    }
  } else if (name.endsWith('poo')) {
    parents.push('Poodle');
    const firstPart = name.replace(/poo$/, '').trim();
    if (firstPart) {
      parents.unshift(capitalizeBreedName(firstPart));
    }
  }
  // Add more patterns as needed
  
  return parents;
}

function capitalizeBreedName(name: string): string {
  return name.split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

// Resolve mix breed duplicates based on parent breed combinations
function resolveMixBreedDuplicates(breeds: SourceBreedData[]): SourceBreedData[] {
  // Group breeds by their parent combination (normalized)
  const parentGroups = new Map<string, SourceBreedData[]>();
  
  for (const breed of breeds) {
    const mixInfo = extractMixBreedInfo(breed);
    if (mixInfo?.isMixed && mixInfo.parentBreeds.length >= 2) {
      // Create normalized parent combination (alphabetically sorted)
      const parentCombo = mixInfo.parentBreeds
        .slice(0, 2)
        .sort()
        .join(' + ');
      
      if (!parentGroups.has(parentCombo)) {
        parentGroups.set(parentCombo, []);
      }
      parentGroups.get(parentCombo)!.push(breed);
    }
  }
  
  // Resolve duplicates within each parent group
  const resolvedBreeds: SourceBreedData[] = [];
  const breedsToKeep = new Set<SourceBreedData>();
  
  for (const [parentCombo, groupBreeds] of parentGroups) {
    if (groupBreeds.length > 1) {
      // Check if group has size-based differences
      const hasSizeVariants = groupBreeds.some(b => 
        /\b(mini|toy|giant|standard|miniature|petite)\b/i.test(b.original_name)
      );
      
      if (hasSizeVariants) {
        // Keep all size variants separate
        groupBreeds.forEach(b => breedsToKeep.add(b));
      } else {
        // Merge duplicates - choose best name
        const bestBreed = groupBreeds.reduce((best, current) => {
          // Prefer names without + or X separators
          const bestHasSeparator = /[+xX]/.test(best.original_name);
          const currentHasSeparator = /[+xX]/.test(current.original_name);
          
          if (bestHasSeparator && !currentHasSeparator) return current;
          if (!bestHasSeparator && currentHasSeparator) return best;
          
          // Then prefer more sources
          if (current.source_count && best.source_count) {
            if (current.source_count !== best.source_count) {
              return current.source_count > best.source_count ? current : best;
            }
          }
          
          // Then prefer shorter names
          if (current.original_name.length !== best.original_name.length) {
            return current.original_name.length < best.original_name.length ? current : best;
          }
          
          // Finally, alphabetical
          return current.original_name < best.original_name ? current : best;
        });
        
        breedsToKeep.add(bestBreed);
        console.log(`🔗 Merging mix breed duplicates for ${parentCombo}: keeping "${bestBreed.original_name}", merging ${groupBreeds.length - 1} others`);
      }
    } else {
      // Single breed in group, keep it
      breedsToKeep.add(groupBreeds[0]);
    }
  }
  
  // Return all breeds, but mark duplicates for exclusion
  return breeds.filter(breed => {
    const mixInfo = extractMixBreedInfo(breed);
    if (mixInfo?.isMixed && mixInfo.parentBreeds.length >= 2) {
      return breedsToKeep.has(breed);
    }
    return true; // Keep all non-mix breeds
  });
}

// Normalization maps for standardizing values
const sizeMap = {
  'toy': 'toy',
  'small': 'small', 
  'small to medium': 'small',
  'small-medium': 'small',
  'medium': 'medium',
  'medium/large': 'medium',
  'medium-large': 'medium',
  'large': 'large',
  'large/extra large': 'large',
  'large-extra large': 'large',
  'extra large': 'giant',
  'giant': 'giant'
};

const coatLengthMap = {
  'hairless': 'hairless',
  'short': 'short',
  'medium': 'medium', 
  'long': 'long',
  'double': 'double'
};

function normalizeBreedName(name: string): string {
  // Apply manual overrides first
  const override = aliasOverrides[name.toLowerCase()];
  if (override) return override;
  
  let normalized = name.trim();
  
  // Handle size variants - convert different formats to standard format
  // "Poodle (Miniature)" -> "Miniature Poodle"
  // "Poodle (Standard)" -> "Standard Poodle" 
  // "Poodle (Toy)" -> "Toy Poodle"
  const sizeParenthesesMatch = normalized.match(/^(.+?)\s*\((\w+)\)$/);
  if (sizeParenthesesMatch) {
    const [, breedName, size] = sizeParenthesesMatch;
    const sizeWords = ['toy', 'miniature', 'mini', 'standard', 'giant', 'large', 'medium', 'small'];
    if (sizeWords.includes(size.toLowerCase())) {
      normalized = `${size} ${breedName}`.trim();
    } else {
        // Handle other parentheses patterns like "Setter (Irish)" -> "Irish Setter"
      normalized = `${size} ${breedName}`.trim();
    }
  }
  
  // Handle specific breed naming patterns
  // Belgian Shepherd Dog variants: "Belgian Shepherd Dog (Malinois)" -> "Belgian Malinois"
  normalized = normalized.replace(/^Belgian Shepherd Dog \(([^)]+)\)$/i, 'Belgian $1');
  
  // Spaniel variants: "Spaniel (American Cocker)" -> "American Cocker Spaniel"
  normalized = normalized.replace(/^Spaniel \(([^)]+)\)$/i, '$1 Spaniel');
  
  // Retriever variants: "Retriever (Chesapeake Bay)" -> "Chesapeake Bay Retriever"
  normalized = normalized.replace(/^Retriever \(([^)]+)\)$/i, '$1 Retriever');
  
  // Remove redundant breed descriptors in parentheses
  normalized = normalized.replace(/^Brittany \(Spaniel\)$/i, 'Brittany');
  normalized = normalized.replace(/^Bulldog \(English Bulldog\)$/i, 'English Bulldog');
  
  // Normalize "&" vs "and" for consistency
  normalized = normalized.replace(/\s+&\s+/g, ' and ');
  
  // Remove (Imp) designation from UK Kennel Club imports
  normalized = normalized.replace(/\s*\(Imp\)\s*$/i, '');
  
  // Remove common breed suffixes that don't distinguish breeds
  normalized = normalized
    .replace(/\s+dog$/i, '') // Remove "Dog" suffix
    .replace(/\s+breed$/i, '') // Remove "Breed" suffix
    .replace(/s$/i, ''); // Remove plural "s" suffix (Dachshunds -> Dachshund, etc.)
  
  // Handle spelling variations and accent marks
  normalized = normalized
    .replace(/^Xoloitzcuintli$/i, 'Xoloitzcuintle') // Standardize spelling
    .replace(/^Xoloitzuintli$/i, 'Xoloitzcuintle') // Standardize spelling
    .replace(/Vendéen/g, 'Vendeen'); // Remove accent marks
  
  // Specific spelling/regional merges from top 10 duplicate analysis
  normalized = normalized
    // Wirehaired Pointing Griffon variations
    .replace(/^Wirehaired Pointing Griffiondor$/i, 'Wirehaired Pointing Griffondor')
    // Appenzeller plural variation
    .replace(/^Appenzeller Sennenhunde$/i, 'Appenzeller Sennenhund')
    // Schillerstovare accent variation
    .replace(/^Schillerstövare$/i, 'Schillerstovare')
    // Great vs Greater Swiss Mountain Dog
    .replace(/^Great Swiss Mountain Dog$/i, 'Greater Swiss Mountain Dog')
    // Schnauzer misspelling
    .replace(/^Giant Wire Hair Snauzer$/i, 'Giant Wire Hair Schnauzer')
    // Mastin accent marks
    .replace(/^Gran Mastín de Borínquen$/i, 'Gran Mastin de Borinquen')
    // Sheepadoodle vs Shepadoodle
    .replace(/^Shepadoodle$/i, 'Sheepadoodle')
  
  // Additional requested merges
  normalized = normalized
    // Posavac Hound - choose Posavac spelling
    .replace(/^Posavaz Hound$/i, 'Posavac Hound')
    // Lowchen - choose non-umlaut version
    .replace(/^Löwchen$/i, 'Lowchen')
    // Siberian Husky - choose the 'y' spelling
    .replace(/^Siberian Huskie$/i, 'Siberian Husky');
  
  // Handle specific breed consolidations
  // Xoloitzcuintle variants
  normalized = normalized
    .replace(/^Xoloitzcuintle \(Mex Hairless\) Int$/i, 'Xoloitzcuintle') // International = Standard
    .replace(/^Xoloitzcuintle \(Mex Hairless\) Min$/i, 'Miniature Xoloitzcuintle') 
    .replace(/^Xoloitzcuintle \(Mex Hairless\) Std$/i, 'Xoloitzcuintle'); // Standard = base
  
  // Munsterlander variants (all become either Small or Large)
  normalized = normalized
    .replace(/^Small Munsterlander.*$/i, 'Small Munsterlander') // Remove (Imp) and other suffixes
    .replace(/^Munsterlander$/i, 'Large Munsterlander') // Base Munsterlander becomes Large
    .replace(/^Large Munsterlander.*$/i, 'Large Munsterlander'); // Standardize Large variants
  
  // Poodle consolidations
  normalized = normalized
    .replace(/^Poodle \(Standard\)$/i, 'Poodle') // Standard poodle becomes base Poodle
    .replace(/^Poodle \(Miniature\)$/i, 'Miniature Poodle'); // Miniature gets prefix
  
  // Handle parentheses patterns: move content to front for specific breeds
  // German Spitz (Klein) -> Klein German Spitz
  normalized = normalized
    .replace(/^German Spitz \(([^)]+)\)$/i, '$1 German Spitz')
    .replace(/^Indian Spitz \(([^)]+)\)$/i, '$1 Indian Spitz')
    .replace(/^Pyrenean Sheepdog \(([^)]+)\)$/i, '$1 Pyrenean Sheepdog')
    .replace(/^Dachshund \(([^)]+)\)$/i, '$1 Dachshund')
    .replace(/^Collie \(([^)]+)\)$/i, '$1 Collie');
  
  // Chihuahua special case: merge smooth coat with base
  normalized = normalized
    .replace(/^Chihuahua \(Smooth Coat\)$/i, 'Chihuahua'); // Merge smooth coat into base
    
  // Note: Not fixing "pointerpoodle" etc. as these are legitimate mixed breed names
    
  // Handle mixed breed naming - designer breeds should be separate
  // Don't group "Golden Retriever" and "Golden Retriever Mix" together
  if (normalized.toLowerCase().includes('mix') || 
      normalized.toLowerCase().includes('cross') ||
      normalized.toLowerCase().includes('hybrid')) {
    // Keep these separate - add mix identifier to avoid grouping with purebreds
    normalized = normalized + ' (mixed)';
  }
  
  // Standard normalization
  return normalized
    .replace(/\s+/g, ' ')         // Normalize whitespace
    .trim()
    .toLowerCase();
}

function createSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

function parseWeightRange(weightStr: string): { min: number; max: number } | null {
  if (!weightStr) return null;
  
  // Handle ranges like "50-65 lbs", "7-10 pounds", "55-70 lbs"
  const match = weightStr.match(/(\d+)\s*[-–to]\s*(\d+)/);
  if (match) {
    return { min: parseInt(match[1]), max: parseInt(match[2]) };
  }
  
  // Handle single values like "65 lbs"
  const singleMatch = weightStr.match(/(\d+)/);
  if (singleMatch) {
    const weight = parseInt(singleMatch[1]);
    return { min: weight, max: weight };
  }
  
  return null;
}

function parseHeightRange(heightStr: string): { min: number; max: number } | null {
  if (!heightStr) return null;
  
  // Handle ranges like "24-27\"", "9-11 inches"
  const match = heightStr.match(/(\d+)\s*[-–to]\s*(\d+)/);
  if (match) {
    return { min: parseInt(match[1]), max: parseInt(match[2]) };
  }
  
  // Handle single values
  const singleMatch = heightStr.match(/(\d+)/);
  if (singleMatch) {
    const height = parseInt(singleMatch[1]);
    return { min: height, max: height };
  }
  
  return null;
}

function parseLifespanRange(lifespanStr: string): { min: number; max: number } | null {
  if (!lifespanStr) return null;
  
  // Handle ranges like "10-14 yrs", "12-16 years"
  const match = lifespanStr.match(/(\d+)\s*[-–to]\s*(\d+)/);
  if (match) {
    return { min: parseInt(match[1]), max: parseInt(match[2]) };
  }
  
  return null;
}

function normalizeRating(value: any, scale: 'text' | '1-5' = '1-5'): number | null {
  if (value === null || value === undefined) return null;
  
  if (typeof value === 'number') {
    // Ensure it's in 1-5 range
    if (value >= 1 && value <= 5) return value;
    if (value === 0) return 1; // Some sources use 0, convert to 1
    return null;
  }
  
  if (typeof value === 'string') {
    const lower = value.toLowerCase();
    
    // Text to number mappings
    const textMap: Record<string, number> = {
      'minimal': 1, 'very low': 1, 'low': 2, 'minimal maintenance': 1,
      'moderate': 3, 'medium': 3, 'average': 3,
      'high': 4, 'daily': 5, 'very high': 5, 'maximum': 5
    };
    
    if (textMap[lower]) return textMap[lower];
    
    // Try to extract number from string
    const numMatch = lower.match(/(\d+)/);
    if (numMatch) {
      const num = parseInt(numMatch[1]);
      if (num >= 1 && num <= 5) return num;
    }
  }
  
  return null;
}

function resolveConflicts<T>(values: ConflictValue[], fieldName: string): T | undefined {
  if (values.length === 0) return undefined;
  if (values.length === 1) return values[0].value;
  
  // Weight values by source priority and confidence
  const weightedValues = values.map(v => ({
    ...v,
    weight: (sourcePriority[v.source as keyof typeof sourcePriority] || 1) * v.confidence
  }));
  
  // For numeric values, use weighted average
  if (typeof values[0].value === 'number') {
    const totalWeight = weightedValues.reduce((sum, v) => sum + v.weight, 0);
    const weightedSum = weightedValues.reduce((sum, v) => sum + (v.value * v.weight), 0);
    return Math.round(weightedSum / totalWeight) as T;
  }
  
  // For non-numeric values, use highest weighted value
  weightedValues.sort((a, b) => b.weight - a.weight);
  return weightedValues[0].value;
}

async function getAllSourceBreeds(): Promise<SourceBreedData[]> {
  const sources: SourceBreedData[] = [];
  
  // Use raw SQL for now since the schema is complex
  const sqlite = new Database('data/breeds.db');
  
  try {
    const akc = sqlite.prepare("SELECT *, 'akc' as source FROM akc_breeds").all() as SourceBreedData[];
    const gooddog = sqlite.prepare("SELECT *, 'gooddog' as source FROM gooddog_breeds").all() as SourceBreedData[];
    const wagwalking = sqlite.prepare("SELECT *, 'wagwalking' as source FROM wagwalking_breeds").all() as SourceBreedData[];
    const kennelclubuk = sqlite.prepare("SELECT *, 'kennelclub_uk' as source FROM kennelclubuk_breeds").all() as SourceBreedData[];
    const chewy = sqlite.prepare("SELECT *, 'chewy' as source FROM chewy_breeds").all() as SourceBreedData[];
    const dogell = sqlite.prepare("SELECT *, 'dogell' as source FROM dogell_breeds").all() as SourceBreedData[];
    const dogtime = sqlite.prepare("SELECT *, 'dogtime' as source FROM dogtime_breeds").all() as SourceBreedData[];
    
    sources.push(...akc, ...gooddog, ...wagwalking, ...kennelclubuk, ...chewy, ...dogell, ...dogtime);
  } finally {
    sqlite.close();
  }
  
  return sources;
}

function groupBreedsByName(sourceBreeds: SourceBreedData[]): Map<string, SourceBreedData[]> {
  const groups = new Map<string, SourceBreedData[]>();
  
  for (const breed of sourceBreeds) {
    const normalizedName = normalizeBreedName(breed.original_name);
    
    if (!groups.has(normalizedName)) {
      groups.set(normalizedName, []);
    }
    groups.get(normalizedName)!.push(breed);
  }
  
  return groups;
}

function extractTraitData(breed: SourceBreedData): Record<string, ConflictValue> {
  const traits: Record<string, ConflictValue> = {};
  const confidence = sourcePriority[breed.source as keyof typeof sourcePriority] / 10;
  
  switch (breed.source) {
    case 'akc':
      if (breed.energy_level) traits.exercise = { value: normalizeRating(breed.energy_level), source: breed.source, confidence };
      if (breed.shedding_level) traits.shedding = { value: normalizeRating(breed.shedding_level), source: breed.source, confidence };
      if (breed.coat_grooming_frequency) traits.grooming = { value: normalizeRating(breed.coat_grooming_frequency), source: breed.source, confidence };
      if (breed.trainability_level) traits.trainability = { value: normalizeRating(breed.trainability_level), source: breed.source, confidence };
      break;
      
    case 'gooddog':
      if (breed.exercise_needs) traits.exercise = { value: normalizeRating(breed.exercise_needs), source: breed.source, confidence };
      if (breed.grooming_needs) traits.grooming = { value: normalizeRating(breed.grooming_needs), source: breed.source, confidence };
      if (breed.trainability) traits.trainability = { value: normalizeRating(breed.trainability), source: breed.source, confidence };
      // GoodDog doesn't have explicit shedding, but we can infer from grooming needs
      break;
      
    case 'wagwalking':
      // WagWalking uses text descriptions, try to normalize
      if (breed.activity_level) traits.exercise = { value: normalizeRating(breed.activity_level, 'text'), source: breed.source, confidence };
      if (breed.brushing_frequency) {
        const groomingScore = breed.brushing_frequency === 'daily' ? 5 : 
                             breed.brushing_frequency === 'weekly' ? 3 : 2;
        traits.grooming = { value: groomingScore, source: breed.source, confidence };
      }
      break;
      
    case 'dogtime':
      if (breed.exercise_needs) traits.exercise = { value: normalizeRating(breed.exercise_needs), source: breed.source, confidence };
      if (breed.shedding) traits.shedding = { value: normalizeRating(breed.shedding), source: breed.source, confidence };
      if (breed.easy_to_groom) traits.grooming = { value: 6 - normalizeRating(breed.easy_to_groom)!, source: breed.source, confidence }; // Invert: easy to groom = low grooming needs
      if (breed.trainability) traits.trainability = { value: normalizeRating(breed.trainability), source: breed.source, confidence };
      break;
      
    case 'dogell':
      // Dogell now provides direct numeric ratings (1-5) from star extraction via new database columns
      if (breed.energy_rating_rating) traits.exercise = { value: normalizeRating(breed.energy_rating_rating), source: breed.source, confidence };
      if (breed.shedding_level_rating) traits.shedding = { value: normalizeRating(breed.shedding_level_rating), source: breed.source, confidence };
      if (breed.grooming_requirements_rating) traits.grooming = { value: normalizeRating(breed.grooming_requirements_rating), source: breed.source, confidence };
      if (breed.training_difficulty_rating) traits.trainability = { value: normalizeRating(breed.training_difficulty_rating), source: breed.source, confidence };
      
      // Fallback to text fields if numeric ratings aren't available (for older data)
      if (!traits.exercise && breed.energy_rating) traits.exercise = { value: normalizeRating(breed.energy_rating, 'text'), source: breed.source, confidence };
      if (!traits.shedding && breed.shedding_level) traits.shedding = { value: normalizeRating(breed.shedding_level, 'text'), source: breed.source, confidence };
      if (!traits.grooming && breed.grooming_requirements) traits.grooming = { value: normalizeRating(breed.grooming_requirements, 'text'), source: breed.source, confidence };
      if (!traits.trainability && breed.training_difficulty) {
        // Invert training difficulty to get trainability
        const difficulty = normalizeRating(breed.training_difficulty, 'text');
        if (difficulty) traits.trainability = { value: 6 - difficulty, source: breed.source, confidence };
      }
      break;
  }
  
  return traits;
}

function extractPhysicalData(breed: SourceBreedData): Record<string, ConflictValue> {
  const physical: Record<string, ConflictValue> = {};
  const confidence = sourcePriority[breed.source as keyof typeof sourcePriority] / 10;
  
  // Size extraction
  if (breed.size && typeof breed.size === 'string') {
    const sizeKey = breed.size.toLowerCase() as keyof typeof sizeMap;
    if (sizeKey in sizeMap) {
      physical.size = { value: sizeMap[sizeKey], source: breed.source, confidence };
    }
  }
  
  // Weight ranges
  if (breed.male_weight && typeof breed.male_weight === 'string') {
    const range = parseWeightRange(breed.male_weight);
    if (range) {
      physical.weight_male_min = { value: range.min, source: breed.source, confidence };
      physical.weight_male_max = { value: range.max, source: breed.source, confidence };
    }
  }
  
  if (breed.female_weight && typeof breed.female_weight === 'string') {
    const range = parseWeightRange(breed.female_weight);
    if (range) {
      physical.weight_female_min = { value: range.min, source: breed.source, confidence };
      physical.weight_female_max = { value: range.max, source: breed.source, confidence };
    }
  }
  
  // Height ranges
  if (breed.male_height && typeof breed.male_height === 'string') {
    const range = parseHeightRange(breed.male_height);
    if (range) {
      physical.height_male_min = { value: range.min, source: breed.source, confidence };
      physical.height_male_max = { value: range.max, source: breed.source, confidence };
    }
  }
  
  if (breed.female_height && typeof breed.female_height === 'string') {
    const range = parseHeightRange(breed.female_height);
    if (range) {
      physical.height_female_min = { value: range.min, source: breed.source, confidence };
      physical.height_female_max = { value: range.max, source: breed.source, confidence };
    }
  }
  
  // Lifespan
  if (breed.lifespan && typeof breed.lifespan === 'string') {
    const range = parseLifespanRange(breed.lifespan);
    if (range) {
      physical.life_expectancy_min = { value: range.min, source: breed.source, confidence };
      physical.life_expectancy_max = { value: range.max, source: breed.source, confidence };
    }
  } else if (breed.lifespan_years_min && breed.lifespan_years_max) {
    physical.life_expectancy_min = { value: breed.lifespan_years_min, source: breed.source, confidence };
    physical.life_expectancy_max = { value: breed.lifespan_years_max, source: breed.source, confidence };
  }
  
  // Coat information
  if (breed.coat_length && typeof breed.coat_length === 'string') {
    const coatKey = breed.coat_length.toLowerCase() as keyof typeof coatLengthMap;
    if (coatKey in coatLengthMap) {
      physical.coat_length = { value: coatLengthMap[coatKey], source: breed.source, confidence };
    }
  }
  
  return physical;
}

function extractComprehensiveRatings(breeds: SourceBreedData[]): Record<string, number | boolean | null> {
  const ratings: Record<string, number | boolean | null> = {};
  
  // Get the highest priority source that has rating data (Dogell is priority 5, but has the comprehensive ratings)
  const dogellBreed = breeds.find(b => b.source === 'dogell');
  
  // console.log(`[DEBUG] Looking for Dogell breed in:`, breeds.map(b => `${b.source}:${b.original_name}`));
  // console.log(`[DEBUG] Found Dogell breed:`, dogellBreed ? `${dogellBreed.source}:${dogellBreed.original_name}` : 'NONE');
  
  if (dogellBreed) {
    // Map Dogell rating field names to new_breeds field names (using actual database field names)
    const ratingMappings = {
      // Numeric rating fields (star ratings 1-5) - using exact Dogell column names
      'activity_requirement_exercise_need_rating': 'energy_level',
      'affection_level_rating': 'affection_level', 
      'alone_time_tolerance_rating': 'alone_time_tolerance',
      'apartment_adaptability_rating': 'apartment_adaptability',
      'availability_rating': 'availability',
      'barking_frequency_rating': 'barking_level',
      'bite_strength_rating_numeric': 'bite_strength',
      'cat_friendly_rating': 'cat_friendly',
      'child_compatibility_rating': 'good_with_young_children',
      'dog_friendly_rating': 'good_with_other_dogs',
      'drooling_tendency_rating': 'drooling_level',
      'energy_rating_rating': 'energy_level',
      'grooming_requirements_rating': 'grooming_frequency',
      'health_concerns_rating': 'general_health',
      'impulse_to_wander_or_roam_rating': 'impulse_to_wander_or_roam',
      'intelligence_rating_rating': 'intelligence_level',
      'lifestyle_adaptability_rating': 'adaptability_level',
      'mouthing_tendency_rating': 'mouthing_tendency',
      'obesity_tendency_rating': 'obesity_tendency',
      'pet_compatibility_rating': 'pet_compatibility',
      'playful_nature_rating': 'playfulness_level',
      'prey_drive_rating': 'prey_drive',
      'senior_citizens_friendly_rating': 'senior_citizens_friendly',
      'sensitivity_level_rating': 'sensitivity_level',
      'shedding_level_rating': 'shedding_level',
      'sleeping_need_rating': 'sleeping_need',
      'social_needs_rating': 'social_needs',
      'stranger_friendly_rating': 'openness_to_strangers',
      'territorial_protection_rating': 'territorial_protection',
      'training_difficulty_rating': 'trainability_level',
      'user_ratings_rating': 'user_ratings',
      'watchdog_rating_rating': 'watchdog_protective_nature',
      
      // Boolean fields (checkmark/x-mark) - using exact Dogell column names
      'allergy_friendliness_boolean': 'allergy_friendliness',
      'draft_work_capability_boolean': 'draft_work_capability',
      'good_for_first_time_owners_boolean': 'good_for_novice_owners',
      'maritime_work_ability_boolean': 'maritime_work_ability',
      'military_service_background_boolean': 'military_service_background',
      'office_friendly_boolean': 'office_friendly',
      'scent_detection_ability_boolean': 'scent_detection_ability',
      'search_rescue_potential_boolean': 'search_rescue_potential',
      'service_dog_capability_boolean': 'service_dog_capability',
      'therapy_work_suitability_boolean': 'therapy_work_suitability'
    };
    
    // Extract ratings from Dogell breed data
    // console.log(`[DEBUG] Processing dogell rating mappings...`);
    for (const [dogellField, newBreedsField] of Object.entries(ratingMappings)) {
      const value = dogellBreed[dogellField];
      // console.log(`[DEBUG] ${dogellField} -> ${newBreedsField}: ${value}`);
      if (value !== null && value !== undefined && value !== '') {
        // For boolean fields, convert 1/0 to true/false
        if (dogellField.endsWith('_boolean')) {
          const boolValue = value === 1 || value === '1' || value === true;
          ratings[newBreedsField] = boolValue;
          // console.log(`[DEBUG] Set ${newBreedsField} = ${boolValue}`);
        } else {
          // For numeric ratings, ensure it's a number
          let numValue = typeof value === 'number' ? value : parseInt(value);
          if (!isNaN(numValue)) {
            // Invert training difficulty to get trainability (high difficulty = low trainability)
            if (dogellField === 'training_difficulty_rating') {
              numValue = 6 - numValue;
            }
            ratings[newBreedsField] = numValue;
            // console.log(`[DEBUG] Set ${newBreedsField} = ${numValue}`);
          }
        }
      }
    }
    // console.log(`[DEBUG] Final ratings object:`, ratings);
  }
  
  // If no Dogell data, try to extract from other sources with lower priority
  if (Object.keys(ratings).length === 0) {
    // Try AKC data which might have some rating fields
    const akcBreed = breeds.find(b => b.source === 'akc');
    if (akcBreed) {
      // Map some AKC fields if they exist
      const akcMappings = {
        'energy_level': 'energy_level',
        'playfulness_level': 'playfulness',
        'affectionate_with_family': 'affection_level',
        'good_with_young_children': 'child_friendly',
        'good_with_other_dogs': 'dog_friendly',
        'shedding_level': 'shedding_level',
        'coat_grooming_frequency': 'grooming',
        'trainability_level': 'trainability_level',
        'barking_level': 'barking_tendencies',
        'adaptability_level': 'apartment_friendly'
      };
      
      for (const [akcField, newBreedsField] of Object.entries(akcMappings)) {
        const value = akcBreed[akcField];
        if (value !== null && value !== undefined && value !== '') {
          // Try to convert text ratings to numbers (e.g., "3 out of 5" -> 3)
          const numMatch = value.toString().match(/(\d+)/);
          if (numMatch) {
            ratings[newBreedsField] = parseInt(numMatch[1]);
          }
        }
      }
    }
  }
  
  return ratings;
}

function combineBreedData(breeds: SourceBreedData[]): CombinedBreedData {
  // Use AKC name as canonical if available, otherwise use most common name
  const akcBreed = breeds.find(b => b.source === 'akc');
  let canonical_name = akcBreed?.original_name || breeds[0].original_name;
  
  // Clean up canonical name - remove (Imp) designation and other artifacts
  canonical_name = canonical_name
    .replace(/\s*\(Imp\)\s*$/i, '') // Remove (Imp) suffix
    // Handle specific breed naming patterns
    .replace(/^Belgian Shepherd Dog \(([^)]+)\)$/i, 'Belgian $1') // Belgian variants
    .replace(/^Spaniel \(([^)]+)\)$/i, '$1 Spaniel') // Spaniel variants  
    .replace(/^Retriever \(([^)]+)\)$/i, '$1 Retriever') // Retriever variants
    .replace(/^Brittany \(Spaniel\)$/i, 'Brittany') // Remove redundant descriptor
    .replace(/^Bulldog \(English Bulldog\)$/i, 'English Bulldog') // Remove redundant descriptor
    // Handle plurals and spelling variations
    .replace(/s$/i, '') // Remove plural "s" suffix
    .replace(/^Xoloitzcuintli$/i, 'Xoloitzcuintle') // Standardize spelling
    .replace(/^Xoloitzuintli$/i, 'Xoloitzcuintle') // Standardize spelling
    .replace(/Vendéen/g, 'Vendeen') // Remove accent marks
    // Specific spelling/regional merges from top 10 duplicate analysis
    .replace(/^Wirehaired Pointing Griffiondor$/i, 'Wirehaired Pointing Griffondor')
    .replace(/^Appenzeller Sennenhunde$/i, 'Appenzeller Sennenhund')
    .replace(/^Schillerstövare$/i, 'Schillerstovare')
    .replace(/^Great Swiss Mountain Dog$/i, 'Greater Swiss Mountain Dog')
    .replace(/^Giant Wire Hair Snauzer$/i, 'Giant Wire Hair Schnauzer')
    .replace(/^Gran Mastín de Borínquen$/i, 'Gran Mastin de Borinquen')
    .replace(/^Shepadoodle$/i, 'Sheepadoodle')
    .replace(/^Posavaz Hound$/i, 'Posavac Hound')
    .replace(/^Löwchen$/i, 'Lowchen')
    .replace(/^Siberian Huskie$/i, 'Siberian Husky')
    // Handle specific breed consolidations
    .replace(/^Xoloitzcuintle \(Mex Hairless\) Int$/i, 'Xoloitzcuintle') 
    .replace(/^Xoloitzcuintle \(Mex Hairless\) Min$/i, 'Miniature Xoloitzcuintle') 
    .replace(/^Xoloitzcuintle \(Mex Hairless\) Std$/i, 'Xoloitzcuintle')
    .replace(/^Small Munsterlander.*$/i, 'Small Munsterlander')
    .replace(/^Munsterlander$/i, 'Large Munsterlander')
    .replace(/^Large Munsterlander.*$/i, 'Large Munsterlander')
    .replace(/^Poodle \(Standard\)$/i, 'Poodle')
    .replace(/^Poodle \(Miniature\)$/i, 'Miniature Poodle')
    .replace(/^German Spitz \(([^)]+)\)$/i, '$1 German Spitz')
    .replace(/^Indian Spitz \(([^)]+)\)$/i, '$1 Indian Spitz')
    .replace(/^Pyrenean Sheepdog \(([^)]+)\)$/i, '$1 Pyrenean Sheepdog')
    .replace(/^Dachshund \(([^)]+)\)$/i, '$1 Dachshund')
    .replace(/^Collie \(([^)]+)\)$/i, '$1 Collie')
    .replace(/^Chihuahua \(Smooth Coat\)$/i, 'Chihuahua')
    .trim();
  
  const slug = createSlug(canonical_name);
  
  // Collect all trait and physical data
  const allTraits: Record<string, ConflictValue[]> = {};
  const allPhysical: Record<string, ConflictValue[]> = {};
  const allImages: string[] = [];
  
  // Resolve comprehensive rating fields with priority-based logic
  const comprehensiveRatings = extractComprehensiveRatings(breeds);
  
  // Extract mix breed information
  let mixBreedInfo: ReturnType<typeof extractMixBreedInfo> = null;
  for (const breed of breeds) {
    const mixInfo = extractMixBreedInfo(breed);
    if (mixInfo && (!mixBreedInfo || mixInfo.confidence > mixBreedInfo.confidence)) {
      mixBreedInfo = mixInfo;
    }
  }
  
  // If no parent breeds found but name suggests mix, try to infer
  if (mixBreedInfo?.isMixed && mixBreedInfo.parentBreeds.length === 0) {
    mixBreedInfo.parentBreeds = inferParentBreedsFromName(canonical_name);
  }
  
  for (const breed of breeds) {
    // Extract traits
    const traits = extractTraitData(breed);
    for (const [key, value] of Object.entries(traits)) {
      if (!allTraits[key]) allTraits[key] = [];
      allTraits[key].push(value);
    }
    
    // Extract physical data
    const physical = extractPhysicalData(breed);
    for (const [key, value] of Object.entries(physical)) {
      if (!allPhysical[key]) allPhysical[key] = [];
      allPhysical[key].push(value);
    }
    
    // Collect images
    if (breed.images) {
      try {
        const images = JSON.parse(breed.images);
        allImages.push(...images);
      } catch (e) {
        // Ignore parsing errors
      }
    }
  }
  
  // Resolve conflicts and build final data
  const combinedData: CombinedBreedData = {
    canonical_name,
    slug,
    source_count: breeds.length,
    confidence_score: breeds.length / Object.keys(sourcePriority).length, // Higher when more sources agree
    needs_review: breeds.length === 1, // Single source needs review
    images: [...new Set(allImages)] // Remove duplicates
  };
  
  // Resolve trait conflicts
  combinedData.exercise = resolveConflicts(allTraits.exercise || [], 'exercise');
  combinedData.shedding = resolveConflicts(allTraits.shedding || [], 'shedding');
  combinedData.grooming = resolveConflicts(allTraits.grooming || [], 'grooming');
  combinedData.trainability = resolveConflicts(allTraits.trainability || [], 'trainability');
  
  // Resolve physical conflicts
  combinedData.size = resolveConflicts(allPhysical.size || [], 'size');
  combinedData.coat_length = resolveConflicts(allPhysical.coat_length || [], 'coat_length');
  combinedData.weight_male_min = resolveConflicts(allPhysical.weight_male_min || [], 'weight_male_min');
  combinedData.weight_male_max = resolveConflicts(allPhysical.weight_male_max || [], 'weight_male_max');
  combinedData.weight_female_min = resolveConflicts(allPhysical.weight_female_min || [], 'weight_female_min');
  combinedData.weight_female_max = resolveConflicts(allPhysical.weight_female_max || [], 'weight_female_max');
  combinedData.height_male_min = resolveConflicts(allPhysical.height_male_min || [], 'height_male_min');
  combinedData.height_male_max = resolveConflicts(allPhysical.height_male_max || [], 'height_male_max');
  combinedData.height_female_min = resolveConflicts(allPhysical.height_female_min || [], 'height_female_min');
  combinedData.height_female_max = resolveConflicts(allPhysical.height_female_max || [], 'height_female_max');
  combinedData.life_expectancy_min = resolveConflicts(allPhysical.life_expectancy_min || [], 'life_expectancy_min');
  combinedData.life_expectancy_max = resolveConflicts(allPhysical.life_expectancy_max || [], 'life_expectancy_max');
  
  // Add comprehensive rating fields resolved with priority logic
  Object.assign(combinedData, comprehensiveRatings);
  
  // Debug: show what we're about to insert for Labrador Retriever
  if (canonical_name === 'Labrador Retriever') {
    console.log(`[DEBUG] Labrador Retriever combinedData:`, {
      energy_level: combinedData.energy_level,
      affection_level: combinedData.affection_level,
      intelligence_level: combinedData.intelligence_level,
      office_friendly: combinedData.office_friendly,
      allergy_friendliness: combinedData.allergy_friendliness
    });
  }
  
  // Add mix breed information
  if (mixBreedInfo?.isMixed) {
    combinedData.is_mixed_breed = true;
    combinedData.parent_breed_1 = mixBreedInfo.parentBreeds[0] || null;
    combinedData.parent_breed_2 = mixBreedInfo.parentBreeds[1] || null;
    combinedData.parent_breed_confidence = mixBreedInfo.confidence;
  } else {
    combinedData.is_mixed_breed = false;
    combinedData.parent_breed_1 = null;
    combinedData.parent_breed_2 = null;
    combinedData.parent_breed_confidence = null;
  }
  
  // Extract other data from highest priority source
  const priorityBreed = breeds.sort((a, b) => 
    (sourcePriority[b.source as keyof typeof sourcePriority] || 0) - 
    (sourcePriority[a.source as keyof typeof sourcePriority] || 0)
  )[0];
  
  combinedData.breed_group = priorityBreed.group || null;
  combinedData.purpose = priorityBreed.purpose || null;
  combinedData.origin_regions = priorityBreed.origin_regions || priorityBreed.origin || null;
  
  // Parse activity data from WagWalking if available
  const wagBreed = breeds.find(b => b.source === 'wagwalking');
  if (wagBreed) {
    if (wagBreed.walk_mileage_per_week) {
      const miles = parseInt(wagBreed.walk_mileage_per_week.replace(/\D/g, ''));
      if (!isNaN(miles)) combinedData.walk_mileage_per_week = miles;
    }
    if (wagBreed.activity_minutes_per_day) {
      const minutes = parseInt(wagBreed.activity_minutes_per_day.replace(/\D/g, ''));
      if (!isNaN(minutes)) combinedData.activity_minutes_per_day = minutes;
    }
    combinedData.coat_texture = wagBreed.coat_texture || null;
    combinedData.coat_density = wagBreed.coat_density || null;
    combinedData.brushing_frequency = wagBreed.brushing_frequency || null;
  }
  
  return combinedData;
}

async function insertCombinedBreed(breedData: CombinedBreedData, sourceBreeds: SourceBreedData[]): Promise<number> {
  // Debug: show what we're inserting for Labrador Retriever
  if (breedData.canonical_name === 'Labrador Retriever') {
    console.log(`[DEBUG] Inserting Labrador Retriever with:`, {
      energy_level: breedData.energy_level,
      affection_level: breedData.affection_level,
      intelligence_level: breedData.intelligence_level,
      office_friendly: breedData.office_friendly,
      allergy_friendliness: breedData.allergy_friendliness
    });
  }
  
  // Insert the combined breed
  const insertValues = {
    slug: breedData.slug,
    canonical_name: breedData.canonical_name,
    exercise: breedData.exercise,
    shedding: breedData.shedding,
    grooming: breedData.grooming,
    trainability: breedData.trainability,
    size: breedData.size,
    coat_length: breedData.coat_length,
    weight_male_min: breedData.weight_male_min,
    weight_male_max: breedData.weight_male_max,
    weight_female_min: breedData.weight_female_min,
    weight_female_max: breedData.weight_female_max,
    height_male_min: breedData.height_male_min,
    height_male_max: breedData.height_male_max,
    height_female_min: breedData.height_female_min,
    height_female_max: breedData.height_female_max,
    life_expectancy_min: breedData.life_expectancy_min,
    life_expectancy_max: breedData.life_expectancy_max,
    breed_group: breedData.breed_group,
    purpose: breedData.purpose,
    origin_regions: breedData.origin_regions,
    walk_mileage_per_week: breedData.walk_mileage_per_week,
    activity_minutes_per_day: breedData.activity_minutes_per_day,
    coat_texture: breedData.coat_texture,
    coat_density: breedData.coat_density,
    brushing_frequency: breedData.brushing_frequency,
    images: JSON.stringify(breedData.images),
    source_count: breedData.source_count,
    confidence_score: breedData.confidence_score,
    needs_review: breedData.needs_review,
    
    // Comprehensive rating fields
    energy_level: breedData.energy_level,
    shedding_level: breedData.shedding_level,
    grooming_frequency: breedData.grooming_frequency,
    trainability_level: breedData.trainability_level,
    barking_level: breedData.barking_level,
    drooling_level: breedData.drooling_level,
    affectionate_with_family: breedData.affectionate_with_family,
    good_with_young_children: breedData.good_with_young_children,
    good_with_other_dogs: breedData.good_with_other_dogs,
    openness_to_strangers: breedData.openness_to_strangers,
    playfulness_level: breedData.playfulness_level,
    watchdog_protective_nature: breedData.watchdog_protective_nature,
    adaptability_level: breedData.adaptability_level,
    mental_stimulation_needs: breedData.mental_stimulation_needs,
    intelligence_level: breedData.intelligence_level,
    apartment_adaptability: breedData.apartment_adaptability,
    social_needs: breedData.social_needs,
    general_health: breedData.general_health,
    good_for_novice_owners: breedData.good_for_novice_owners,
    sensitivity_level: breedData.sensitivity_level,
    affection_level: breedData.affection_level,
    alone_time_tolerance: breedData.alone_time_tolerance,
    availability: breedData.availability,
    bite_strength: breedData.bite_strength,
    cat_friendly: breedData.cat_friendly,
    impulse_to_wander_or_roam: breedData.impulse_to_wander_or_roam,
    mouthing_tendency: breedData.mouthing_tendency,
    obesity_tendency: breedData.obesity_tendency,
    pet_compatibility: breedData.pet_compatibility,
    prey_drive: breedData.prey_drive,
    senior_citizens_friendly: breedData.senior_citizens_friendly,
    sleeping_need: breedData.sleeping_need,
    territorial_protection: breedData.territorial_protection,
    user_ratings: breedData.user_ratings,
    allergy_friendliness: breedData.allergy_friendliness,
    draft_work_capability: breedData.draft_work_capability,
    maritime_work_ability: breedData.maritime_work_ability,
    military_service_background: breedData.military_service_background,
    office_friendly: breedData.office_friendly,
    scent_detection_ability: breedData.scent_detection_ability,
    search_rescue_potential: breedData.search_rescue_potential,
    service_dog_capability: breedData.service_dog_capability,
    therapy_work_suitability: breedData.therapy_work_suitability,
    
    // Mix breed tracking
    is_mixed_breed: breedData.is_mixed_breed,
    parent_breed_1: breedData.parent_breed_1,
    parent_breed_2: breedData.parent_breed_2,
    parent_breed_confidence: breedData.parent_breed_confidence
  };
  
  // Debug log for Labrador Retriever insertion values
  if (breedData.canonical_name === 'Labrador Retriever') {
    console.log(`[DEBUG] About to insert values:`, {
      energy_level: insertValues.energy_level,
      affection_level: insertValues.affection_level,
      intelligence_level: insertValues.intelligence_level,
      office_friendly: insertValues.office_friendly,
      allergy_friendliness: insertValues.allergy_friendliness
    });
  }
  
  const [insertedBreed] = await db.insert(newBreeds).values(insertValues).returning();
  
  const breedId = insertedBreed.id;
  
  // Create mappings to source tables
  for (const sourceBreed of sourceBreeds) {
    await db.insert(breedMappings).values({
      breed_id: breedId,
      source_name: sourceBreed.source,
      source_breed_id: sourceBreed.id,
      original_name: sourceBreed.original_name,
      confidence: sourcePriority[sourceBreed.source as keyof typeof sourcePriority] / 10
    });
  }
  
  // Create breed relationships for mix breeds
  if (breedData.is_mixed_breed && (breedData.parent_breed_1 || breedData.parent_breed_2)) {
    // Find the best source that provided mix info for source attribution
    const mixSources = sourceBreeds
      .map(breed => extractMixBreedInfo(breed))
      .filter(info => info?.isMixed)
      .map(info => info!.source);
    
    const sources = JSON.stringify([...new Set(mixSources)]);
    
    // Add parent breed relationships
    if (breedData.parent_breed_1) {
      await db.insert(newBreedRelationships).values({
        child_breed_id: breedId,
        parent_breed_id: null, // We'd need to look up the parent breed ID if it exists
        parent_breed_name: breedData.parent_breed_1,
        relationship_type: 'parent',
        role: 'primary',
        confidence: breedData.parent_breed_confidence || 0.8,
        sources: sources
      });
    }
    
    if (breedData.parent_breed_2) {
      await db.insert(newBreedRelationships).values({
        child_breed_id: breedId,
        parent_breed_id: null, // We'd need to look up the parent breed ID if it exists
        parent_breed_name: breedData.parent_breed_2,
        relationship_type: 'parent',
        role: 'secondary',
        confidence: breedData.parent_breed_confidence || 0.8,
        sources: sources
      });
    }
  }
  
  // Add aliases for different source names
  for (const sourceBreed of sourceBreeds) {
    if (sourceBreed.original_name !== breedData.canonical_name) {
      await db.insert(newBreedAliases).values({
        breed_id: breedId,
        alias_name: sourceBreed.original_name,
        source: sourceBreed.source
      });
    }
  }
  
  return breedId;
}

async function main() {
  console.log('🔄 Starting breed data combination...');
  
  try {
    // Get all source breed data
    console.log('📊 Loading source breed data...');
    const sourceBreeds = await getAllSourceBreeds();
    console.log(`Found ${sourceBreeds.length} breeds across all sources`);
    
    // Group breeds by normalized name
    console.log('🔗 Grouping breeds by name...');
    const breedGroups = groupBreedsByName(sourceBreeds);
    console.log(`Found ${breedGroups.size} unique breed names`);
    
    // Resolve mix breed duplicates before processing
    console.log('🔗 Resolving mix breed duplicates...');
    const resolvedSourceBreeds = resolveMixBreedDuplicates(sourceBreeds);
    console.log(`Filtered from ${sourceBreeds.length} to ${resolvedSourceBreeds.length} breeds after duplicate resolution`);
    
    // Re-group after duplicate resolution
    const finalBreedGroups = groupBreedsByName(resolvedSourceBreeds);
    console.log(`Final unique breed names: ${finalBreedGroups.size}`);
    
    // Process each group
    let processed = 0;
    let conflicts = 0;
    
    for (const [normalizedName, breeds] of finalBreedGroups.entries()) {
      processed++;
      
      if (breeds.length > 1) {
        conflicts++;
        console.log(`⚠️  Resolving conflicts for "${normalizedName}" (${breeds.length} sources: ${breeds.map(b => b.source).join(', ')})`);
      }
      
      // Combine the breed data
      const combinedData = combineBreedData(breeds);
      
      // Check for existing slug
      const existingBreed = await db.select().from(newBreeds).where(eq(newBreeds.slug, combinedData.slug)).limit(1);
      if (existingBreed.length > 0) {
        console.log(`⚠️  Skipping duplicate slug: ${combinedData.slug} (already exists for ${existingBreed[0].canonical_name})`);
        continue;
      }
      
      // Insert into database
      const breedId = await insertCombinedBreed(combinedData, breeds);
      
      if (processed % 50 === 0) {
        console.log(`📈 Processed ${processed}/${finalBreedGroups.size} breeds...`);
      }
    }
    
    console.log(`✅ Successfully combined ${processed} breeds`);
    console.log(`⚠️  Resolved conflicts for ${conflicts} breeds`);
    console.log(`📊 Database now contains canonical breed data with source mappings`);
    
  } catch (error) {
    console.error('❌ Error combining breed data:', error);
    process.exit(1);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

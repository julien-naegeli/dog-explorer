/**
 * Name normalization and matching utilities for breed name deduplication
 * 
 * This module implements the 5-phase matching pipeline:
 * Phase 1: Name normalization
 * Phase 2: Alias expansion  
 * Phase 3: Exact normalized match
 * Phase 4: Token-set similarity
 * Phase 5: AI review (separate module)
 */

/**
 * Phase 1: Normalize a breed name for matching
 * 
 * Transformations applied:
 * - Lowercase
 * - Extract and append parenthetical content: "Poodle (Standard)" → "poodle standard"
 * - Normalize apostrophes
 * - Hyphens to spaces: "Curly-Coated" → "Curly Coated"
 * - Remove special characters
 * - Remove common suffixes: "dog", "breed", "dogs", "breeds"
 * - Remove pluralization
 * - Collapse whitespace
 */
export function normalizeName(name: string): string {
  // First, remove common page title suffixes from scraped data
  let processed = name
    .replace(/\s+dog breed pictures characteristics and facts$/i, '')
    .replace(/\s+breed information$/i, '')
    .replace(/\s+dog breed information$/i, '')
    .replace(/\s+breed profile$/i, '')
    .replace(/\s+dog breed$/i, '');
  
  // Extract parenthetical content and append it
  // "Poodle (Standard)" → "Poodle Standard"
  // "Spaniel (American Cocker)" → "Spaniel American Cocker"
  const parenMatch = processed.match(/\(([^)]+)\)/);
  if (parenMatch) {
    const parenContent = parenMatch[1];
    processed = processed.replace(/\s*\([^)]+\)\s*/g, ' ') + ' ' + parenContent;
  }
  
  let result = processed
    .toLowerCase()
    // Normalize apostrophes
    .replace(/[''`]/g, "'")
    // Hyphens to spaces: "Curly-Coated" → "Curly Coated"
    .replace(/[-–—]/g, ' ')
    // Remove special characters except apostrophes
    .replace(/[^a-z0-9\s']/g, '')
    // Remove common suffixes (but keep "imp" for imported breeds)
    .replace(/\b(dog|breed|dogs|breeds)\b/gi, '');
  
  // Handle pluralization more carefully
  // "ies" → "y" (e.g., "Huskies" → "Husky", "Collies" → "Collie")
  result = result.replace(/(\w{2,})ies\b/g, '$1y');
  // "es" after certain endings → remove (e.g., "Foxes" → "Fox")
  result = result.replace(/(\w+[sxzh])es\b/g, '$1');
  // Simple trailing 's' for pluralization (e.g., "Poodles" → "Poodle")
  // But protect words ending in 'ss' like "swiss", and short words
  result = result.replace(/(\w{3,}[^s])s\b/g, '$1');
  
  // Collapse whitespace
  return result.replace(/\s+/g, ' ').trim();
}

/**
 * Extract parenthetical content from a name
 * e.g., "Poodle (Standard)" → "Standard"
 */
export function extractParenthetical(name: string): string | null {
  const match = name.match(/\(([^)]+)\)/);
  return match ? match[1].trim() : null;
}

/**
 * Combine name with parenthetical in different orders
 * e.g., "Poodle (Standard)" → ["poodle standard", "standard poodle"]
 */
export function getNameVariants(name: string): string[] {
  const variants: string[] = [];
  const normalized = normalizeName(name);
  variants.push(normalized);
  
  const parenthetical = extractParenthetical(name);
  if (parenthetical) {
    const base = normalizeName(name.replace(/\s*\(.*?\)\s*/g, ''));
    const paren = normalizeName(parenthetical);
    
    // "poodle standard"
    variants.push(`${base} ${paren}`.trim());
    // "standard poodle"
    variants.push(`${paren} ${base}`.trim());
  }
  
  return [...new Set(variants)];
}

/**
 * Get sorted token set from a normalized name
 */
export function getTokenSet(normalizedName: string): Set<string> {
  return new Set(normalizedName.split(' ').filter(t => t.length > 0).sort());
}

/**
 * Phase 4: Calculate Jaccard similarity between two token sets
 * Returns a value between 0 and 1
 */
export function tokenSetSimilarity(a: string, b: string): number {
  const tokensA = getTokenSet(a);
  const tokensB = getTokenSet(b);
  
  if (tokensA.size === 0 && tokensB.size === 0) return 1;
  if (tokensA.size === 0 || tokensB.size === 0) return 0;
  
  const intersection = [...tokensA].filter(t => tokensB.has(t));
  const unionSize = new Set([...tokensA, ...tokensB]).size;
  
  return intersection.length / unionSize;
}

/**
 * Calculate Levenshtein distance between two strings
 */
export function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];
  
  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }
  
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  
  return matrix[b.length][a.length];
}

/**
 * Calculate normalized Levenshtein similarity (0-1)
 */
export function levenshteinSimilarity(a: string, b: string): number {
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;
  return 1 - levenshteinDistance(a, b) / maxLen;
}

/**
 * Combined similarity score using both Jaccard and Levenshtein
 */
export function combinedSimilarity(a: string, b: string): number {
  const jaccard = tokenSetSimilarity(a, b);
  const levenshtein = levenshteinSimilarity(a, b);
  
  // Weight Jaccard higher since word order doesn't matter for breed names
  return jaccard * 0.7 + levenshtein * 0.3;
}

/**
 * Match confidence thresholds
 */
export const MATCH_THRESHOLDS = {
  EXACT: 1.0,
  HIGH_CONFIDENCE: 0.85,
  MEDIUM_CONFIDENCE: 0.7,
  LOW_CONFIDENCE: 0.5,
  NO_MATCH: 0.0,
};

/**
 * Determine match method based on how the match was found
 */
export type MatchMethod = 'exact' | 'alias' | 'token' | 'ai' | 'manual';

export interface MatchResult {
  matched: boolean;
  method: MatchMethod;
  confidence: number;
  matchedToName: string | null;
}

/**
 * Check if two names match (Phase 3: Exact normalized match)
 */
export function exactNormalizedMatch(name1: string, name2: string): boolean {
  return normalizeName(name1) === normalizeName(name2);
}

/**
 * Check if names match considering all variants
 */
export function variantMatch(name1: string, name2: string): boolean {
  const variants1 = getNameVariants(name1);
  const variants2 = getNameVariants(name2);
  
  for (const v1 of variants1) {
    for (const v2 of variants2) {
      if (v1 === v2) return true;
    }
  }
  
  return false;
}

/**
 * Perform full matching with confidence score
 */
export function matchNames(name1: string, name2: string): MatchResult {
  const normalized1 = normalizeName(name1);
  const normalized2 = normalizeName(name2);
  
  // Exact normalized match
  if (normalized1 === normalized2) {
    return {
      matched: true,
      method: 'exact',
      confidence: 1.0,
      matchedToName: name2,
    };
  }
  
  // Variant match (handles parenthetical reordering)
  if (variantMatch(name1, name2)) {
    return {
      matched: true,
      method: 'exact',
      confidence: 0.95,
      matchedToName: name2,
    };
  }
  
  // Token-set similarity
  const similarity = combinedSimilarity(normalized1, normalized2);
  
  if (similarity >= MATCH_THRESHOLDS.HIGH_CONFIDENCE) {
    return {
      matched: true,
      method: 'token',
      confidence: similarity,
      matchedToName: name2,
    };
  }
  
  if (similarity >= MATCH_THRESHOLDS.LOW_CONFIDENCE) {
    // Uncertain match - needs AI review
    return {
      matched: false,
      method: 'token',
      confidence: similarity,
      matchedToName: name2,
    };
  }
  
  return {
    matched: false,
    method: 'token',
    confidence: similarity,
    matchedToName: null,
  };
}

// Export for testing
export const __testing = {
  normalizeName,
  extractParenthetical,
  getNameVariants,
  getTokenSet,
  tokenSetSimilarity,
  levenshteinDistance,
  levenshteinSimilarity,
};





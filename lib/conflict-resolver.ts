/**
 * Conflict resolution system for merging dog breed data from multiple sources
 */

import type { ExtractedBreedData } from '@/data/source-types';

// Source reliability weights (higher = more reliable)
export const SOURCE_WEIGHTS: Record<string, number> = {
  akc: 1.0,           // Official registry, standardized
  gooddog: 0.9,       // Detailed scorecards, health focus
  chewy: 0.8,         // Educational content, breed expertise
  kennelclub_uk: 0.7, // Official UK standards (more regional)
  wagwalking: 0.6,    // Comprehensive but includes mixes
  dogtime: 0.5,       // Popular breed information site
  dogell: 0.4         // Breed comparison and info site
};

// Size category weight ranges for validation
export const SIZE_WEIGHT_RANGES: Record<string, [number, number]> = {
  toy: [0, 15],
  small: [15, 30],
  medium: [30, 60], 
  large: [60, 90],
  giant: [90, 200]
};

export interface ConflictResolution<T> {
  value: T;
  confidence: number;  // 0-1 based on source agreement
  sources: string[];
  conflictCount: number;
}

export interface QualityFlags {
  conflictCount: number;
  sourceCount: number;
  hasOutliers: boolean;
  needsReview: boolean;
}

export class ConflictResolver {
  
  /**
   * Resolve numeric traits using weighted average
   */
  resolveNumericTrait(
    values: Array<{ source: string; value: number }>
  ): ConflictResolution<number> {
    if (values.length === 0) {
      throw new Error('No values provided for numeric trait resolution');
    }
    
    if (values.length === 1) {
      return {
        value: values[0].value,
        confidence: SOURCE_WEIGHTS[values[0].source] || 0.5,
        sources: [values[0].source],
        conflictCount: 0
      };
    }
    
    // Calculate weighted average
    const weightedSum = values.reduce((sum, { source, value }) => 
      sum + (value * (SOURCE_WEIGHTS[source] || 0.3)), 0
    );
    const totalWeight = values.reduce((sum, { source }) => 
      sum + (SOURCE_WEIGHTS[source] || 0.3), 0
    );
    
    const resolvedValue = Math.round(weightedSum / totalWeight);
    
    // Calculate confidence based on agreement
    const variance = values.reduce((sum, { value }) => 
      sum + Math.pow(value - resolvedValue, 2), 0
    ) / values.length;
    const confidence = Math.max(0.1, 1 - (variance / 5)); // Normalize to 0-1
    
    // Count conflicts (values that differ by more than 1)
    const conflictCount = values.filter(({ value }) => 
      Math.abs(value - resolvedValue) > 1
    ).length;
    
    return {
      value: resolvedValue,
      confidence,
      sources: values.map(v => v.source),
      conflictCount
    };
  }
  
  /**
   * Resolve categorical fields using source priority
   */
  resolveCategorical(
    values: Array<{ source: string; value: string }>
  ): ConflictResolution<string> {
    if (values.length === 0) {
      throw new Error('No values provided for categorical resolution');
    }
    
    // Sort by source priority (highest weight first)
    const prioritized = values
      .filter(v => v.value && v.value.trim())
      .sort((a, b) => (SOURCE_WEIGHTS[b.source] || 0) - (SOURCE_WEIGHTS[a.source] || 0));
    
    if (prioritized.length === 0) {
      throw new Error('No valid values for categorical resolution');
    }
    
    const resolvedValue = prioritized[0].value;
    const topSourceWeight = SOURCE_WEIGHTS[prioritized[0].source] || 0.5;
    
    // Calculate confidence based on source reliability and agreement
    const agreementCount = values.filter(v => 
      v.value.toLowerCase() === resolvedValue.toLowerCase()
    ).length;
    const agreementRatio = agreementCount / values.length;
    const confidence = topSourceWeight * agreementRatio;
    
    const conflictCount = values.length - agreementCount;
    
    return {
      value: resolvedValue,
      confidence,
      sources: values.map(v => v.source),
      conflictCount
    };
  }
  
  /**
   * Resolve physical measurement ranges using statistical merging
   */
  resolvePhysicalRange(
    ranges: Array<{ source: string; value: [number, number] }>
  ): ConflictResolution<[number, number]> {
    if (ranges.length === 0) {
      throw new Error('No ranges provided for physical measurement resolution');
    }
    
    if (ranges.length === 1) {
      return {
        value: ranges[0].value,
        confidence: SOURCE_WEIGHTS[ranges[0].source] || 0.5,
        sources: [ranges[0].source],
        conflictCount: 0
      };
    }
    
    const allMins = ranges.map(r => r.value[0]).sort((a, b) => a - b);
    const allMaxs = ranges.map(r => r.value[1]).sort((a, b) => a - b);
    
    // Use interquartile range to handle outliers
    const minQ1Index = Math.floor(allMins.length * 0.25);
    const minQ3Index = Math.floor(allMins.length * 0.75);
    const maxQ1Index = Math.floor(allMaxs.length * 0.25);
    const maxQ3Index = Math.floor(allMaxs.length * 0.75);
    
    const resolvedMin = Math.round((allMins[minQ1Index] + allMins[minQ3Index]) / 2);
    const resolvedMax = Math.round((allMaxs[maxQ1Index] + allMaxs[maxQ3Index]) / 2);
    
    // Detect outliers
    const iqrMin = allMins[minQ3Index] - allMins[minQ1Index];
    const iqrMax = allMaxs[maxQ3Index] - allMaxs[maxQ1Index];
    const hasOutliers = ranges.some(({ value }) => {
      const [min, max] = value;
      return (
        min < allMins[minQ1Index] - 1.5 * iqrMin ||
        min > allMins[minQ3Index] + 1.5 * iqrMin ||
        max < allMaxs[maxQ1Index] - 1.5 * iqrMax ||
        max > allMaxs[maxQ3Index] + 1.5 * iqrMax
      );
    });
    
    // Calculate confidence based on range overlap
    const overlapCount = ranges.filter(({ value }) => {
      const [min, max] = value;
      return min <= resolvedMax && max >= resolvedMin;
    }).length;
    const confidence = overlapCount / ranges.length;
    
    const conflictCount = ranges.length - overlapCount;
    
    return {
      value: [resolvedMin, resolvedMax],
      confidence,
      sources: ranges.map(r => r.source),
      conflictCount: hasOutliers ? conflictCount + 1 : conflictCount
    };
  }
  
  /**
   * Resolve lifespan using conservative range (widest span)
   */
  resolveLifespan(
    ranges: Array<{ source: string; value: [number, number] }>
  ): ConflictResolution<[number, number]> {
    if (ranges.length === 0) {
      throw new Error('No ranges provided for lifespan resolution');
    }
    
    const allMins = ranges.map(r => r.value[0]);
    const allMaxs = ranges.map(r => r.value[1]);
    
    // Use conservative approach: lowest min, highest max
    const resolvedMin = Math.min(...allMins);
    const resolvedMax = Math.max(...allMaxs);
    
    // Calculate confidence based on range agreement
    const avgMin = allMins.reduce((a, b) => a + b, 0) / allMins.length;
    const avgMax = allMaxs.reduce((a, b) => a + b, 0) / allMaxs.length;
    
    const minVariance = allMins.reduce((sum, min) => sum + Math.pow(min - avgMin, 2), 0) / allMins.length;
    const maxVariance = allMaxs.reduce((sum, max) => sum + Math.pow(max - avgMax, 2), 0) / allMaxs.length;
    
    const confidence = Math.max(0.1, 1 - ((minVariance + maxVariance) / 10));
    
    const conflictCount = ranges.filter(({ value }) => 
      Math.abs(value[0] - avgMin) > 2 || Math.abs(value[1] - avgMax) > 2
    ).length;
    
    return {
      value: [resolvedMin, resolvedMax],
      confidence,
      sources: ranges.map(r => r.source),
      conflictCount
    };
  }
  
  /**
   * Resolve health information using union with source attribution
   */
  resolveHealthData(
    healthData: Array<{ 
      source: string; 
      risks?: string[]; 
      tests?: string[] 
    }>
  ): {
    risks: ConflictResolution<Array<{ condition: string; sources: string[] }>>;
    tests: ConflictResolution<Array<{ test: string; sources: string[] }>>;
  } {
    const riskMap = new Map<string, string[]>();
    const testMap = new Map<string, string[]>();
    
    // Collect all health information
    healthData.forEach(({ source, risks, tests }) => {
      risks?.forEach(risk => {
        // Handle cases where risk might be an object or string
        const riskText = typeof risk === 'string' ? risk : String(risk);
        const normalizedRisk = riskText.toLowerCase().trim();
        const sources = riskMap.get(normalizedRisk) || [];
        sources.push(source);
        riskMap.set(normalizedRisk, sources);
      });
      
      tests?.forEach(test => {
        const normalizedTest = test.toLowerCase().trim();
        const sources = testMap.get(normalizedTest) || [];
        sources.push(source);
        testMap.set(normalizedTest, sources);
      });
    });
    
    const risks = Array.from(riskMap.entries()).map(([condition, sources]) => ({
      condition,
      sources
    }));
    
    const tests = Array.from(testMap.entries()).map(([test, sources]) => ({
      test,
      sources
    }));
    
    // Calculate confidence based on source agreement
    const allSources = healthData.map(h => h.source);
    const risksConfidence = risks.length > 0 ? 
      risks.reduce((sum, { sources }) => {
        const weight = sources.reduce((w, s) => w + (SOURCE_WEIGHTS[s] || 0.3), 0);
        return sum + weight;
      }, 0) / (risks.length * Math.max(...Object.values(SOURCE_WEIGHTS))) : 0;
    
    const testsConfidence = tests.length > 0 ?
      tests.reduce((sum, { sources }) => {
        const weight = sources.reduce((w, s) => w + (SOURCE_WEIGHTS[s] || 0.3), 0);
        return sum + weight;
      }, 0) / (tests.length * Math.max(...Object.values(SOURCE_WEIGHTS))) : 0;
    
    return {
      risks: {
        value: risks,
        confidence: risksConfidence,
        sources: allSources,
        conflictCount: 0 // Health data is additive, not conflicting
      },
      tests: {
        value: tests,
        confidence: testsConfidence,
        sources: allSources,
        conflictCount: 0
      }
    };
  }
  
  /**
   * Validate size category against weight ranges
   */
  validateSizeCategory(
    sizeCategory: string,
    weightRanges: { male?: [number, number]; female?: [number, number] }
  ): boolean {
    const expectedRange = SIZE_WEIGHT_RANGES[sizeCategory.toLowerCase()];
    if (!expectedRange) return true; // Unknown category, can't validate
    
    const ranges = [weightRanges.male, weightRanges.female].filter(Boolean) as [number, number][];
    if (ranges.length === 0) return true; // No weight data to validate against
    
    // Check if any weight range overlaps with expected size range
    return ranges.some(([min, max]) => {
      const avgWeight = (min + max) / 2;
      return avgWeight >= expectedRange[0] && avgWeight <= expectedRange[1];
    });
  }
  
  /**
   * Generate quality flags for a breed's data
   */
  generateQualityFlags(
    resolutions: Array<ConflictResolution<unknown>>,
    validationResults: boolean[]
  ): QualityFlags {
    const totalConflicts = resolutions.reduce((sum, r) => sum + r.conflictCount, 0);
    const sourceCount = Math.max(...resolutions.map(r => r.sources.length));
    const hasOutliers = resolutions.some(r => r.conflictCount > r.sources.length * 0.5);
    const hasValidationFailures = validationResults.some(result => !result);
    
    return {
      conflictCount: totalConflicts,
      sourceCount,
      hasOutliers,
      needsReview: hasOutliers || hasValidationFailures || totalConflicts > 5
    };
  }
}

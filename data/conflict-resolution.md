# Conflict Resolution Strategy for Dog Breed Data

## Source Reliability Hierarchy

Based on analysis of data quality, authoritativeness, and completeness:

### 1. **AKC (American Kennel Club)** - Highest Priority
- **Why**: Official breed registry, standardized scoring system
- **Strengths**: Authoritative for purebreds, consistent 1-5 scales, health test recommendations
- **Use for**: Final authority on breed groups, trait scores, health tests
- **Coverage**: 208 breeds (purebreds only)

### 2. **Kennel Club UK** - Second Priority  
- **Why**: Official UK breed standards, practical categories
- **Strengths**: Clear exercise/grooming categories, detailed breed standards
- **Use for**: When AKC lacks data, alternative trait perspectives
- **Coverage**: 225 breeds

### 3. **GoodDog** - Third Priority
- **Why**: Detailed scorecard system, health focus
- **Strengths**: Comprehensive health risks, precise lifespan data, detailed scorecards
- **Use for**: Health information, when AKC/UK lack specific metrics
- **Coverage**: 51 breeds (selective but detailed)

### 4. **WagWalking** - Fourth Priority
- **Why**: Comprehensive coverage including mixes, specific metrics
- **Strengths**: Physical measurements, exercise specifics, includes designer breeds
- **Use for**: Weight/height ranges, exercise minutes, mixed breeds
- **Coverage**: 1,493 breeds (includes mixes)

### 5. **Chewy** - Lowest Priority
- **Why**: Commercial source, less standardized
- **Use for**: Fill gaps only when no other source available
- **Coverage**: 166 breeds

## Field-Specific Resolution Rules

### Numeric Traits (Exercise, Grooming, Trainability, Shedding)

**Strategy**: **Weighted Average** with source priority weights

```typescript
const SOURCE_WEIGHTS = {
  akc: 1.0,
  kennelclub_uk: 0.8,
  gooddog: 0.7,
  wagwalking: 0.5,
  chewy: 0.3
};

function resolveNumericTrait(values: Array<{source: string, value: number}>): number {
  const weightedSum = values.reduce((sum, {source, value}) => 
    sum + (value * SOURCE_WEIGHTS[source]), 0);
  const totalWeight = values.reduce((sum, {source}) => 
    sum + SOURCE_WEIGHTS[source], 0);
  return Math.round(weightedSum / totalWeight);
}
```

**Example**: 
- AKC: Exercise = 3 (weight: 1.0)
- UK: Exercise = 2 (weight: 0.8) 
- WagWalking: Exercise = 4 (weight: 0.5)
- **Result**: (3×1.0 + 2×0.8 + 4×0.5) / (1.0 + 0.8 + 0.5) = 2.8 ≈ **3**

### Categorical Fields (Size, Coat Length, Groups)

**Strategy**: **Source Priority with Validation**

```typescript
function resolveCategorical(values: Array<{source: string, value: string}>): string {
  // Sort by source priority
  const prioritized = values.sort((a, b) => 
    SOURCE_WEIGHTS[b.source] - SOURCE_WEIGHTS[a.source]);
  
  // Return highest priority non-null value
  return prioritized[0].value;
}
```

**Special Cases**:
- **Breed Groups**: Always prefer AKC (official registry)
- **Size Categories**: Cross-reference with weight ranges for validation
- **Coat Length**: Standardize Short/Medium/Long across sources

### Physical Measurements (Weight, Height)

**Strategy**: **Range Merging with Outlier Detection**

```typescript
function resolvePhysicalRange(ranges: Array<{source: string, value: [number, number]}>): [number, number] {
  // Calculate median ranges to avoid outliers
  const allMins = ranges.map(r => r.value[0]).sort((a, b) => a - b);
  const allMaxs = ranges.map(r => r.value[1]).sort((a, b) => a - b);
  
  // Use interquartile range to exclude outliers
  const minQ1 = allMins[Math.floor(allMins.length * 0.25)];
  const minQ3 = allMins[Math.floor(allMins.length * 0.75)];
  const maxQ1 = allMaxs[Math.floor(allMaxs.length * 0.25)];
  const maxQ3 = allMaxs[Math.floor(allMaxs.length * 0.75)];
  
  return [Math.round((minQ1 + minQ3) / 2), Math.round((maxQ1 + maxQ3) / 2)];
}
```

**Rationale**: Physical measurements can vary significantly; statistical approach reduces noise.

### Lifespan

**Strategy**: **Conservative Range (Widest Span)**

```typescript
function resolveLifespan(ranges: Array<{source: string, value: [number, number]}>): [number, number] {
  const allMins = ranges.map(r => r.value[0]);
  const allMaxs = ranges.map(r => r.value[1]);
  
  // Use the lowest minimum and highest maximum for conservative estimate
  return [Math.min(...allMins), Math.max(...allMaxs)];
}
```

**Rationale**: Lifespan varies individually; provide realistic range rather than average.

### Health Information

**Strategy**: **Union with Source Attribution**

```typescript
function resolveHealthData(healthData: Array<{source: string, risks?: string[], tests?: string[]}>): {
  risks: Array<{condition: string, sources: string[]}>,
  tests: Array<{test: string, sources: string[]}>
} {
  // Combine all health information, tracking sources
  const riskMap = new Map<string, string[]>();
  const testMap = new Map<string, string[]>();
  
  healthData.forEach(({source, risks, tests}) => {
    risks?.forEach(risk => {
      const sources = riskMap.get(risk) || [];
      sources.push(source);
      riskMap.set(risk, sources);
    });
    
    tests?.forEach(test => {
      const sources = testMap.get(test) || [];
      sources.push(source);
      testMap.set(test, sources);
    });
  });
  
  return {
    risks: Array.from(riskMap.entries()).map(([condition, sources]) => ({condition, sources})),
    tests: Array.from(testMap.entries()).map(([test, sources]) => ({test, sources}))
  };
}
```

**Rationale**: Health information should be comprehensive; include all mentions with source tracking.

## Validation Rules

### Cross-Field Validation

1. **Size Consistency**: Ensure size category matches weight ranges
   ```typescript
   const SIZE_WEIGHT_RANGES = {
     toy: [0, 15],
     small: [15, 30], 
     medium: [30, 60],
     large: [60, 90],
     giant: [90, 200]
   };
   ```

2. **Exercise Correlation**: High exercise breeds should have higher activity minutes
3. **Grooming Logic**: Long coat breeds should have higher grooming scores

### Data Quality Flags

```typescript
interface QualityFlags {
  conflictCount: number;        // How many sources disagreed
  sourceCount: number;          // How many sources provided data
  hasOutliers: boolean;         // Detected statistical outliers
  needsReview: boolean;         // Manual review recommended
}
```

## Implementation Strategy

### Phase 1: Basic Conflict Resolution
1. Implement source priority system
2. Add weighted averaging for numeric traits
3. Basic categorical resolution

### Phase 2: Advanced Validation
1. Cross-field validation rules
2. Outlier detection for physical measurements
3. Statistical range merging

### Phase 3: Quality Scoring
1. Confidence scores based on source agreement
2. Data completeness metrics
3. Conflict reporting for manual review

## Example Implementation

```typescript
interface ResolvedBreed {
  // Basic fields
  slug: string;
  name: string;
  
  // Resolved traits with confidence
  exercise: { value: number; confidence: number; sources: string[] };
  grooming: { value: number; confidence: number; sources: string[] };
  
  // Physical measurements with ranges
  weight_range: { male: [number, number]; female: [number, number]; sources: string[] };
  
  // Health with source attribution
  health: {
    risks: Array<{ condition: string; sources: string[] }>;
    tests: Array<{ test: string; sources: string[] }>;
  };
  
  // Quality metadata
  quality: QualityFlags;
}
```

## Decision Matrix Summary

| Field Type | Strategy | Priority | Rationale |
|------------|----------|----------|-----------|
| Numeric Traits | Weighted Average | AKC > UK > GoodDog | Standardized scales |
| Categories | Source Priority | AKC > UK > GoodDog | Official classifications |
| Physical | Statistical Merge | Data-driven | Reduce measurement noise |
| Lifespan | Conservative Range | Widest span | Individual variation |
| Health | Union + Attribution | All sources | Comprehensive safety |

This approach ensures data quality while preserving important information from all sources.



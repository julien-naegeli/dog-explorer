-- Example SQL Queries for Dog Breeds Database
-- Use these with SQL Tools extension in VS Code

-- ===========================================
-- BASIC QUERIES
-- ===========================================

-- Get all breeds with basic info
SELECT 
    name,
    size,
    exercise,
    grooming,
    trainability,
    breed_group,
    confidence_score
FROM breeds 
ORDER BY name;

-- Count breeds by size
SELECT 
    size,
    COUNT(*) as count
FROM breeds 
WHERE size IS NOT NULL
GROUP BY size
ORDER BY count DESC;

-- ===========================================
-- FILTERING EXAMPLES
-- ===========================================

-- Small, low-exercise dogs (apartment-friendly)
SELECT 
    name,
    size,
    exercise,
    grooming,
    activity_minutes_per_day,
    walk_mileage_per_week
FROM breeds 
WHERE size IN ('toy', 'small') 
    AND exercise <= 2
ORDER BY exercise, name;

-- High trainability dogs (4-5 level)
SELECT 
    name,
    trainability,
    exercise,
    grooming,
    breed_group
FROM breeds 
WHERE trainability >= 4
ORDER BY trainability DESC, name;

-- Medium-sized family dogs (trainable + moderate grooming)
SELECT 
    name,
    size,
    trainability,
    grooming,
    exercise,
    life_expectancy_min,
    life_expectancy_max
FROM breeds 
WHERE size = 'medium'
    AND trainability >= 4
    AND grooming <= 3
ORDER BY trainability DESC;

-- ===========================================
-- WEIGHT & SIZE ANALYSIS
-- ===========================================

-- Dogs by weight range (male)
SELECT 
    name,
    size,
    weight_male_min,
    weight_male_max,
    height_male_min,
    height_male_max
FROM breeds 
WHERE weight_male_min IS NOT NULL
ORDER BY weight_male_min;

-- Large dogs under 80 pounds
SELECT 
    name,
    size,
    weight_male_min,
    weight_male_max,
    exercise,
    grooming
FROM breeds 
WHERE size = 'large' 
    AND weight_male_max <= 80
ORDER BY weight_male_max;

-- ===========================================
-- EXERCISE & ACTIVITY
-- ===========================================

-- Dogs with specific activity requirements
SELECT 
    name,
    exercise,
    activity_minutes_per_day,
    walk_mileage_per_week,
    size
FROM breeds 
WHERE activity_minutes_per_day IS NOT NULL
ORDER BY activity_minutes_per_day DESC;

-- Low-maintenance dogs (low exercise + grooming)
SELECT 
    name,
    exercise,
    grooming,
    shedding,
    size,
    breed_group
FROM breeds 
WHERE exercise <= 2 
    AND grooming <= 2
ORDER BY exercise + grooming;

-- ===========================================
-- LIFESPAN ANALYSIS
-- ===========================================

-- Longest-living breeds
SELECT 
    name,
    life_expectancy_min,
    life_expectancy_max,
    (life_expectancy_min + life_expectancy_max) / 2.0 as avg_lifespan,
    size,
    breed_group
FROM breeds 
WHERE life_expectancy_min IS NOT NULL
ORDER BY avg_lifespan DESC;

-- Large dogs with good longevity (12+ years)
SELECT 
    name,
    size,
    life_expectancy_min,
    life_expectancy_max,
    exercise,
    breed_group
FROM breeds 
WHERE size IN ('large', 'giant')
    AND life_expectancy_min >= 12
ORDER BY life_expectancy_min DESC;

-- ===========================================
-- HEALTH DATA QUERIES
-- ===========================================

-- Breeds with health risk data
SELECT 
    b.name,
    b.size,
    b.breed_group,
    COUNT(hr.id) as health_risk_count
FROM breeds b
LEFT JOIN health_risks hr ON b.id = hr.breed_id
GROUP BY b.id, b.name, b.size, b.breed_group
HAVING health_risk_count > 0
ORDER BY health_risk_count DESC;

-- Common health risks across breeds
SELECT 
    hr.condition,
    COUNT(*) as breed_count,
    GROUP_CONCAT(b.name, ', ') as affected_breeds
FROM health_risks hr
JOIN breeds b ON hr.breed_id = b.id
GROUP BY hr.condition
ORDER BY breed_count DESC;

-- ===========================================
-- DATA QUALITY ANALYSIS
-- ===========================================

-- Breeds with high confidence scores
SELECT 
    name,
    source_count,
    confidence_score,
    needs_review,
    breed_group
FROM breeds 
WHERE confidence_score >= 0.8
ORDER BY confidence_score DESC;

-- Breeds that need review
SELECT 
    name,
    source_count,
    confidence_score,
    needs_review
FROM breeds 
WHERE needs_review = 1
ORDER BY confidence_score;

-- Data completeness by field
SELECT 
    'exercise' as field_name,
    COUNT(*) as total_breeds,
    SUM(CASE WHEN exercise IS NOT NULL THEN 1 ELSE 0 END) as has_data,
    ROUND(SUM(CASE WHEN exercise IS NOT NULL THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 1) as completeness_pct
FROM breeds
UNION ALL
SELECT 
    'grooming',
    COUNT(*),
    SUM(CASE WHEN grooming IS NOT NULL THEN 1 ELSE 0 END),
    ROUND(SUM(CASE WHEN grooming IS NOT NULL THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 1)
FROM breeds
UNION ALL
SELECT 
    'weight_male_min',
    COUNT(*),
    SUM(CASE WHEN weight_male_min IS NOT NULL THEN 1 ELSE 0 END),
    ROUND(SUM(CASE WHEN weight_male_min IS NOT NULL THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 1)
FROM breeds
ORDER BY completeness_pct DESC;

-- ===========================================
-- ADVANCED SEARCHES
-- ===========================================

-- Find "beginner-friendly" dogs
SELECT 
    name,
    trainability,
    grooming,
    exercise,
    shedding,
    size,
    (trainability * 2 + (6 - grooming) + (6 - shedding)) as beginner_score
FROM breeds 
WHERE trainability IS NOT NULL 
    AND grooming IS NOT NULL 
    AND shedding IS NOT NULL
ORDER BY beginner_score DESC
LIMIT 10;

-- Find dogs similar to Golden Retriever
SELECT 
    b2.name,
    b2.size,
    b2.exercise,
    b2.grooming,
    b2.trainability,
    ABS(b1.exercise - b2.exercise) + 
    ABS(b1.grooming - b2.grooming) + 
    ABS(b1.trainability - b2.trainability) as similarity_score
FROM breeds b1
CROSS JOIN breeds b2
WHERE b1.name = 'Golden Retriever'
    AND b2.name != 'Golden Retriever'
    AND b1.exercise IS NOT NULL 
    AND b1.grooming IS NOT NULL 
    AND b1.trainability IS NOT NULL
    AND b2.exercise IS NOT NULL 
    AND b2.grooming IS NOT NULL 
    AND b2.trainability IS NOT NULL
ORDER BY similarity_score
LIMIT 10;



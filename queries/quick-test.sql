-- Quick test queries for Cursor SQLite extensions
-- Try these to test your setup!

-- 1. Basic count
select * from breeds order by name asc

-- 2. Sample breeds
SELECT 
    name,
    size,
    exercise,
    grooming,
    breed_group
FROM breeds 
WHERE name IS NOT NULL 
LIMIT 10;

-- 3. Breeds by size
SELECT 
    size,
    COUNT(*) as count
FROM breeds 
WHERE size IS NOT NULL
GROUP BY size
ORDER BY count DESC;

-- 4. Working dogs
SELECT 
    name,
    exercise,
    grooming,
    breed_group
FROM breeds 
WHERE breed_group LIKE '%Working%'
LIMIT 10;

-- 5. High exercise dogs
SELECT 
    name,
    size,
    exercise,
    breed_group
FROM breeds 
WHERE exercise >= 4
ORDER BY exercise DESC
LIMIT 10;


select * from breed_content where breed_id = (select id from breeds where name = 'Labrador Retriever')

select size, count(*) from breeds group by size order by count(*) desc

select coat_length, count(*) from breeds group by coat_length order by count(*) desc

select * from breed_content

-- 6. Average height and weight by breed size (males)
SELECT 
    size,
    COUNT(*) as breed_count,
    ROUND(AVG(weight_male_min), 1) as avg_male_weight_min,
    ROUND(AVG(weight_male_max), 1) as avg_male_weight_max,
    ROUND(AVG(height_male_min), 1) as avg_male_height_min,
    ROUND(AVG(height_male_max), 1) as avg_male_height_max
FROM breeds 
WHERE size IS NOT NULL 
    AND weight_male_min IS NOT NULL 
    AND weight_male_max IS NOT NULL
    AND height_male_min IS NOT NULL 
    AND height_male_max IS NOT NULL
GROUP BY size
ORDER BY avg_male_weight_min ASC;

-- 7. Average height and weight by breed size (females)
SELECT 
    size,
    COUNT(*) as breed_count,
    ROUND(AVG(weight_female_min), 1) as avg_female_weight_min,
    ROUND(AVG(weight_female_max), 1) as avg_female_weight_max,
    ROUND(AVG(height_female_min), 1) as avg_female_height_min,
    ROUND(AVG(height_female_max), 1) as avg_female_height_max
FROM breeds 
WHERE size IS NOT NULL 
    AND weight_female_min IS NOT NULL 
    AND weight_female_max IS NOT NULL
    AND height_female_min IS NOT NULL 
    AND height_female_max IS NOT NULL
GROUP BY size
ORDER BY avg_female_weight_min ASC;

-- 8. Combined male and female averages by breed size
SELECT 
    size,
    COUNT(*) as breed_count,
    -- Male averages
    ROUND(AVG(weight_male_min), 1) as avg_male_weight_min,
    ROUND(AVG(weight_male_max), 1) as avg_male_weight_max,
    ROUND(AVG(height_male_min), 1) as avg_male_height_min,
    ROUND(AVG(height_male_max), 1) as avg_male_height_max,
    -- Female averages
    ROUND(AVG(weight_female_min), 1) as avg_female_weight_min,
    ROUND(AVG(weight_female_max), 1) as avg_female_weight_max,
    ROUND(AVG(height_female_min), 1) as avg_female_height_min,
    ROUND(AVG(height_female_max), 1) as avg_female_height_max,
    -- Weight and height ranges (max - min)
    ROUND(AVG(weight_male_max - weight_male_min), 1) as avg_male_weight_range,
    ROUND(AVG(weight_female_max - weight_female_min), 1) as avg_female_weight_range,
    ROUND(AVG(height_male_max - height_male_min), 1) as avg_male_height_range,
    ROUND(AVG(height_female_max - height_female_min), 1) as avg_female_height_range
FROM breeds 
WHERE size IS NOT NULL 
    AND weight_male_min IS NOT NULL 
    AND weight_male_max IS NOT NULL
    AND weight_female_min IS NOT NULL 
    AND weight_female_max IS NOT NULL
    AND height_male_min IS NOT NULL 
    AND height_male_max IS NOT NULL
    AND height_female_min IS NOT NULL 
    AND height_female_max IS NOT NULL
GROUP BY size
ORDER BY avg_male_weight_min ASC;

-- 9. Size category analysis with weight/height ratios
SELECT 
    size,
    COUNT(*) as breed_count,
    -- Average weight differences between males and females
    ROUND(AVG((weight_male_min + weight_male_max) / 2.0), 1) as avg_male_weight,
    ROUND(AVG((weight_female_min + weight_female_max) / 2.0), 1) as avg_female_weight,
    ROUND(AVG(((weight_male_min + weight_male_max) / 2.0) - ((weight_female_min + weight_female_max) / 2.0)), 1) as avg_weight_difference,
    -- Average height differences between males and females
    ROUND(AVG((height_male_min + height_male_max) / 2.0), 1) as avg_male_height,
    ROUND(AVG((height_female_min + height_female_max) / 2.0), 1) as avg_female_height,
    ROUND(AVG(((height_male_min + height_male_max) / 2.0) - ((height_female_min + height_female_max) / 2.0)), 1) as avg_height_difference
FROM breeds 
WHERE size IS NOT NULL 
    AND weight_male_min IS NOT NULL 
    AND weight_male_max IS NOT NULL
    AND weight_female_min IS NOT NULL 
    AND weight_female_max IS NOT NULL
    AND height_male_min IS NOT NULL 
    AND height_male_max IS NOT NULL
    AND height_female_min IS NOT NULL 
    AND height_female_max IS NOT NULL
GROUP BY size
ORDER BY avg_male_weight ASC;

-- 10. Data completeness analysis - percentage of missing data for each column
SELECT 
    'Total Breeds' as column_name,
    COUNT(*) as total_count,
    0 as missing_count,
    0.0 as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'slug' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(slug) as missing_count,
    ROUND((COUNT(*) - COUNT(slug)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'name' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(name) as missing_count,
    ROUND((COUNT(*) - COUNT(name)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'exercise' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(exercise) as missing_count,
    ROUND((COUNT(*) - COUNT(exercise)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'shedding' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(shedding) as missing_count,
    ROUND((COUNT(*) - COUNT(shedding)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'grooming' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(grooming) as missing_count,
    ROUND((COUNT(*) - COUNT(grooming)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'trainability' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(trainability) as missing_count,
    ROUND((COUNT(*) - COUNT(trainability)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'size' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(size) as missing_count,
    ROUND((COUNT(*) - COUNT(size)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'coat_length' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(coat_length) as missing_count,
    ROUND((COUNT(*) - COUNT(coat_length)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'purpose' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(purpose) as missing_count,
    ROUND((COUNT(*) - COUNT(purpose)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'origin_regions' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(origin_regions) as missing_count,
    ROUND((COUNT(*) - COUNT(origin_regions)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'coat_texture' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(coat_texture) as missing_count,
    ROUND((COUNT(*) - COUNT(coat_texture)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'coat_density' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(coat_density) as missing_count,
    ROUND((COUNT(*) - COUNT(coat_density)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'brushing_frequency' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(brushing_frequency) as missing_count,
    ROUND((COUNT(*) - COUNT(brushing_frequency)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'weight_male_min' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(weight_male_min) as missing_count,
    ROUND((COUNT(*) - COUNT(weight_male_min)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'weight_male_max' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(weight_male_max) as missing_count,
    ROUND((COUNT(*) - COUNT(weight_male_max)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'weight_female_min' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(weight_female_min) as missing_count,
    ROUND((COUNT(*) - COUNT(weight_female_min)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'weight_female_max' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(weight_female_max) as missing_count,
    ROUND((COUNT(*) - COUNT(weight_female_max)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'height_male_min' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(height_male_min) as missing_count,
    ROUND((COUNT(*) - COUNT(height_male_min)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'height_male_max' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(height_male_max) as missing_count,
    ROUND((COUNT(*) - COUNT(height_male_max)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'height_female_min' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(height_female_min) as missing_count,
    ROUND((COUNT(*) - COUNT(height_female_min)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'height_female_max' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(height_female_max) as missing_count,
    ROUND((COUNT(*) - COUNT(height_female_max)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'walk_mileage_per_week' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(walk_mileage_per_week) as missing_count,
    ROUND((COUNT(*) - COUNT(walk_mileage_per_week)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'activity_minutes_per_day' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(activity_minutes_per_day) as missing_count,
    ROUND((COUNT(*) - COUNT(activity_minutes_per_day)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'life_expectancy_min' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(life_expectancy_min) as missing_count,
    ROUND((COUNT(*) - COUNT(life_expectancy_min)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'life_expectancy_max' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(life_expectancy_max) as missing_count,
    ROUND((COUNT(*) - COUNT(life_expectancy_max)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'breed_group' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(breed_group) as missing_count,
    ROUND((COUNT(*) - COUNT(breed_group)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'images' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(images) as missing_count,
    ROUND((COUNT(*) - COUNT(images)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'source_count' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(source_count) as missing_count,
    ROUND((COUNT(*) - COUNT(source_count)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'confidence_score' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(confidence_score) as missing_count,
    ROUND((COUNT(*) - COUNT(confidence_score)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
UNION ALL
SELECT 
    'needs_review' as column_name,
    COUNT(*) as total_count,
    COUNT(*) - COUNT(needs_review) as missing_count,
    ROUND((COUNT(*) - COUNT(needs_review)) * 100.0 / COUNT(*), 2) as missing_percentage
FROM breeds
ORDER BY missing_percentage DESC;

-- 11. Summary of data completeness by category
SELECT 
    'Core Traits (exercise, shedding, grooming, trainability)' as category,
    ROUND(AVG(CASE WHEN exercise IS NULL THEN 100.0 ELSE 0.0 END + 
              CASE WHEN shedding IS NULL THEN 100.0 ELSE 0.0 END + 
              CASE WHEN grooming IS NULL THEN 100.0 ELSE 0.0 END + 
              CASE WHEN trainability IS NULL THEN 100.0 ELSE 0.0 END) / 4.0, 2) as avg_missing_percentage
FROM breeds
UNION ALL
SELECT 
    'Physical Measurements (weights and heights)' as category,
    ROUND(AVG(CASE WHEN weight_male_min IS NULL THEN 100.0 ELSE 0.0 END + 
              CASE WHEN weight_male_max IS NULL THEN 100.0 ELSE 0.0 END + 
              CASE WHEN weight_female_min IS NULL THEN 100.0 ELSE 0.0 END + 
              CASE WHEN weight_female_max IS NULL THEN 100.0 ELSE 0.0 END +
              CASE WHEN height_male_min IS NULL THEN 100.0 ELSE 0.0 END + 
              CASE WHEN height_male_max IS NULL THEN 100.0 ELSE 0.0 END + 
              CASE WHEN height_female_min IS NULL THEN 100.0 ELSE 0.0 END + 
              CASE WHEN height_female_max IS NULL THEN 100.0 ELSE 0.0 END) / 8.0, 2) as avg_missing_percentage
FROM breeds
UNION ALL
SELECT 
    'Activity Requirements (exercise time, walking)' as category,
    ROUND(AVG(CASE WHEN walk_mileage_per_week IS NULL THEN 100.0 ELSE 0.0 END + 
              CASE WHEN activity_minutes_per_day IS NULL THEN 100.0 ELSE 0.0 END) / 2.0, 2) as avg_missing_percentage
FROM breeds
UNION ALL
SELECT 
    'Appearance Details (coat, size, texture)' as category,
    ROUND(AVG(CASE WHEN size IS NULL THEN 100.0 ELSE 0.0 END + 
              CASE WHEN coat_length IS NULL THEN 100.0 ELSE 0.0 END + 
              CASE WHEN coat_texture IS NULL THEN 100.0 ELSE 0.0 END +
              CASE WHEN coat_density IS NULL THEN 100.0 ELSE 0.0 END +
              CASE WHEN brushing_frequency IS NULL THEN 100.0 ELSE 0.0 END) / 5.0, 2) as avg_missing_percentage
FROM breeds
UNION ALL
SELECT 
    'Origin & Purpose (purpose, origin_regions)' as category,
    ROUND(AVG(CASE WHEN purpose IS NULL THEN 100.0 ELSE 0.0 END + 
              CASE WHEN origin_regions IS NULL THEN 100.0 ELSE 0.0 END) / 2.0, 2) as avg_missing_percentage
FROM breeds
ORDER BY avg_missing_percentage DESC;

select * from new_breeds where canonical_name like '%Chihuahua%'
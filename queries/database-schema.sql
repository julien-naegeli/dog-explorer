-- Database Schema Overview
-- Use this to understand the structure before writing queries

-- ===========================================
-- TABLE STRUCTURE
-- ===========================================

-- Show all tables
.tables

-- Describe breeds table structure
PRAGMA table_info(breeds);

-- Describe health_risks table
PRAGMA table_info(health_risks);

-- Describe health_tests table  
PRAGMA table_info(health_tests);

-- Describe breed_sources table
PRAGMA table_info(breed_sources);

-- ===========================================
-- SAMPLE DATA INSPECTION
-- ===========================================

-- Sample breeds data
SELECT * FROM breeds LIMIT 5;

-- Sample health risks
SELECT * FROM health_risks LIMIT 5;

-- Sample health tests
SELECT * FROM health_tests LIMIT 5;

-- Sample breed sources
SELECT * FROM breed_sources LIMIT 5;

-- ===========================================
-- DATA OVERVIEW
-- ===========================================

-- Total counts
SELECT 'breeds' as table_name, COUNT(*) as count FROM breeds
UNION ALL
SELECT 'health_risks', COUNT(*) FROM health_risks
UNION ALL  
SELECT 'health_tests', COUNT(*) FROM health_tests
UNION ALL
SELECT 'breed_sources', COUNT(*) FROM breed_sources;

-- Field completeness for key breed attributes
SELECT 
    COUNT(*) as total_breeds,
    SUM(CASE WHEN exercise IS NOT NULL THEN 1 ELSE 0 END) as has_exercise,
    SUM(CASE WHEN grooming IS NOT NULL THEN 1 ELSE 0 END) as has_grooming,
    SUM(CASE WHEN trainability IS NOT NULL THEN 1 ELSE 0 END) as has_trainability,
    SUM(CASE WHEN size IS NOT NULL THEN 1 ELSE 0 END) as has_size,
    SUM(CASE WHEN weight_male_min IS NOT NULL THEN 1 ELSE 0 END) as has_male_weight,
    SUM(CASE WHEN height_male_min IS NOT NULL THEN 1 ELSE 0 END) as has_male_height,
    SUM(CASE WHEN life_expectancy_min IS NOT NULL THEN 1 ELSE 0 END) as has_lifespan
FROM breeds;

-- Unique values in categorical fields
SELECT 'size' as field, size as value, COUNT(*) as count 
FROM breeds WHERE size IS NOT NULL 
GROUP BY size
UNION ALL
SELECT 'coat_length', coat_length, COUNT(*) 
FROM breeds WHERE coat_length IS NOT NULL 
GROUP BY coat_length
UNION ALL
SELECT 'breed_group', breed_group, COUNT(*) 
FROM breeds WHERE breed_group IS NOT NULL 
GROUP BY breed_group
ORDER BY field, count DESC;



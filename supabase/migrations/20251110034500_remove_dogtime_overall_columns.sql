-- Remove the overall rating columns that aren't needed

ALTER TABLE dogtime_breeds DROP COLUMN IF EXISTS adaptability_overall;
ALTER TABLE dogtime_breeds DROP COLUMN IF EXISTS friendliness_overall;
ALTER TABLE dogtime_breeds DROP COLUMN IF EXISTS health_grooming_overall;
ALTER TABLE dogtime_breeds DROP COLUMN IF EXISTS trainability_overall;
ALTER TABLE dogtime_breeds DROP COLUMN IF EXISTS exercise_overall;


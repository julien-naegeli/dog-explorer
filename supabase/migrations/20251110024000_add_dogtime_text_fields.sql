-- Add text content, measurement, and overall rating columns to dogtime_breeds table

-- Text content columns
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS description text;
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS overview text;
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS history text;
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS size_description text;
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS personality text;
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS care text;
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS coat_color_and_grooming text;
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS children_and_other_pets text;
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS rescue_groups text;

-- Basic info columns
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS origin text;
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS breed_group text;
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS also_known_as text;

-- Additional text columns
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS health_summary text;
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS behavioral_traits text;
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS temperament_description text;
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS training_tips text;
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS training_socialization_description text;
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS coat_description text;

-- Physical measurement columns (integers)
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS weight_min integer;
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS weight_max integer;
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS height_min integer;
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS height_max integer;
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS lifespan_min integer;
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS lifespan_max integer;

-- Optional "overall" rating columns (1-5 scale)
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS adaptability_overall integer;
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS friendliness_overall integer;
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS health_grooming_overall integer;
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS trainability_overall integer;
ALTER TABLE dogtime_breeds ADD COLUMN IF NOT EXISTS exercise_overall integer;

-- Update raw_data column from text to jsonb for better querying
-- First, convert existing text data to jsonb if it exists
DO $$ 
BEGIN
  -- Check if raw_data is text type
  IF EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_name = 'dogtime_breeds' 
    AND column_name = 'raw_data' 
    AND data_type = 'text'
  ) THEN
    -- Convert text to jsonb, handling null and invalid JSON
    ALTER TABLE dogtime_breeds 
    ALTER COLUMN raw_data TYPE jsonb 
    USING CASE 
      WHEN raw_data IS NULL OR raw_data = '' THEN NULL
      WHEN raw_data::text ~ '^\s*\{' OR raw_data::text ~ '^\s*\[' THEN raw_data::jsonb
      ELSE NULL
    END;
  END IF;
END $$;

-- Add indexes for commonly queried text fields
CREATE INDEX IF NOT EXISTS idx_dogtime_breeds_breed_group ON dogtime_breeds(breed_group);
CREATE INDEX IF NOT EXISTS idx_dogtime_breeds_origin ON dogtime_breeds(origin);

-- Add check constraints for rating columns (1-5 scale)
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_adaptability_overall') THEN
    ALTER TABLE dogtime_breeds ADD CONSTRAINT chk_adaptability_overall 
      CHECK (adaptability_overall IS NULL OR (adaptability_overall >= 1 AND adaptability_overall <= 5));
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_friendliness_overall') THEN
    ALTER TABLE dogtime_breeds ADD CONSTRAINT chk_friendliness_overall 
      CHECK (friendliness_overall IS NULL OR (friendliness_overall >= 1 AND friendliness_overall <= 5));
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_health_grooming_overall') THEN
    ALTER TABLE dogtime_breeds ADD CONSTRAINT chk_health_grooming_overall 
      CHECK (health_grooming_overall IS NULL OR (health_grooming_overall >= 1 AND health_grooming_overall <= 5));
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_trainability_overall') THEN
    ALTER TABLE dogtime_breeds ADD CONSTRAINT chk_trainability_overall 
      CHECK (trainability_overall IS NULL OR (trainability_overall >= 1 AND trainability_overall <= 5));
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_exercise_overall') THEN
    ALTER TABLE dogtime_breeds ADD CONSTRAINT chk_exercise_overall 
      CHECK (exercise_overall IS NULL OR (exercise_overall >= 1 AND exercise_overall <= 5));
  END IF;
END $$;

-- Add check constraints for measurement columns
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_weight_range') THEN
    ALTER TABLE dogtime_breeds ADD CONSTRAINT chk_weight_range 
      CHECK (weight_min IS NULL OR weight_max IS NULL OR weight_min <= weight_max);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_height_range') THEN
    ALTER TABLE dogtime_breeds ADD CONSTRAINT chk_height_range 
      CHECK (height_min IS NULL OR height_max IS NULL OR height_min <= height_max);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_lifespan_range') THEN
    ALTER TABLE dogtime_breeds ADD CONSTRAINT chk_lifespan_range 
      CHECK (lifespan_min IS NULL OR lifespan_max IS NULL OR lifespan_min <= lifespan_max);
  END IF;
END $$;

-- Comment on table for documentation
COMMENT ON TABLE dogtime_breeds IS 'DogTime breed data with ratings, text content, and physical measurements';


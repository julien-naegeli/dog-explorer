-- Add popularity_level column to breeds table
-- This is a 1-5 tier derived from dogell rank and gooddog level

ALTER TABLE breeds 
ADD COLUMN IF NOT EXISTS popularity_level SMALLINT 
CHECK (popularity_level BETWEEN 1 AND 5);

COMMENT ON COLUMN breeds.popularity_level IS 'Popularity tier 1-5 derived from dogell rank and gooddog level';


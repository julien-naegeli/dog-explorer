-- Add normalized living environment boolean columns
-- These replace the inconsistent text-based living_environment field

-- Suitable environment columns (can the breed live here?)
ALTER TABLE breeds ADD COLUMN IF NOT EXISTS living_suitable_urban BOOLEAN DEFAULT FALSE;
ALTER TABLE breeds ADD COLUMN IF NOT EXISTS living_suitable_suburban BOOLEAN DEFAULT FALSE;
ALTER TABLE breeds ADD COLUMN IF NOT EXISTS living_suitable_rural BOOLEAN DEFAULT FALSE;

-- Ideal environment columns (is this the best environment for the breed?)
ALTER TABLE breeds ADD COLUMN IF NOT EXISTS living_ideal_urban BOOLEAN DEFAULT FALSE;
ALTER TABLE breeds ADD COLUMN IF NOT EXISTS living_ideal_suburban BOOLEAN DEFAULT FALSE;
ALTER TABLE breeds ADD COLUMN IF NOT EXISTS living_ideal_rural BOOLEAN DEFAULT FALSE;

-- Source tracking column for debugging/auditing
ALTER TABLE breeds ADD COLUMN IF NOT EXISTS living_environment_source TEXT
  CHECK (living_environment_source IN ('parsed', 'inferred_from_ratings', 'manual'));

-- Add comments for documentation
COMMENT ON COLUMN breeds.living_suitable_urban IS 'Whether the breed can live in an urban/apartment environment';
COMMENT ON COLUMN breeds.living_suitable_suburban IS 'Whether the breed can live in a suburban environment with a yard';
COMMENT ON COLUMN breeds.living_suitable_rural IS 'Whether the breed can live in a rural/country environment';
COMMENT ON COLUMN breeds.living_ideal_urban IS 'Whether urban/apartment is an ideal environment for this breed';
COMMENT ON COLUMN breeds.living_ideal_suburban IS 'Whether suburban is an ideal environment for this breed';
COMMENT ON COLUMN breeds.living_ideal_rural IS 'Whether rural/country is an ideal environment for this breed';
COMMENT ON COLUMN breeds.living_environment_source IS 'How the living environment values were determined: parsed from text, inferred from ratings, or manually set';

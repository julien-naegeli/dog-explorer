-- Create unified breeds table
-- This table consolidates data from all source tables (akc, chewy, dogell, dogtime, gooddog, kennelclubuk, wagwalking)

CREATE TABLE breeds (
  id SERIAL PRIMARY KEY,
  
  -- Core identity
  slug TEXT UNIQUE NOT NULL,                    -- kebab-case canonical (e.g., "golden-retriever")
  canonical_name TEXT NOT NULL,                 -- Display name (prefer AKC)
  alternate_names TEXT[],                       -- Also known as / aliases
  
  -- Classification
  breed_group TEXT,                             -- e.g., "Sporting", "Hound", "Working"
  akc_group TEXT,                               -- AKC-specific classification
  fci_group TEXT,                               -- FCI classification
  ukc_group TEXT,                               -- UKC classification  
  breed_type TEXT,                              -- purebred, mixed, designer
  is_mix_breed BOOLEAN DEFAULT false,
  parent_breeds TEXT[],                         -- For mixes
  
  -- Size (normalized)
  size_category TEXT,                           -- toy, small, medium, large, giant
  
  -- Weight (lbs)
  weight_min_lbs REAL,
  weight_max_lbs REAL,
  weight_male_min_lbs REAL,
  weight_male_max_lbs REAL,
  weight_female_min_lbs REAL,
  weight_female_max_lbs REAL,
  
  -- Height (inches)
  height_min_inches REAL,
  height_max_inches REAL,
  height_male_min_inches REAL,
  height_male_max_inches REAL,
  height_female_min_inches REAL,
  height_female_max_inches REAL,
  
  -- Lifespan
  lifespan_min_years INTEGER,
  lifespan_max_years INTEGER,
  
  -- Coat
  coat_type TEXT[],                             -- ["Double", "Wiry"]
  coat_length TEXT,                             -- hairless, short, medium, long
  coat_texture TEXT,                            -- smooth, wiry, curly, wavy
  coat_colors TEXT[],                           -- Array of colors
  hypoallergenic BOOLEAN,
  
  -- Numeric Ratings (1-5 scale, AI-normalized)
  -- Temperament/Social
  rating_affectionate_with_family SMALLINT CHECK (rating_affectionate_with_family BETWEEN 1 AND 5),
  rating_good_with_children SMALLINT CHECK (rating_good_with_children BETWEEN 1 AND 5),
  rating_good_with_other_dogs SMALLINT CHECK (rating_good_with_other_dogs BETWEEN 1 AND 5),
  rating_good_with_cats SMALLINT CHECK (rating_good_with_cats BETWEEN 1 AND 5),
  rating_good_with_strangers SMALLINT CHECK (rating_good_with_strangers BETWEEN 1 AND 5),
  rating_playfulness SMALLINT CHECK (rating_playfulness BETWEEN 1 AND 5),
  
  -- Behavior
  rating_barking_level SMALLINT CHECK (rating_barking_level BETWEEN 1 AND 5),
  rating_prey_drive SMALLINT CHECK (rating_prey_drive BETWEEN 1 AND 5),
  rating_wanderlust SMALLINT CHECK (rating_wanderlust BETWEEN 1 AND 5),
  rating_mouthiness SMALLINT CHECK (rating_mouthiness BETWEEN 1 AND 5),
  rating_watchdog_instinct SMALLINT CHECK (rating_watchdog_instinct BETWEEN 1 AND 5),
  rating_territorial SMALLINT CHECK (rating_territorial BETWEEN 1 AND 5),
  
  -- Training/Intelligence
  rating_trainability SMALLINT CHECK (rating_trainability BETWEEN 1 AND 5),
  rating_intelligence SMALLINT CHECK (rating_intelligence BETWEEN 1 AND 5),
  rating_mental_stimulation_needs SMALLINT CHECK (rating_mental_stimulation_needs BETWEEN 1 AND 5),
  
  -- Care Requirements
  rating_exercise_needs SMALLINT CHECK (rating_exercise_needs BETWEEN 1 AND 5),
  rating_energy_level SMALLINT CHECK (rating_energy_level BETWEEN 1 AND 5),
  rating_grooming_needs SMALLINT CHECK (rating_grooming_needs BETWEEN 1 AND 5),
  rating_shedding_level SMALLINT CHECK (rating_shedding_level BETWEEN 1 AND 5),
  rating_drooling_level SMALLINT CHECK (rating_drooling_level BETWEEN 1 AND 5),
  rating_general_health SMALLINT CHECK (rating_general_health BETWEEN 1 AND 5),
  
  -- Adaptability
  rating_apartment_suitability SMALLINT CHECK (rating_apartment_suitability BETWEEN 1 AND 5),
  rating_tolerates_being_alone SMALLINT CHECK (rating_tolerates_being_alone BETWEEN 1 AND 5),
  rating_cold_weather_tolerance SMALLINT CHECK (rating_cold_weather_tolerance BETWEEN 1 AND 5),
  rating_hot_weather_tolerance SMALLINT CHECK (rating_hot_weather_tolerance BETWEEN 1 AND 5),
  rating_sensitivity_level SMALLINT CHECK (rating_sensitivity_level BETWEEN 1 AND 5),
  rating_good_for_novice_owners SMALLINT CHECK (rating_good_for_novice_owners BETWEEN 1 AND 5),
  
  -- Composite scores (AI-computed averages)
  rating_overall_adaptability SMALLINT CHECK (rating_overall_adaptability BETWEEN 1 AND 5),
  rating_overall_friendliness SMALLINT CHECK (rating_overall_friendliness BETWEEN 1 AND 5),
  rating_overall_health_grooming SMALLINT CHECK (rating_overall_health_grooming BETWEEN 1 AND 5),
  rating_overall_trainability SMALLINT CHECK (rating_overall_trainability BETWEEN 1 AND 5),
  
  -- Text Descriptions
  description_short TEXT,                       -- 1-2 sentence summary
  description_full TEXT,                        -- Full breed description
  text_history TEXT,                            -- Breed history/origin
  text_temperament TEXT,                        -- Personality/temperament
  text_appearance TEXT,                         -- Physical appearance
  text_health TEXT,                             -- Health concerns and info
  text_grooming TEXT,                           -- Grooming requirements
  text_exercise TEXT,                           -- Exercise needs
  text_training TEXT,                           -- Training tips
  text_nutrition TEXT,                          -- Diet/feeding
  text_children_pets TEXT,                      -- With kids and other animals
  text_living_needs TEXT,                       -- Apartment/house/yard needs
  
  -- Structured text
  highlights TEXT[],                            -- Key points/highlights
  personality_traits TEXT[],                    -- ["Loyal", "Energetic", "Playful"]
  common_health_issues TEXT[],                  -- Known health problems
  recommended_tests TEXT[],                     -- Health screening tests
  
  -- Origin and Purpose
  country_of_origin TEXT,
  origin_regions TEXT[],
  date_of_origin TEXT,                          -- "1800s", "Ancient"
  original_purpose TEXT,                        -- What bred for
  bred_for TEXT[],                              -- ["Hunting", "Companion"]
  ancestry TEXT,
  
  -- Physical Standard (from Kennel Club UK)
  physical_standard JSONB,                      -- {head, eyes, ears, body, tail, gait, faults}
  general_appearance TEXT,
  
  -- Capability Flags
  capability_service_dog BOOLEAN,
  capability_therapy_dog BOOLEAN,
  capability_search_rescue BOOLEAN,
  capability_scent_detection BOOLEAN,
  capability_guard_dog BOOLEAN,
  capability_herding BOOLEAN,
  capability_hunting BOOLEAN,
  
  -- Care Specifics
  exercise_minutes_per_day INTEGER,             -- e.g., 60
  exercise_miles_per_week REAL,                 -- e.g., 10.5
  exercise_time_text TEXT,                      -- "Up to 1 hour per day"
  favorite_activities TEXT[],
  brushing_frequency TEXT,                      -- "Daily", "Weekly"
  needs_professional_grooming BOOLEAN,
  cups_per_day REAL,
  daily_food_cost_min REAL,
  daily_food_cost_max REAL,
  monthly_food_cost_min REAL,
  monthly_food_cost_max REAL,
  price_range_min INTEGER,
  price_range_max INTEGER,
  popularity_rank INTEGER,
  
  -- Media and Metadata
  images JSONB,                                 -- [{url, alt, source}]
  related_breeds TEXT[],                        -- Similar breeds
  sources JSONB,                                -- [{table, url, fetched_at}]
  source_confidence JSONB,                      -- Per-field confidence scores
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for common queries
CREATE INDEX idx_breeds_slug ON breeds(slug);
CREATE INDEX idx_breeds_canonical_name ON breeds(canonical_name);
CREATE INDEX idx_breeds_breed_group ON breeds(breed_group);
CREATE INDEX idx_breeds_size_category ON breeds(size_category);
CREATE INDEX idx_breeds_is_mix ON breeds(is_mix_breed);
CREATE INDEX idx_breeds_hypoallergenic ON breeds(hypoallergenic);

-- GIN index for array searches
CREATE INDEX idx_breeds_alternate_names ON breeds USING GIN(alternate_names);
CREATE INDEX idx_breeds_personality_traits ON breeds USING GIN(personality_traits);

-- Enable RLS
ALTER TABLE breeds ENABLE ROW LEVEL SECURITY;

-- Public read policy
CREATE POLICY "Allow public read access" ON breeds FOR SELECT USING (true);

-- Comment
COMMENT ON TABLE breeds IS 'Unified breed data consolidated from akc, chewy, dogell, dogtime, gooddog, kennelclubuk, and wagwalking sources';





-- Dog Breeds Explorer - Initial Schema Migration for Supabase
-- Generated from SQLite schema conversion
-- 24 tables total: 9 core breed tables + 8 extended data tables + 7 source scraper tables

-- Core breeds table with normalized data
CREATE TABLE breeds (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  
  -- Core traits (1-5 scale)
  exercise INTEGER,
  shedding INTEGER,
  grooming INTEGER,
  trainability INTEGER,
  
  -- Size and physical characteristics
  size TEXT,
  coat_length TEXT,
  
  -- Additional fields
  purpose TEXT,
  origin_regions TEXT,
  coat_texture TEXT,
  coat_density TEXT,
  brushing_frequency TEXT,
  
  -- Weight ranges in pounds
  weight_male_min INTEGER,
  weight_male_max INTEGER,
  weight_female_min INTEGER,
  weight_female_max INTEGER,
  
  -- Height ranges in inches
  height_male_min INTEGER,
  height_male_max INTEGER,
  height_female_min INTEGER,
  height_female_max INTEGER,
  
  -- Exercise requirements
  walk_mileage_per_week INTEGER,
  activity_minutes_per_day INTEGER,
  
  -- Lifespan in years
  life_expectancy_min INTEGER,
  life_expectancy_max INTEGER,
  
  -- Breed classification
  breed_group TEXT,
  
  -- Images (JSON array of URLs)
  images JSONB,
  
  -- Data quality and source information
  source_count INTEGER,
  confidence_score REAL,
  needs_review BOOLEAN DEFAULT FALSE,
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Health risks table
CREATE TABLE health_risks (
  id SERIAL PRIMARY KEY,
  breed_id INTEGER REFERENCES breeds(id) ON DELETE CASCADE,
  condition TEXT NOT NULL,
  sources JSONB,
  severity TEXT
);

-- Health tests table
CREATE TABLE health_tests (
  id SERIAL PRIMARY KEY,
  breed_id INTEGER REFERENCES breeds(id) ON DELETE CASCADE,
  test_name TEXT NOT NULL,
  sources JSONB,
  required BOOLEAN
);

-- Source attribution table
CREATE TABLE breed_sources (
  id SERIAL PRIMARY KEY,
  breed_id INTEGER REFERENCES breeds(id) ON DELETE CASCADE,
  source_name TEXT NOT NULL,
  source_url TEXT,
  data_quality REAL,
  fields_provided JSONB
);

-- Breed aliases table
CREATE TABLE breed_aliases (
  id SERIAL PRIMARY KEY,
  breed_id INTEGER REFERENCES breeds(id) ON DELETE CASCADE,
  alias_name TEXT NOT NULL,
  alias_type TEXT
);

-- Breed relationships table
CREATE TABLE breed_relationships (
  id SERIAL PRIMARY KEY,
  child_breed_id INTEGER REFERENCES breeds(id) ON DELETE CASCADE,
  parent_breed_id INTEGER REFERENCES breeds(id) ON DELETE CASCADE,
  relationship_type TEXT NOT NULL,
  role TEXT,
  confidence REAL,
  sources JSONB
);

-- Breed content table
CREATE TABLE breed_content (
  id SERIAL PRIMARY KEY,
  breed_id INTEGER REFERENCES breeds(id) ON DELETE CASCADE,
  content_type TEXT NOT NULL,
  content TEXT NOT NULL,
  source_name TEXT NOT NULL,
  source_url TEXT
);

-- Breed standards table
CREATE TABLE breed_standards (
  id SERIAL PRIMARY KEY,
  breed_id INTEGER REFERENCES breeds(id) ON DELETE CASCADE,
  section_name TEXT NOT NULL,
  section_content TEXT NOT NULL,
  source_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Conflict resolutions table
CREATE TABLE conflict_resolutions (
  id SERIAL PRIMARY KEY,
  breed_id INTEGER REFERENCES breeds(id) ON DELETE CASCADE,
  field_name TEXT NOT NULL,
  input_values JSONB,
  resolved_value TEXT,
  resolution_method TEXT,
  confidence REAL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Extended breed data tables

-- Food and feeding information
CREATE TABLE breed_food_info (
  id SERIAL PRIMARY KEY,
  breed_id INTEGER NOT NULL REFERENCES breeds(id) ON DELETE CASCADE,
  cups_per_day TEXT,
  daily_cost_min REAL,
  daily_cost_max REAL,
  monthly_cost_min REAL,
  monthly_cost_max REAL,
  source_name TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Growth data by age milestones
CREATE TABLE breed_growth_data (
  id SERIAL PRIMARY KEY,
  breed_id INTEGER NOT NULL REFERENCES breeds(id) ON DELETE CASCADE,
  age_months INTEGER NOT NULL,
  male_height_inches REAL,
  male_weight_lbs REAL,
  female_height_inches REAL,
  female_weight_lbs REAL,
  source_name TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Coat colors
CREATE TABLE breed_coat_colors (
  id SERIAL PRIMARY KEY,
  breed_id INTEGER NOT NULL REFERENCES breeds(id) ON DELETE CASCADE,
  color TEXT NOT NULL,
  source_name TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Eye colors
CREATE TABLE breed_eye_colors (
  id SERIAL PRIMARY KEY,
  breed_id INTEGER NOT NULL REFERENCES breeds(id) ON DELETE CASCADE,
  color TEXT NOT NULL,
  source_name TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Nose colors
CREATE TABLE breed_nose_colors (
  id SERIAL PRIMARY KEY,
  breed_id INTEGER NOT NULL REFERENCES breeds(id) ON DELETE CASCADE,
  color TEXT NOT NULL,
  source_name TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Grooming tools
CREATE TABLE breed_grooming_tools (
  id SERIAL PRIMARY KEY,
  breed_id INTEGER NOT NULL REFERENCES breeds(id) ON DELETE CASCADE,
  tool_name TEXT NOT NULL,
  source_name TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Similar maintenance breeds
CREATE TABLE breed_similar_maintenance (
  id SERIAL PRIMARY KEY,
  breed_id INTEGER NOT NULL REFERENCES breeds(id) ON DELETE CASCADE,
  similar_breed_name TEXT NOT NULL,
  similarity_score INTEGER,
  source_name TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Similarly sized breeds
CREATE TABLE breed_similar_size (
  id SERIAL PRIMARY KEY,
  breed_id INTEGER NOT NULL REFERENCES breeds(id) ON DELETE CASCADE,
  similar_breed_name TEXT NOT NULL,
  similarity_score INTEGER,
  source_name TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Source scraper tables

-- AKC breeds table
CREATE TABLE akc_breeds (
  id SERIAL PRIMARY KEY,
  source_url TEXT NOT NULL,
  original_name TEXT NOT NULL,
  "group" TEXT,
  description_ld TEXT,
  about_the_breed TEXT,
  health_info TEXT,
  nutrition_info TEXT,
  grooming_info TEXT,
  exercise_info TEXT,
  training_info TEXT,
  affectionate_with_family TEXT,
  good_with_young_children TEXT,
  good_with_other_dogs TEXT,
  shedding_level TEXT,
  coat_grooming_frequency TEXT,
  drooling_level TEXT,
  openness_to_strangers TEXT,
  playfulness_level TEXT,
  watchdog_protective_nature TEXT,
  adaptability_level TEXT,
  trainability_level TEXT,
  energy_level TEXT,
  barking_level TEXT,
  mental_stimulation_needs TEXT,
  weight TEXT,
  height TEXT,
  life_expectancy TEXT,
  source TEXT DEFAULT 'akc',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- GoodDog breeds table
CREATE TABLE gooddog_breeds (
  id SERIAL PRIMARY KEY,
  original_name TEXT NOT NULL,
  exercise INTEGER,
  shedding INTEGER,
  grooming INTEGER,
  trainability INTEGER,
  size TEXT,
  source TEXT DEFAULT 'gooddog'
);

-- WagWalking breeds table
CREATE TABLE wagwalking_breeds (
  id SERIAL PRIMARY KEY,
  original_name TEXT NOT NULL,
  exercise INTEGER,
  shedding INTEGER,
  grooming INTEGER,
  trainability INTEGER,
  size TEXT,
  mix_of TEXT,
  source TEXT DEFAULT 'wagwalking'
);

-- Kennel Club UK breeds table
CREATE TABLE kennelclubuk_breeds (
  id SERIAL PRIMARY KEY,
  original_name TEXT NOT NULL,
  exercise INTEGER,
  shedding INTEGER,
  grooming INTEGER,
  trainability INTEGER,
  size TEXT,
  source TEXT DEFAULT 'kennelclub_uk'
);

-- Chewy breeds table
CREATE TABLE chewy_breeds (
  id SERIAL PRIMARY KEY,
  original_name TEXT NOT NULL,
  exercise INTEGER,
  shedding INTEGER,
  grooming INTEGER,
  trainability INTEGER,
  size TEXT,
  source TEXT DEFAULT 'chewy'
);

-- Dogell breeds table
CREATE TABLE dogell_breeds (
  id SERIAL PRIMARY KEY,
  source_url TEXT NOT NULL,
  original_name TEXT NOT NULL,
  activity_requirement TEXT,
  affection_level TEXT,
  akc_classification TEXT,
  allergy_friendliness TEXT,
  alone_time_tolerance TEXT,
  apartment_adaptability TEXT,
  availability TEXT,
  average_height TEXT,
  average_lifespan TEXT,
  average_weight TEXT,
  barking_frequency TEXT,
  bathing_needs TEXT,
  bite_risk_assessment TEXT,
  bite_strength_rating TEXT,
  breed_classification TEXT,
  breed_type TEXT,
  breeding_frequency TEXT,
  cat_friendly TEXT,
  child_compatibility TEXT,
  climate_tolerance TEXT,
  coat_characteristics TEXT,
  coat_colors TEXT,
  common_names_aliases TEXT,
  dog_friendly TEXT,
  draft_work_capability TEXT,
  drooling_tendency TEXT,
  energy_rating TEXT,
  fci_classification TEXT,
  food_consumption TEXT,
  good_for_first_time_owners TEXT,
  grooming_requirements TEXT,
  "group" TEXT,
  health_concerns TEXT,
  health_problems TEXT,
  height TEXT,
  hypoallergenic BOOLEAN DEFAULT FALSE,
  impulse_to_wander TEXT,
  intelligence_rating TEXT,
  kennel_club_recognition TEXT,
  lifestyle_adaptability TEXT,
  maritime_work_ability TEXT,
  military_service_background TEXT,
  mouthing_tendency TEXT,
  obesity_tendency TEXT,
  office_friendly TEXT,
  origin TEXT,
  parent_breeds TEXT,
  personality_traits TEXT,
  pet_compatibility TEXT,
  playful_nature TEXT,
  popularity_rank TEXT,
  pregnancy_duration TEXT,
  prey_drive TEXT,
  price_range TEXT,
  puppy_litter_size TEXT,
  reviews TEXT,
  scent_detection_ability TEXT,
  search_rescue_potential TEXT,
  senior_citizens_friendly TEXT,
  sensitivity_level TEXT,
  service_dog_capability TEXT,
  shedding_level TEXT,
  size_classification TEXT,
  sleeping_need TEXT,
  social_needs TEXT,
  stinkiness_rating TEXT,
  stranger_friendly TEXT,
  territorial_protection TEXT,
  therapy_work_suitability TEXT,
  training_difficulty TEXT,
  vet_care_frequency TEXT,
  watchdog_rating TEXT,
  weight_statistics TEXT,
  images JSONB,
  raw_data JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Rating fields (numeric 1-5)
  activity_requirement_exercise_need_rating INTEGER,
  affection_level_rating INTEGER,
  alone_time_tolerance_rating INTEGER,
  apartment_adaptability_rating INTEGER,
  availability_rating INTEGER,
  barking_frequency_rating INTEGER,
  bite_strength_rating_numeric INTEGER,
  cat_friendly_rating INTEGER,
  child_compatibility_rating INTEGER,
  dog_friendly_rating INTEGER,
  drooling_tendency_rating INTEGER,
  energy_rating_rating INTEGER,
  grooming_requirements_rating INTEGER,
  health_concerns_rating INTEGER,
  impulse_to_wander_or_roam_rating INTEGER,
  intelligence_rating_rating INTEGER,
  lifestyle_adaptability_rating INTEGER,
  mouthing_tendency_rating INTEGER,
  obesity_tendency_rating INTEGER,
  pet_compatibility_rating INTEGER,
  playful_nature_rating INTEGER,
  prey_drive_rating INTEGER,
  senior_citizens_friendly_rating INTEGER,
  sensitivity_level_rating INTEGER,
  shedding_level_rating INTEGER,
  sleeping_need_rating INTEGER,
  social_needs_rating INTEGER,
  stranger_friendly_rating INTEGER,
  territorial_protection_rating INTEGER,
  training_difficulty_rating INTEGER,
  user_ratings_rating INTEGER,
  watchdog_rating_rating INTEGER,
  
  -- Boolean fields
  allergy_friendliness_boolean BOOLEAN,
  draft_work_capability_boolean BOOLEAN,
  good_for_first_time_owners_boolean BOOLEAN,
  maritime_work_ability_boolean BOOLEAN,
  military_service_background_boolean BOOLEAN,
  office_friendly_boolean BOOLEAN,
  scent_detection_ability_boolean BOOLEAN,
  search_rescue_potential_boolean BOOLEAN,
  service_dog_capability_boolean BOOLEAN,
  therapy_work_suitability_boolean BOOLEAN,
  
  source TEXT DEFAULT 'dogell'
);

-- DogTime breeds table
CREATE TABLE dogtime_breeds (
  id SERIAL PRIMARY KEY,
  original_name TEXT NOT NULL,
  exercise INTEGER,
  shedding INTEGER,
  grooming INTEGER,
  trainability INTEGER,
  size TEXT,
  source TEXT DEFAULT 'dogtime'
);

-- Create indexes for better query performance
CREATE INDEX idx_breeds_slug ON breeds(slug);
CREATE INDEX idx_breeds_size ON breeds(size);
CREATE INDEX idx_breeds_exercise ON breeds(exercise);
CREATE INDEX idx_breeds_shedding ON breeds(shedding);
CREATE INDEX idx_breeds_grooming ON breeds(grooming);
CREATE INDEX idx_breeds_trainability ON breeds(trainability);
CREATE INDEX idx_breeds_name ON breeds(name);

CREATE INDEX idx_health_risks_breed_id ON health_risks(breed_id);
CREATE INDEX idx_health_tests_breed_id ON health_tests(breed_id);
CREATE INDEX idx_breed_sources_breed_id ON breed_sources(breed_id);
CREATE INDEX idx_breed_aliases_breed_id ON breed_aliases(breed_id);
CREATE INDEX idx_breed_relationships_child ON breed_relationships(child_breed_id);
CREATE INDEX idx_breed_relationships_parent ON breed_relationships(parent_breed_id);
CREATE INDEX idx_breed_content_breed_id ON breed_content(breed_id);
CREATE INDEX idx_breed_standards_breed_id ON breed_standards(breed_id);

CREATE INDEX idx_breed_food_info_breed_id ON breed_food_info(breed_id);
CREATE INDEX idx_breed_growth_data_breed_id ON breed_growth_data(breed_id);
CREATE INDEX idx_breed_coat_colors_breed_id ON breed_coat_colors(breed_id);
CREATE INDEX idx_breed_eye_colors_breed_id ON breed_eye_colors(breed_id);
CREATE INDEX idx_breed_nose_colors_breed_id ON breed_nose_colors(breed_id);
CREATE INDEX idx_breed_grooming_tools_breed_id ON breed_grooming_tools(breed_id);
CREATE INDEX idx_breed_similar_maintenance_breed_id ON breed_similar_maintenance(breed_id);
CREATE INDEX idx_breed_similar_size_breed_id ON breed_similar_size(breed_id);

-- Enable Row Level Security (will configure policies separately)
ALTER TABLE breeds ENABLE ROW LEVEL SECURITY;
ALTER TABLE health_risks ENABLE ROW LEVEL SECURITY;
ALTER TABLE health_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE breed_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE breed_aliases ENABLE ROW LEVEL SECURITY;
ALTER TABLE breed_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE breed_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE breed_standards ENABLE ROW LEVEL SECURITY;
ALTER TABLE conflict_resolutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE breed_food_info ENABLE ROW LEVEL SECURITY;
ALTER TABLE breed_growth_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE breed_coat_colors ENABLE ROW LEVEL SECURITY;
ALTER TABLE breed_eye_colors ENABLE ROW LEVEL SECURITY;
ALTER TABLE breed_nose_colors ENABLE ROW LEVEL SECURITY;
ALTER TABLE breed_grooming_tools ENABLE ROW LEVEL SECURITY;
ALTER TABLE breed_similar_maintenance ENABLE ROW LEVEL SECURITY;
ALTER TABLE breed_similar_size ENABLE ROW LEVEL SECURITY;
ALTER TABLE akc_breeds ENABLE ROW LEVEL SECURITY;
ALTER TABLE gooddog_breeds ENABLE ROW LEVEL SECURITY;
ALTER TABLE wagwalking_breeds ENABLE ROW LEVEL SECURITY;
ALTER TABLE kennelclubuk_breeds ENABLE ROW LEVEL SECURITY;
ALTER TABLE chewy_breeds ENABLE ROW LEVEL SECURITY;
ALTER TABLE dogell_breeds ENABLE ROW LEVEL SECURITY;
ALTER TABLE dogtime_breeds ENABLE ROW LEVEL SECURITY;

-- Create default public read policies (will be refined in step 12)
CREATE POLICY "Allow public read access" ON breeds FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON health_risks FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON health_tests FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON breed_sources FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON breed_aliases FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON breed_relationships FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON breed_content FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON breed_standards FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON breed_food_info FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON breed_growth_data FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON breed_coat_colors FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON breed_eye_colors FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON breed_nose_colors FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON breed_grooming_tools FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON breed_similar_maintenance FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON breed_similar_size FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON akc_breeds FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON gooddog_breeds FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON wagwalking_breeds FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON kennelclubuk_breeds FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON chewy_breeds FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON dogell_breeds FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON dogtime_breeds FOR SELECT USING (true);




-- Create akc_breeds table with full schema from SQLite
CREATE TABLE akc_breeds (
  id serial PRIMARY KEY,
  source_url text NOT NULL,
  original_name text NOT NULL,
  "group" text,
  description_ld text,
  about_the_breed text,
  health_info text,
  nutrition_info text,
  grooming_info text,
  exercise_info text,
  training_info text,
  affectionate_with_family integer,
  good_with_young_children integer,
  good_with_other_dogs integer,
  shedding_level integer,
  coat_grooming_frequency integer,
  drooling_level integer,
  openness_to_strangers integer,
  playfulness_level integer,
  watchdog_protective_nature integer,
  adaptability_level integer,
  trainability_level integer,
  energy_level integer,
  barking_level integer,
  mental_stimulation_needs integer,
  coat_type text,
  coat_length text,
  recommended_tests text,
  health_statement_link text,
  related_breeds text,
  images text,
  raw_data text,
  created_at timestamp DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_akc_breeds_name ON akc_breeds(original_name);

-- Enable RLS
ALTER TABLE akc_breeds ENABLE ROW LEVEL SECURITY;

-- Public read policy
CREATE POLICY "Allow public read access" ON akc_breeds FOR SELECT USING (true);


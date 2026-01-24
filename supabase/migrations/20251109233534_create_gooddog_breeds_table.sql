-- Create gooddog_breeds table with full schema from SQLite
CREATE TABLE gooddog_breeds (
  id serial PRIMARY KEY,
  source_url text NOT NULL,
  original_name text NOT NULL,
  description_ld text,
  lifespan_years_min integer,
  lifespan_years_max integer,
  affectionate_with_family integer,
  watchdog_level integer,
  playfulness integer,
  adaptability integer,
  social_needs integer,
  intelligence integer,
  good_with_dogs integer,
  good_with_kids integer,
  good_with_pets integer,
  good_with_strangers integer,
  good_service_dog integer,
  good_for_apartments integer,
  barking_level integer,
  trainability integer,
  exercise_needs integer,
  mental_exercise_needs integer,
  grooming_needs integer,
  drooling_level integer,
  popularity_level integer,
  height text,
  size text,
  colors text,
  coat_texture text,
  coat_type text,
  coat_length text,
  exercise_time text,
  favorite_activities text,
  brushing_frequency text,
  needs_professional_grooming boolean DEFAULT false,
  health_issues text,
  bred_for text,
  country_of_origin text,
  temperament_list text,
  related_breeds text,
  appearance text,
  grooming text,
  exercise text,
  training text,
  diet_and_nutrition text,
  health_issues_details text,
  history text,
  images text,
  raw_data text,
  created_at timestamp DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_gooddog_breeds_name ON gooddog_breeds(original_name);

-- Enable RLS
ALTER TABLE gooddog_breeds ENABLE ROW LEVEL SECURITY;

-- Public read policy
CREATE POLICY "Allow public read access" ON gooddog_breeds FOR SELECT USING (true);


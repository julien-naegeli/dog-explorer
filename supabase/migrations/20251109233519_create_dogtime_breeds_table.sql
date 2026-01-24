-- Create dogtime_breeds table with full schema from SQLite
CREATE TABLE dogtime_breeds (
  id serial PRIMARY KEY,
  source_url text NOT NULL,
  original_name text NOT NULL,
  adaptability integer,
  adapts_well_to_apartment_living integer,
  all_around_friendliness integer,
  best_family_dogs integer,
  dog_friendly integer,
  drooling_potential integer,
  easy_to_groom integer,
  easy_to_train integer,
  exercise_needs integer,
  friendly_toward_strangers integer,
  general_health integer,
  good_for_novice_dog_owners integer,
  health_and_grooming_needs integer,
  high_energy_level integer,
  intelligence integer,
  intensity integer,
  kid_friendly integer,
  potential_for_mouthiness integer,
  potential_for_playfulness integer,
  potential_for_weight_gain integer,
  prey_drive integer,
  sensitivity_level integer,
  shedding integer,
  size integer,
  tendency_to_bark_or_howl integer,
  tolerates_being_alone integer,
  tolerates_cold_weather integer,
  tolerates_hot_weather integer,
  trainability integer,
  wanderlust_potential integer,
  images text,
  raw_data text,
  created_at timestamp DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_dogtime_breeds_name ON dogtime_breeds(original_name);

-- Enable RLS
ALTER TABLE dogtime_breeds ENABLE ROW LEVEL SECURITY;

-- Public read policy
CREATE POLICY "Allow public read access" ON dogtime_breeds FOR SELECT USING (true);


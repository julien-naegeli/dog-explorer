-- Create wagwalking_breeds table with full schema from SQLite
CREATE TABLE wagwalking_breeds (
  id serial PRIMARY KEY,
  source_url text NOT NULL,
  original_name text NOT NULL,
  breed_overview text,
  description_ld text,
  weight_range text,
  height_range text,
  weight text,
  height text,
  male_height text,
  male_weight text,
  female_height text,
  female_weight text,
  eye_colors text,
  nose_colors text,
  coat_colors text,
  coat_texture text,
  coat_length text,
  coat_density text,
  brushes text,
  brushing_frequency text,
  activity_level text,
  walk_mileage_per_week text,
  activity_minutes_per_day text,
  origin_regions text,
  purpose text,
  date_of_origin text,
  ancestry text,
  lifespan text,
  food_consumption text,
  cups_per_day text,
  daily_cost_min real,
  daily_cost_max real,
  monthly_cost_min real,
  monthly_cost_max real,
  growth_by_month text,
  similar_maintenance_breeds text,
  similarly_sized_breeds text,
  mix_of text,
  health_risks text,
  top_breeders text,
  breed_history text,
  breed_appearance text,
  temperament text,
  activity_requirements text,
  images text,
  raw_data text,
  created_at timestamp DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_wagwalking_breeds_name ON wagwalking_breeds(original_name);

-- Enable RLS
ALTER TABLE wagwalking_breeds ENABLE ROW LEVEL SECURITY;

-- Public read policy
CREATE POLICY "Allow public read access" ON wagwalking_breeds FOR SELECT USING (true);


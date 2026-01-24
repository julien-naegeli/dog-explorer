-- Create kennelclubuk_breeds table with full schema from SQLite
CREATE TABLE kennelclubuk_breeds (
  id serial PRIMARY KEY,
  source_url text NOT NULL,
  original_name text NOT NULL,
  "group" text,
  size text,
  exercise text,
  size_of_home text,
  grooming text,
  coat_length text,
  sheds text,
  lifespan text,
  vulnerable_native_breed text,
  town_or_country text,
  size_of_garden text,
  breed_category text,
  breed_tagline text,
  about text,
  colors text,
  general_appearance text,
  characteristics text,
  temperament text,
  head_and_skull text,
  eyes text,
  ears text,
  mouth text,
  neck text,
  forequarters text,
  body text,
  hindquarters text,
  feet text,
  tail text,
  gait_movement text,
  coat text,
  colour text,
  size_standard text,
  faults text,
  note text,
  prospective_buyer_note text,
  images text,
  raw_data text,
  created_at timestamp DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_kennelclubuk_breeds_name ON kennelclubuk_breeds(original_name);

-- Enable RLS
ALTER TABLE kennelclubuk_breeds ENABLE ROW LEVEL SECURITY;

-- Public read policy
CREATE POLICY "Allow public read access" ON kennelclubuk_breeds FOR SELECT USING (true);


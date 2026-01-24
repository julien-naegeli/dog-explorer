-- Create chewy_breeds table with full schema from SQLite
CREATE TABLE chewy_breeds (
  id serial PRIMARY KEY,
  source_url text NOT NULL,
  original_name text NOT NULL,
  description_ld text,
  images text,
  raw_data text,
  created_at timestamp DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_chewy_breeds_name ON chewy_breeds(original_name);

-- Enable RLS
ALTER TABLE chewy_breeds ENABLE ROW LEVEL SECURITY;

-- Public read policy
CREATE POLICY "Allow public read access" ON chewy_breeds FOR SELECT USING (true);


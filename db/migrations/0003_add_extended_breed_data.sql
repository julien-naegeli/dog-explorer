-- Migration to add extended breed data from Wagwalking source
-- This includes food costs, growth data, colors, grooming tools, and breed similarities

-- Add additional columns to main breeds table
ALTER TABLE breeds ADD COLUMN purpose TEXT; -- "Sporting", "Companion", "Hunting", etc.
ALTER TABLE breeds ADD COLUMN origin_regions TEXT; -- Where the breed originated
ALTER TABLE breeds ADD COLUMN coat_texture TEXT; -- "straight", "curly", "wiry", etc.
ALTER TABLE breeds ADD COLUMN coat_density TEXT; -- "normal", "dense", "sparse"
ALTER TABLE breeds ADD COLUMN brushing_frequency TEXT; -- "daily", "weekly", "monthly"

-- Food and feeding information
CREATE TABLE IF NOT EXISTS breed_food_info (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  breed_id INTEGER NOT NULL REFERENCES breeds(id) ON DELETE CASCADE,
  cups_per_day TEXT, -- "1 cups", "2.5 cups", etc.
  daily_cost_min REAL, -- Parsed from "$1.20 - $1.40" format
  daily_cost_max REAL,
  monthly_cost_min REAL, -- Parsed from "$34.00 - $45.00" format  
  monthly_cost_max REAL,
  source_name TEXT NOT NULL, -- "wagwalking"
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Growth data by age milestones
CREATE TABLE IF NOT EXISTS breed_growth_data (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  breed_id INTEGER NOT NULL REFERENCES breeds(id) ON DELETE CASCADE,
  age_months INTEGER NOT NULL, -- 6, 12, 18, etc.
  male_height_inches REAL,
  male_weight_lbs REAL,
  female_height_inches REAL,
  female_weight_lbs REAL,
  source_name TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  UNIQUE(breed_id, age_months, source_name)
);

-- Coat colors (many-to-many since breeds can have multiple colors)
CREATE TABLE IF NOT EXISTS breed_coat_colors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  breed_id INTEGER NOT NULL REFERENCES breeds(id) ON DELETE CASCADE,
  color TEXT NOT NULL, -- "Black", "Brown", "White", etc.
  source_name TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  UNIQUE(breed_id, color, source_name)
);

-- Eye colors (many-to-many)  
CREATE TABLE IF NOT EXISTS breed_eye_colors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  breed_id INTEGER NOT NULL REFERENCES breeds(id) ON DELETE CASCADE,
  color TEXT NOT NULL, -- "Brown", "Blue", "Amber", etc.
  source_name TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  UNIQUE(breed_id, color, source_name)
);

-- Nose colors (many-to-many)
CREATE TABLE IF NOT EXISTS breed_nose_colors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  breed_id INTEGER NOT NULL REFERENCES breeds(id) ON DELETE CASCADE,
  color TEXT NOT NULL, -- "Black", "Brown", "Pink", etc.
  source_name TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  UNIQUE(breed_id, color, source_name)
);

-- Grooming tools/brushes needed (many-to-many)
CREATE TABLE IF NOT EXISTS breed_grooming_tools (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  breed_id INTEGER NOT NULL REFERENCES breeds(id) ON DELETE CASCADE,
  tool_name TEXT NOT NULL, -- "Pin Brush", "Slicker Brush", "Nail Clipper", etc.
  source_name TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  UNIQUE(breed_id, tool_name, source_name)
);

-- Similar maintenance breeds (breeds with similar care requirements)
CREATE TABLE IF NOT EXISTS breed_similar_maintenance (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  breed_id INTEGER NOT NULL REFERENCES breeds(id) ON DELETE CASCADE,
  similar_breed_name TEXT NOT NULL, -- Name of the similar breed
  similarity_score INTEGER, -- 0-100 percentage similarity
  source_name TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  UNIQUE(breed_id, similar_breed_name, source_name)
);

-- Similarly sized breeds (breeds with similar physical size)
CREATE TABLE IF NOT EXISTS breed_similar_size (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  breed_id INTEGER NOT NULL REFERENCES breeds(id) ON DELETE CASCADE,
  similar_breed_name TEXT NOT NULL, -- Name of the similar breed
  similarity_score INTEGER, -- 0-100 percentage similarity
  source_name TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  UNIQUE(breed_id, similar_breed_name, source_name)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_breed_food_info_breed_id ON breed_food_info(breed_id);
CREATE INDEX IF NOT EXISTS idx_breed_growth_data_breed_id ON breed_growth_data(breed_id);
CREATE INDEX IF NOT EXISTS idx_breed_growth_data_age ON breed_growth_data(age_months);
CREATE INDEX IF NOT EXISTS idx_breed_coat_colors_breed_id ON breed_coat_colors(breed_id);
CREATE INDEX IF NOT EXISTS idx_breed_coat_colors_color ON breed_coat_colors(color);
CREATE INDEX IF NOT EXISTS idx_breed_eye_colors_breed_id ON breed_eye_colors(breed_id);
CREATE INDEX IF NOT EXISTS idx_breed_nose_colors_breed_id ON breed_nose_colors(breed_id);
CREATE INDEX IF NOT EXISTS idx_breed_grooming_tools_breed_id ON breed_grooming_tools(breed_id);
CREATE INDEX IF NOT EXISTS idx_breed_similar_maintenance_breed_id ON breed_similar_maintenance(breed_id);
CREATE INDEX IF NOT EXISTS idx_breed_similar_size_breed_id ON breed_similar_size(breed_id);





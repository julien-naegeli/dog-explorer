-- Migration: Add mix breed tracking fields to new_breeds table

-- Add fields to identify and track mix breeds
ALTER TABLE new_breeds ADD COLUMN is_mixed_breed BOOLEAN DEFAULT FALSE;
ALTER TABLE new_breeds ADD COLUMN parent_breed_1 TEXT; -- Primary parent breed name
ALTER TABLE new_breeds ADD COLUMN parent_breed_2 TEXT; -- Secondary parent breed name
ALTER TABLE new_breeds ADD COLUMN parent_breed_confidence REAL; -- Confidence in parent breed identification (0-1)

-- Create breed_relationships table for new_breeds (similar to old one)
CREATE TABLE IF NOT EXISTS new_breed_relationships (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  child_breed_id INTEGER NOT NULL REFERENCES new_breeds(id) ON DELETE CASCADE,
  parent_breed_id INTEGER REFERENCES new_breeds(id) ON DELETE CASCADE, -- May be NULL if parent not in our database
  parent_breed_name TEXT NOT NULL, -- Always store parent name even if not in our DB
  relationship_type TEXT NOT NULL DEFAULT 'parent', -- 'parent', 'related', 'similar'
  role TEXT, -- 'primary', 'secondary' for mixes
  confidence REAL DEFAULT 0.8, -- 0-1 confidence in this relationship
  sources TEXT, -- JSON array of source names that provided this relationship
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_new_breeds_is_mixed_breed ON new_breeds(is_mixed_breed);
CREATE INDEX IF NOT EXISTS idx_new_breed_relationships_child ON new_breed_relationships(child_breed_id);
CREATE INDEX IF NOT EXISTS idx_new_breed_relationships_parent ON new_breed_relationships(parent_breed_id);
CREATE INDEX IF NOT EXISTS idx_new_breed_relationships_parent_name ON new_breed_relationships(parent_breed_name);



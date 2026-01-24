-- Create breed_name_mappings table for tracking how source rows map to unified breeds
-- This provides an audit trail and enables re-running the merge without re-matching

CREATE TABLE breed_name_mappings (
  id SERIAL PRIMARY KEY,
  
  -- The canonical breed identifier (links to breeds.slug after merge)
  canonical_id TEXT NOT NULL,
  
  -- Source identification
  source_table TEXT NOT NULL,                   -- e.g., "akc_breeds", "dogtime_breeds"
  source_id INTEGER NOT NULL,                   -- ID in the source table
  original_name TEXT NOT NULL,                  -- Original name from source
  normalized_name TEXT NOT NULL,                -- After normalization (lowercase, no hyphens, etc.)
  
  -- Matching metadata
  match_method TEXT NOT NULL,                   -- "exact", "alias", "token", "ai", "manual"
  match_confidence REAL,                        -- 0.0-1.0 confidence score
  matched_to_name TEXT,                         -- The name it was matched to (for non-exact matches)
  
  -- AI review fields (for Phase 5)
  ai_review_status TEXT,                        -- "pending", "reviewed", "confirmed", "rejected"
  ai_response TEXT,                             -- Raw AI response for auditing
  
  -- Manual override
  manual_override BOOLEAN DEFAULT false,        -- Set to true if manually corrected
  override_by TEXT,                             -- Who made the override
  override_reason TEXT,                         -- Why it was overridden
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Ensure uniqueness: one source row can only map to one canonical breed
  UNIQUE(source_table, source_id)
);

-- Indexes for common queries
CREATE INDEX idx_mappings_canonical_id ON breed_name_mappings(canonical_id);
CREATE INDEX idx_mappings_source_table ON breed_name_mappings(source_table);
CREATE INDEX idx_mappings_normalized_name ON breed_name_mappings(normalized_name);
CREATE INDEX idx_mappings_match_method ON breed_name_mappings(match_method);
CREATE INDEX idx_mappings_match_confidence ON breed_name_mappings(match_confidence);
CREATE INDEX idx_mappings_ai_review_status ON breed_name_mappings(ai_review_status);

-- Enable RLS
ALTER TABLE breed_name_mappings ENABLE ROW LEVEL SECURITY;

-- Public read policy
CREATE POLICY "Allow public read access" ON breed_name_mappings FOR SELECT USING (true);

-- Comment
COMMENT ON TABLE breed_name_mappings IS 'Tracks how each source table row maps to a unified breed, including match method and confidence';





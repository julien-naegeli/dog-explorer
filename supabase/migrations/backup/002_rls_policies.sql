-- Enhanced Row Level Security Policies for Dog Breeds Explorer
-- This migration adds more granular RLS policies for authenticated users

-- For write operations, you'll need to create authenticated users in Supabase Auth
-- or use service role key for admin operations

-- Drop existing basic policies (created in migration 001)
DROP POLICY IF EXISTS "Allow public read access" ON breeds;
DROP POLICY IF EXISTS "Allow public read access" ON health_risks;
DROP POLICY IF EXISTS "Allow public read access" ON health_tests;
DROP POLICY IF EXISTS "Allow public read access" ON breed_sources;
DROP POLICY IF EXISTS "Allow public read access" ON breed_aliases;
DROP POLICY IF EXISTS "Allow public read access" ON breed_relationships;
DROP POLICY IF EXISTS "Allow public read access" ON breed_content;
DROP POLICY IF EXISTS "Allow public read access" ON breed_standards;
DROP POLICY IF EXISTS "Allow public read access" ON breed_food_info;
DROP POLICY IF EXISTS "Allow public read access" ON breed_growth_data;
DROP POLICY IF EXISTS "Allow public read access" ON breed_coat_colors;
DROP POLICY IF EXISTS "Allow public read access" ON breed_eye_colors;
DROP POLICY IF EXISTS "Allow public read access" ON breed_nose_colors;
DROP POLICY IF EXISTS "Allow public read access" ON breed_grooming_tools;
DROP POLICY IF EXISTS "Allow public read access" ON breed_similar_maintenance;
DROP POLICY IF EXISTS "Allow public read access" ON breed_similar_size;
DROP POLICY IF EXISTS "Allow public read access" ON akc_breeds;
DROP POLICY IF EXISTS "Allow public read access" ON gooddog_breeds;
DROP POLICY IF EXISTS "Allow public read access" ON wagwalking_breeds;
DROP POLICY IF EXISTS "Allow public read access" ON kennelclubuk_breeds;
DROP POLICY IF EXISTS "Allow public read access" ON chewy_breeds;
DROP POLICY IF EXISTS "Allow public read access" ON dogell_breeds;
DROP POLICY IF EXISTS "Allow public read access" ON dogtime_breeds;

-- CORE BREED TABLES

-- Breeds table: Public read, authenticated write
CREATE POLICY "Public users can read all breeds"
  ON breeds FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert breeds"
  ON breeds FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update breeds"
  ON breeds FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete breeds"
  ON breeds FOR DELETE
  USING (auth.role() = 'authenticated');

-- Health Risks: Public read, authenticated write
CREATE POLICY "Public users can read health risks"
  ON health_risks FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can manage health risks"
  ON health_risks FOR ALL
  USING (auth.role() = 'authenticated');

-- Health Tests: Public read, authenticated write
CREATE POLICY "Public users can read health tests"
  ON health_tests FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can manage health tests"
  ON health_tests FOR ALL
  USING (auth.role() = 'authenticated');

-- Breed Sources: Public read, authenticated write
CREATE POLICY "Public users can read breed sources"
  ON breed_sources FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can manage breed sources"
  ON breed_sources FOR ALL
  USING (auth.role() = 'authenticated');

-- Breed Aliases: Public read, authenticated write
CREATE POLICY "Public users can read breed aliases"
  ON breed_aliases FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can manage breed aliases"
  ON breed_aliases FOR ALL
  USING (auth.role() = 'authenticated');

-- Breed Relationships: Public read, authenticated write
CREATE POLICY "Public users can read breed relationships"
  ON breed_relationships FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can manage breed relationships"
  ON breed_relationships FOR ALL
  USING (auth.role() = 'authenticated');

-- Breed Content: Public read, authenticated write
CREATE POLICY "Public users can read breed content"
  ON breed_content FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can manage breed content"
  ON breed_content FOR ALL
  USING (auth.role() = 'authenticated');

-- Breed Standards: Public read, authenticated write
CREATE POLICY "Public users can read breed standards"
  ON breed_standards FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can manage breed standards"
  ON breed_standards FOR ALL
  USING (auth.role() = 'authenticated');

-- Conflict Resolutions: Public read, authenticated write
CREATE POLICY "Public users can read conflict resolutions"
  ON conflict_resolutions FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can manage conflict resolutions"
  ON conflict_resolutions FOR ALL
  USING (auth.role() = 'authenticated');

-- EXTENDED DATA TABLES

-- Food Info: Public read, authenticated write
CREATE POLICY "Public users can read breed food info"
  ON breed_food_info FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can manage breed food info"
  ON breed_food_info FOR ALL
  USING (auth.role() = 'authenticated');

-- Growth Data: Public read, authenticated write
CREATE POLICY "Public users can read breed growth data"
  ON breed_growth_data FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can manage breed growth data"
  ON breed_growth_data FOR ALL
  USING (auth.role() = 'authenticated');

-- Coat Colors: Public read, authenticated write
CREATE POLICY "Public users can read breed coat colors"
  ON breed_coat_colors FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can manage breed coat colors"
  ON breed_coat_colors FOR ALL
  USING (auth.role() = 'authenticated');

-- Eye Colors: Public read, authenticated write
CREATE POLICY "Public users can read breed eye colors"
  ON breed_eye_colors FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can manage breed eye colors"
  ON breed_eye_colors FOR ALL
  USING (auth.role() = 'authenticated');

-- Nose Colors: Public read, authenticated write
CREATE POLICY "Public users can read breed nose colors"
  ON breed_nose_colors FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can manage breed nose colors"
  ON breed_nose_colors FOR ALL
  USING (auth.role() = 'authenticated');

-- Grooming Tools: Public read, authenticated write
CREATE POLICY "Public users can read breed grooming tools"
  ON breed_grooming_tools FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can manage breed grooming tools"
  ON breed_grooming_tools FOR ALL
  USING (auth.role() = 'authenticated');

-- Similar Maintenance: Public read, authenticated write
CREATE POLICY "Public users can read breed similar maintenance"
  ON breed_similar_maintenance FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can manage breed similar maintenance"
  ON breed_similar_maintenance FOR ALL
  USING (auth.role() = 'authenticated');

-- Similar Size: Public read, authenticated write
CREATE POLICY "Public users can read breed similar size"
  ON breed_similar_size FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can manage breed similar size"
  ON breed_similar_size FOR ALL
  USING (auth.role() = 'authenticated');

-- SOURCE SCRAPER TABLES
-- These tables allow anonymous inserts for scraper operations
-- You can lock this down further by requiring authentication

-- AKC Breeds: Public read, anonymous write (for scraper)
CREATE POLICY "Public users can read AKC breeds"
  ON akc_breeds FOR SELECT
  USING (true);

CREATE POLICY "Scraper can insert AKC breeds"
  ON akc_breeds FOR INSERT
  WITH CHECK (true);

-- GoodDog Breeds: Public read, anonymous write
CREATE POLICY "Public users can read GoodDog breeds"
  ON gooddog_breeds FOR SELECT
  USING (true);

CREATE POLICY "Scraper can insert GoodDog breeds"
  ON gooddog_breeds FOR INSERT
  WITH CHECK (true);

-- WagWalking Breeds: Public read, anonymous write
CREATE POLICY "Public users can read WagWalking breeds"
  ON wagwalking_breeds FOR SELECT
  USING (true);

CREATE POLICY "Scraper can insert WagWalking breeds"
  ON wagwalking_breeds FOR INSERT
  WITH CHECK (true);

-- Kennel Club UK Breeds: Public read, anonymous write
CREATE POLICY "Public users can read Kennel Club UK breeds"
  ON kennelclubuk_breeds FOR SELECT
  USING (true);

CREATE POLICY "Scraper can insert Kennel Club UK breeds"
  ON kennelclubuk_breeds FOR INSERT
  WITH CHECK (true);

-- Chewy Breeds: Public read, anonymous write
CREATE POLICY "Public users can read Chewy breeds"
  ON chewy_breeds FOR SELECT
  USING (true);

CREATE POLICY "Scraper can insert Chewy breeds"
  ON chewy_breeds FOR INSERT
  WITH CHECK (true);

-- Dogell Breeds: Public read, anonymous write
CREATE POLICY "Public users can read Dogell breeds"
  ON dogell_breeds FOR SELECT
  USING (true);

CREATE POLICY "Scraper can insert Dogell breeds"
  ON dogell_breeds FOR INSERT
  WITH CHECK (true);

-- DogTime Breeds: Public read, anonymous write
CREATE POLICY "Public users can read DogTime breeds"
  ON dogtime_breeds FOR SELECT
  USING (true);

CREATE POLICY "Scraper can insert DogTime breeds"
  ON dogtime_breeds FOR INSERT
  WITH CHECK (true);

-- NOTES:
-- 1. For production, consider restricting scraper write access by requiring a service role key
-- 2. You can add role-based policies by creating custom roles in your application
-- 3. Consider adding rate limiting at the application level for write operations
-- 4. For admin operations, use the Supabase service role key instead of the anon key




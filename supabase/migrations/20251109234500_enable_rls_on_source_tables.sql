-- Enable Row Level Security and add policies for all source breed tables
-- This allows:
-- - Public read access (SELECT) for everyone
-- - Authenticated write access (INSERT, UPDATE, DELETE) for logged-in users
-- - Service role has full access (bypasses RLS)

-- ============================================================================
-- ENABLE RLS ON ALL SOURCE TABLES
-- ============================================================================

ALTER TABLE akc_breeds ENABLE ROW LEVEL SECURITY;
ALTER TABLE chewy_breeds ENABLE ROW LEVEL SECURITY;
ALTER TABLE dogell_breeds ENABLE ROW LEVEL SECURITY;
ALTER TABLE dogtime_breeds ENABLE ROW LEVEL SECURITY;
ALTER TABLE gooddog_breeds ENABLE ROW LEVEL SECURITY;
ALTER TABLE kennelclubuk_breeds ENABLE ROW LEVEL SECURITY;
ALTER TABLE wagwalking_breeds ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- AKC BREEDS POLICIES
-- ============================================================================

CREATE POLICY "Public users can read AKC breeds"
  ON akc_breeds FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert AKC breeds"
  ON akc_breeds FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update AKC breeds"
  ON akc_breeds FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete AKC breeds"
  ON akc_breeds FOR DELETE
  USING (auth.role() = 'authenticated');

-- ============================================================================
-- CHEWY BREEDS POLICIES
-- ============================================================================

CREATE POLICY "Public users can read Chewy breeds"
  ON chewy_breeds FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert Chewy breeds"
  ON chewy_breeds FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update Chewy breeds"
  ON chewy_breeds FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete Chewy breeds"
  ON chewy_breeds FOR DELETE
  USING (auth.role() = 'authenticated');

-- ============================================================================
-- DOGELL BREEDS POLICIES
-- ============================================================================

CREATE POLICY "Public users can read Dogell breeds"
  ON dogell_breeds FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert Dogell breeds"
  ON dogell_breeds FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update Dogell breeds"
  ON dogell_breeds FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete Dogell breeds"
  ON dogell_breeds FOR DELETE
  USING (auth.role() = 'authenticated');

-- ============================================================================
-- DOGTIME BREEDS POLICIES
-- ============================================================================

CREATE POLICY "Public users can read DogTime breeds"
  ON dogtime_breeds FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert DogTime breeds"
  ON dogtime_breeds FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update DogTime breeds"
  ON dogtime_breeds FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete DogTime breeds"
  ON dogtime_breeds FOR DELETE
  USING (auth.role() = 'authenticated');

-- ============================================================================
-- GOODDOG BREEDS POLICIES
-- ============================================================================

CREATE POLICY "Public users can read GoodDog breeds"
  ON gooddog_breeds FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert GoodDog breeds"
  ON gooddog_breeds FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update GoodDog breeds"
  ON gooddog_breeds FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete GoodDog breeds"
  ON gooddog_breeds FOR DELETE
  USING (auth.role() = 'authenticated');

-- ============================================================================
-- KENNEL CLUB UK BREEDS POLICIES
-- ============================================================================

CREATE POLICY "Public users can read Kennel Club UK breeds"
  ON kennelclubuk_breeds FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert Kennel Club UK breeds"
  ON kennelclubuk_breeds FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update Kennel Club UK breeds"
  ON kennelclubuk_breeds FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete Kennel Club UK breeds"
  ON kennelclubuk_breeds FOR DELETE
  USING (auth.role() = 'authenticated');

-- ============================================================================
-- WAGWALKING BREEDS POLICIES
-- ============================================================================

CREATE POLICY "Public users can read WagWalking breeds"
  ON wagwalking_breeds FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert WagWalking breeds"
  ON wagwalking_breeds FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update WagWalking breeds"
  ON wagwalking_breeds FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete WagWalking breeds"
  ON wagwalking_breeds FOR DELETE
  USING (auth.role() = 'authenticated');

-- ============================================================================
-- NOTES
-- ============================================================================
-- 
-- 1. Public (anonymous) users can READ all breed data
-- 2. Authenticated users can INSERT, UPDATE, DELETE breed data
-- 3. Service role key bypasses all RLS policies (use for admin/scraper operations)
-- 4. For scraper operations, use the service role key instead of anon key
-- 5. To test: Try reading data with anon key (should work) and writing (should fail)
--


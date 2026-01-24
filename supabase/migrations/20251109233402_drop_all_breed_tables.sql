-- Drop all existing breed tables to start fresh
-- This migration clears the tables before recreating them with proper schemas from SQLite

DROP TABLE IF EXISTS akc_breeds CASCADE;
DROP TABLE IF EXISTS chewy_breeds CASCADE;
DROP TABLE IF EXISTS dogell_breeds CASCADE;
DROP TABLE IF EXISTS dogtime_breeds CASCADE;
DROP TABLE IF EXISTS gooddog_breeds CASCADE;
DROP TABLE IF EXISTS kennelclubuk_breeds CASCADE;
DROP TABLE IF EXISTS wagwalking_breeds CASCADE;


-- ===================================================
-- FIX: Add uploaded_by column & assign existing songs
-- ===================================================
-- Run this if you already have songs in the database
-- that don't show up in your Profile > Songs tab.
-- ===================================================
-- Usage:
--   mysql -u root -p music_player_db < backend/database/fix_uploaded_by.sql
-- ===================================================

-- Step 1: Add the uploaded_by column if it doesn't exist
-- (This will error if it already exists - that's OK!)
ALTER TABLE songs ADD COLUMN uploaded_by INT DEFAULT NULL;

-- Step 2: Assign existing songs to your user account
-- IMPORTANT: Replace '2' with YOUR actual user ID
-- (You are sokny@gmail.com = user ID 2)
-- To find your user ID: SELECT id, email FROM users;
UPDATE songs SET uploaded_by = 2 WHERE uploaded_by IS NULL;

-- Step 3: Add foreign key for data integrity
-- This links uploaded_by to the users table
ALTER TABLE songs ADD FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL;

-- Verify the fix:
-- SELECT id, title, uploaded_by FROM songs;

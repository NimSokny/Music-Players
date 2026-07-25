-- Migration: Add new fields to existing tables
-- Run this if you already have the original tables

USE music_player_db;

-- Add genre to songs
ALTER TABLE songs ADD COLUMN IF NOT EXISTS genre VARCHAR(100) DEFAULT NULL AFTER album;
ALTER TABLE songs ADD COLUMN IF NOT EXISTS play_count INT DEFAULT 0 COMMENT 'Number of times played' AFTER duration;
CREATE INDEX IF NOT EXISTS idx_genre ON songs(genre);

-- Add description and cover_image to playlists
ALTER TABLE playlists ADD COLUMN IF NOT EXISTS description TEXT DEFAULT NULL AFTER name;
ALTER TABLE playlists ADD COLUMN IF NOT EXISTS cover_image VARCHAR(255) DEFAULT NULL AFTER description;

-- Create favorites table
CREATE TABLE IF NOT EXISTS favorites (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  song_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_song (user_id, song_id)
);

CREATE INDEX IF NOT EXISTS idx_favorites_user ON favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_song ON favorites(song_id);

-- Create recently played table
CREATE TABLE IF NOT EXISTS recently_played (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  song_id INT NOT NULL,
  played_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_recently_user ON recently_played(user_id);
CREATE INDEX IF NOT EXISTS idx_recently_played_at ON recently_played(played_at);

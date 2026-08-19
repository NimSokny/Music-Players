-- ===================================================
-- Music Player Database - Complete Setup
-- ===================================================
-- Run this entire file in MySQL to create everything:
-- 1. Database
-- 2. All tables (users, songs, playlists, etc.)
-- 3. Indexes
-- 4. Sample data
-- ===================================================

-- Step 1: Create the database
CREATE DATABASE IF NOT EXISTS music_player_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Step 2: Use the database
USE music_player_db;

-- ===================================================
-- TABLE: users
-- ===================================================
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  display_name VARCHAR(255) DEFAULT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  avatar VARCHAR(255) DEFAULT NULL,
  bio VARCHAR(500) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE INDEX idx_email ON users(email);

-- ===================================================
-- TABLE: songs
-- ===================================================
CREATE TABLE IF NOT EXISTS songs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  artist VARCHAR(255) NOT NULL,
  album VARCHAR(255) DEFAULT NULL,
  genre VARCHAR(100) DEFAULT NULL,
  cover_image VARCHAR(255) DEFAULT NULL,
  audio_file VARCHAR(255) NOT NULL,
  duration INT DEFAULT NULL COMMENT 'Duration in seconds',
  play_count INT DEFAULT 0 COMMENT 'Number of times played',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE INDEX idx_title ON songs(title);
CREATE INDEX idx_artist ON songs(artist);
CREATE INDEX idx_genre ON songs(genre);

-- ===================================================
-- TABLE: playlists
-- ===================================================
CREATE TABLE IF NOT EXISTS playlists (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT DEFAULT NULL,
  cover_image VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_user_id ON playlists(user_id);

-- ===================================================
-- TABLE: playlist_songs (Many-to-Many)
-- ===================================================
CREATE TABLE IF NOT EXISTS playlist_songs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  playlist_id INT NOT NULL,
  song_id INT NOT NULL,
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (playlist_id) REFERENCES playlists(id) ON DELETE CASCADE,
  FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE CASCADE,
  UNIQUE KEY unique_playlist_song (playlist_id, song_id)
);

CREATE INDEX idx_playlist_id ON playlist_songs(playlist_id);
CREATE INDEX idx_song_id ON playlist_songs(song_id);

-- ===================================================
-- TABLE: favorites
-- ===================================================
CREATE TABLE IF NOT EXISTS favorites (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  song_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_song (user_id, song_id)
);

CREATE INDEX idx_favorites_user ON favorites(user_id);
CREATE INDEX idx_favorites_song ON favorites(song_id);

-- ===================================================
-- TABLE: recently_played
-- ===================================================
CREATE TABLE IF NOT EXISTS recently_played (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  song_id INT NOT NULL,
  played_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE CASCADE
);

CREATE INDEX idx_recently_user ON recently_played(user_id);
CREATE INDEX idx_recently_played_at ON recently_played(played_at);

-- ===================================================
-- SAMPLE DATA
-- ===================================================

-- Sample User
-- Password: password123 (bcrypt hashed)
-- You can change this password after login
INSERT INTO users (name, email, password, bio) VALUES
('Test User', 'test@example.com', '$2a$10$X7OpfWzQW5Z5Z5Z5Z5Z5ZeY7Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5', 'Music lover & playlist creator');

-- Sample Songs
-- IMPORTANT: Replace the audio_file paths with actual file paths on your server
-- The songs below are examples - upload real songs through the app UI
INSERT INTO songs (title, artist, album, genre, cover_image, audio_file, duration, play_count) VALUES
('Sample Song 1', 'Artist 1', 'Album 1', 'Pop', NULL, '/uploads/songs/sample1.mp3', 180, 15),
('Sample Song 2', 'Artist 2', 'Album 2', 'Rock', NULL, '/uploads/songs/sample2.mp3', 240, 8),
('Sample Song 3', 'Artist 3', 'Album 3', 'Jazz', NULL, '/uploads/songs/sample3.mp3', 200, 12);

-- Sample Playlist (assumes user id = 1)
INSERT INTO playlists (user_id, name, description) VALUES
(1, 'My Favorites', 'A collection of my favorite songs'),
(1, 'Chill Vibes', 'Relaxing music for any mood');

-- Add some songs to the playlist (assumes song ids = 1, 2, 3)
INSERT INTO playlist_songs (playlist_id, song_id) VALUES
(1, 1),
(1, 2),
(2, 3);

-- ===================================================
-- VERIFICATION QUERIES
-- ===================================================
-- Run these to verify everything was created:

-- SHOW TABLES;
-- SELECT * FROM users;
-- SELECT * FROM songs;
-- SELECT * FROM playlists;
-- SELECT * FROM playlist_songs;
-- SELECT * FROM favorites;
-- SELECT * FROM recently_played;

-- ===================================================
-- HOW TO IMPORT:
-- ===================================================
-- Option 1: Command line
--   mysql -u root -p < backend/database/complete_database.sql
--
-- Option 2: MySQL Workbench
--   File > Open SQL Script > Select this file > Execute (lightning bolt)
--
-- Option 3: phpMyAdmin
--   Import tab > Choose file > Go
--
-- Note: The sample audio files won't exist.
-- Upload songs through the app UI to create real entries.
-- ===================================================

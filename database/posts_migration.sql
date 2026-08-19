-- ===================================================
-- Song Posts Feature - Database Migration
-- ===================================================
-- Tables for social song posting features
-- ===================================================
-- Run this AFTER the main database is created:
--   mysql -u root -p music_player_db < backend/database/posts_migration.sql
-- ===================================================

-- ===================================================
-- ALTER songs table - add uploaded_by column
-- ===================================================
-- Skip this if the column already exists (will error on re-run)
-- Check first: SHOW COLUMNS FROM songs LIKE 'uploaded_by';
ALTER TABLE songs ADD COLUMN uploaded_by INT DEFAULT NULL;
-- Then assign existing songs to your user:
-- UPDATE songs SET uploaded_by = 1 WHERE uploaded_by IS NULL;

-- ===================================================
-- TABLE: followers (User follows)
-- ===================================================
CREATE TABLE IF NOT EXISTS followers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  follower_id INT NOT NULL,
  following_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (following_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_follow (follower_id, following_id),
  CHECK (follower_id != following_id)
);

CREATE INDEX idx_follower ON followers(follower_id);
CREATE INDEX idx_following ON followers(following_id);

-- ===================================================
-- TABLE: song_posts
-- ===================================================
CREATE TABLE IF NOT EXISTS song_posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  song_id INT NOT NULL,
  caption VARCHAR(500) DEFAULT NULL,
  hashtags VARCHAR(500) DEFAULT NULL,
  likes_count INT DEFAULT 0,
  comments_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE CASCADE
);

CREATE INDEX idx_posts_user ON song_posts(user_id);
CREATE INDEX idx_posts_song ON song_posts(song_id);
CREATE INDEX idx_posts_created ON song_posts(created_at DESC);

-- ===================================================
-- TABLE: post_likes
-- ===================================================
CREATE TABLE IF NOT EXISTS post_likes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  post_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (post_id) REFERENCES song_posts(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_post (user_id, post_id)
);

CREATE INDEX idx_likes_user ON post_likes(user_id);
CREATE INDEX idx_likes_post ON post_likes(post_id);

-- ===================================================
-- TABLE: post_comments
-- ===================================================
CREATE TABLE IF NOT EXISTS post_comments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  post_id INT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (post_id) REFERENCES song_posts(id) ON DELETE CASCADE
);

CREATE INDEX idx_comments_post ON post_comments(post_id);
CREATE INDEX idx_comments_user ON post_comments(user_id);

-- ===================================================
-- TABLE: post_shares
-- ===================================================
CREATE TABLE IF NOT EXISTS post_shares (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  post_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (post_id) REFERENCES song_posts(id) ON DELETE CASCADE
);

CREATE INDEX idx_shares_post ON post_shares(post_id);

-- ===================================================
-- TABLE: downloads
-- ===================================================
CREATE TABLE IF NOT EXISTS downloads (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  song_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_song_download (user_id, song_id)
);

CREATE INDEX idx_downloads_user ON downloads(user_id);

-- ===================================================
-- VERIFICATION
-- ===================================================
-- SELECT 'All tables created successfully' as status;
-- SHOW TABLES;

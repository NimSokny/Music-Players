USE music_player_db;

-- Create Songs Table
CREATE TABLE IF NOT EXISTS songs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  artist VARCHAR(255) NOT NULL,
  album VARCHAR(255) DEFAULT NULL,
  cover_image VARCHAR(255) DEFAULT NULL,
  audio_file VARCHAR(255) NOT NULL,
  duration INT DEFAULT NULL COMMENT 'Duration in seconds',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Indexes for search
CREATE INDEX idx_title ON songs(title);
CREATE INDEX idx_artist ON songs(artist);

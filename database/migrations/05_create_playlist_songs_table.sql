USE music_player_db;

-- Create Playlist Songs Table (Many-to-Many relationship)
CREATE TABLE IF NOT EXISTS playlist_songs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  playlist_id INT NOT NULL,
  song_id INT NOT NULL,
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (playlist_id) REFERENCES playlists(id) ON DELETE CASCADE,
  FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE CASCADE,
  UNIQUE KEY unique_playlist_song (playlist_id, song_id)
);

-- Index for playlist songs
CREATE INDEX idx_playlist_id ON playlist_songs(playlist_id);
CREATE INDEX idx_song_id ON playlist_songs(song_id);

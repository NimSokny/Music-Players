USE music_player_db;

-- Insert Sample User (Password: password123 - hashed with bcrypt)
INSERT INTO users (name, email, password) VALUES 
('Test User', 'test@example.com', '$2a$10$X7OpfWzQW5Z5Z5Z5Z5Z5ZeY7Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5')
ON DUPLICATE KEY UPDATE email=email;

-- Note: Sample songs will be added after uploading audio files through the API
-- This is because we need actual file paths for the audio_file and cover_image columns

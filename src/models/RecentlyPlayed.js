const { pool } = require('../config/database');

class RecentlyPlayed {
  static async record(userId, songId) {
    await pool.execute(
      'INSERT INTO recently_played (user_id, song_id) VALUES (?, ?)',
      [userId, songId]
    );

    const [count] = await pool.execute(
      'SELECT COUNT(*) as cnt FROM recently_played WHERE user_id = ?',
      [userId]
    );

    if (count[0].cnt > 50) {
      await pool.execute(
        `DELETE FROM recently_played 
         WHERE user_id = ? 
         AND id NOT IN (
           SELECT id FROM (
             SELECT id FROM recently_played 
             WHERE user_id = ? 
             ORDER BY played_at DESC 
             LIMIT 50
           ) AS recent
         )`,
        [userId, userId]
      );
    }
  }

  static async getRecent(userId, limit = 20) {
    const [rows] = await pool.execute(
      `SELECT s.*, MAX(rp.played_at) as played_at
       FROM songs s
       INNER JOIN recently_played rp ON s.id = rp.song_id
       WHERE rp.user_id = ?
       GROUP BY s.id, s.title, s.artist, s.album, s.genre, s.cover_image, s.audio_file, s.duration, s.play_count, s.uploaded_by, s.created_at, s.updated_at
       ORDER BY MAX(rp.played_at) DESC`
    );
    
    // Apply pagination in JavaScript
    const parsedLimit = parseInt(limit);
    const safeLimit = isNaN(parsedLimit) ? 20 : parsedLimit;
    
    return rows.slice(0, safeLimit);
  }

  static async clear(userId) {
    await pool.execute(
      'DELETE FROM recently_played WHERE user_id = ?',
      [userId]
    );
  }
}

module.exports = RecentlyPlayed;

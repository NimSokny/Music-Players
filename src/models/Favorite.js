const { pool } = require('../config/database');

class Favorite {
  static async add(userId, songId) {
    const [result] = await pool.execute(
      'INSERT IGNORE INTO favorites (user_id, song_id) VALUES (?, ?)',
      [userId, songId]
    );
    return result.affectedRows > 0;
  }

  static async remove(userId, songId) {
    const [result] = await pool.execute(
      'DELETE FROM favorites WHERE user_id = ? AND song_id = ?',
      [userId, songId]
    );
    return result.affectedRows > 0;
  }

  static async isFavorite(userId, songId) {
    const [rows] = await pool.execute(
      'SELECT id FROM favorites WHERE user_id = ? AND song_id = ?',
      [userId, songId]
    );
    return rows.length > 0;
  }

  static async getUserFavorites(userId, limit = 50, offset = 0) {
    const [rows] = await pool.execute(
      `SELECT s.*, f.created_at as favorited_at
       FROM songs s
       INNER JOIN favorites f ON s.id = f.song_id
       WHERE f.user_id = ?
       ORDER BY f.created_at DESC`,
      [userId]
    );
    
    // Apply pagination in JavaScript
    const parsedLimit = parseInt(limit);
    const parsedOffset = parseInt(offset);
    const safeLimit = isNaN(parsedLimit) ? 50 : parsedLimit;
    const safeOffset = isNaN(parsedOffset) ? 0 : parsedOffset;
    
    return rows.slice(safeOffset, safeOffset + safeLimit);
  }

  static async getFavoriteIds(userId) {
    const [rows] = await pool.execute(
      'SELECT song_id FROM favorites WHERE user_id = ?',
      [userId]
    );
    return rows.map(r => r.song_id);
  }

  static async count(userId) {
    const [rows] = await pool.execute(
      'SELECT COUNT(*) as total FROM favorites WHERE user_id = ?',
      [userId]
    );
    return rows[0].total;
  }

  static async toggle(userId, songId) {
    const isFav = await this.isFavorite(userId, songId);
    if (isFav) {
      await this.remove(userId, songId);
      return false;
    } else {
      await this.add(userId, songId);
      return true;
    }
  }
}

module.exports = Favorite;

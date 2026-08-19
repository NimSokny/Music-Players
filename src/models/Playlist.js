const { pool } = require('../config/database');

class Playlist {
  static async create(playlistData) {
    const { user_id, name, description, cover_image } = playlistData;
    
    const [result] = await pool.execute(
      'INSERT INTO playlists (user_id, name, description, cover_image) VALUES (?, ?, ?, ?)',
      [user_id, name, description || null, cover_image || null]
    );
    
    return this.findById(result.insertId);
  }

  static async findById(id) {
    const [rows] = await pool.execute(
      'SELECT * FROM playlists WHERE id = ?',
      [id]
    );
    return rows[0];
  }

  static async findByUserId(userId, search = '') {
    let query = 'SELECT * FROM playlists WHERE user_id = ?';
    const params = [userId];

    if (search) {
      query += ' AND (name LIKE ? OR description LIKE ?)';
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern);
    }

    query += ' ORDER BY created_at DESC';

    const [rows] = await pool.execute(query, params);
    return rows;
  }

  static async update(id, playlistData) {
    const { name, description, cover_image } = playlistData;
    const updates = [];
    const values = [];

    if (name !== undefined) { updates.push('name = ?'); values.push(name); }
    if (description !== undefined) { updates.push('description = ?'); values.push(description); }
    if (cover_image !== undefined) { updates.push('cover_image = ?'); values.push(cover_image); }

    if (updates.length === 0) return this.findById(id);

    values.push(id);
    const query = `UPDATE playlists SET ${updates.join(', ')} WHERE id = ?`;
    
    await pool.execute(query, values);
    return this.findById(id);
  }

  static async delete(id) {
    const [result] = await pool.execute(
      'DELETE FROM playlists WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }

  static async addSong(playlistId, songId) {
    const [result] = await pool.execute(
      'INSERT INTO playlist_songs (playlist_id, song_id) VALUES (?, ?)',
      [playlistId, songId]
    );
    return result;
  }

  static async addSongs(playlistId, songIds) {
    if (!Array.isArray(songIds) || songIds.length === 0) {
      return { affectedRows: 0 };
    }
    const uniqueIds = [...new Set(songIds.map(id => parseInt(id)).filter(id => Number.isInteger(id) && id > 0))];
    if (uniqueIds.length === 0) {
      return { affectedRows: 0 };
    }

    const values = [];
    const placeholders = [];
    for (const songId of uniqueIds) {
      placeholders.push('(?, ?)');
      values.push(playlistId, songId);
    }

    const [result] = await pool.execute(
      `INSERT IGNORE INTO playlist_songs (playlist_id, song_id) VALUES ${placeholders.join(', ')}`,
      values
    );
    return result;
  }

  static async removeSong(playlistId, songId) {
    const [result] = await pool.execute(
      'DELETE FROM playlist_songs WHERE playlist_id = ? AND song_id = ?',
      [playlistId, songId]
    );
    return result.affectedRows > 0;
  }

  static async getSongs(playlistId) {
    const [rows] = await pool.execute(
      `SELECT s.*, ps.added_at 
       FROM songs s 
       INNER JOIN playlist_songs ps ON s.id = ps.song_id 
       WHERE ps.playlist_id = ? 
       ORDER BY ps.added_at ASC`,
      [playlistId]
    );
    return rows;
  }

  static async getSongCount(playlistId) {
    const [rows] = await pool.execute(
      'SELECT COUNT(*) as count FROM playlist_songs WHERE playlist_id = ?',
      [playlistId]
    );
    return rows[0].count;
  }

  static async hasSong(playlistId, songId) {
    const [rows] = await pool.execute(
      'SELECT * FROM playlist_songs WHERE playlist_id = ? AND song_id = ?',
      [playlistId, songId]
    );
    return rows.length > 0;
  }

  static async findByUser(userId) {
    const [rows] = await pool.execute(
      `SELECT p.*, (SELECT COUNT(*) FROM playlist_songs ps WHERE ps.playlist_id = p.id) as song_count
       FROM playlists p
       WHERE p.user_id = ?
       ORDER BY p.created_at DESC`,
      [userId]
    );
    return rows;
  }

  static async countByUser(userId) {
    const [rows] = await pool.execute(
      'SELECT COUNT(*) as total FROM playlists WHERE user_id = ?',
      [userId]
    );
    return rows[0].total;
  }
}

module.exports = Playlist;

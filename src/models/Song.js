const { pool } = require('../config/database');

class Song {
  static async create(songData) {
    const { title, artist, album, genre, cover_image, audio_file, duration } = songData;
    
    const [result] = await pool.execute(
      'INSERT INTO songs (title, artist, album, genre, cover_image, audio_file, duration) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, artist, album, genre, cover_image, audio_file, duration]
    );
    
    return this.findById(result.insertId);
  }

  static async findById(id) {
    const [rows] = await pool.execute(
      'SELECT * FROM songs WHERE id = ?',
      [id]
    );
    return rows[0];
  }

  static async findAll({ search = '', limit = 50, offset = 0, sort = 'newest', genre = '' } = {}) {
    let query = 'SELECT * FROM songs';
    const conditions = [];
    const params = [];

    if (search) {
      conditions.push('(title LIKE ? OR artist LIKE ? OR album LIKE ?)');
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern, searchPattern);
    }

    if (genre) {
      conditions.push('genre = ?');
      params.push(genre);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    switch (sort) {
      case 'title':
        query += ' ORDER BY title ASC';
        break;
      case 'artist':
        query += ' ORDER BY artist ASC';
        break;
      case 'oldest':
        query += ' ORDER BY created_at ASC';
        break;
      case 'newest':
      default:
        query += ' ORDER BY created_at DESC';
        break;
    }

    query += ' LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [rows] = await pool.execute(query, params);
    return rows;
  }

  static async findMostPlayed(limit = 20) {
    const [rows] = await pool.execute(
      'SELECT * FROM songs WHERE play_count > 0 ORDER BY play_count DESC LIMIT ?',
      [limit]
    );
    return rows;
  }

  static async incrementPlayCount(id) {
    await pool.execute(
      'UPDATE songs SET play_count = play_count + 1 WHERE id = ?',
      [id]
    );
  }

  static async update(id, songData) {
    const { title, artist, album, genre, cover_image, duration } = songData;
    const updates = [];
    const values = [];

    if (title) { updates.push('title = ?'); values.push(title); }
    if (artist) { updates.push('artist = ?'); values.push(artist); }
    if (album !== undefined) { updates.push('album = ?'); values.push(album); }
    if (genre !== undefined) { updates.push('genre = ?'); values.push(genre); }
    if (cover_image !== undefined) { updates.push('cover_image = ?'); values.push(cover_image); }
    if (duration !== undefined) { updates.push('duration = ?'); values.push(duration); }

    if (updates.length === 0) return this.findById(id);

    values.push(id);
    const query = `UPDATE songs SET ${updates.join(', ')} WHERE id = ?`;
    
    await pool.execute(query, values);
    return this.findById(id);
  }

  static async delete(id) {
    const [result] = await pool.execute(
      'DELETE FROM songs WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }

  static async count(search = '', genre = '') {
    let query = 'SELECT COUNT(*) as total FROM songs';
    const conditions = [];
    const params = [];

    if (search) {
      conditions.push('(title LIKE ? OR artist LIKE ?)');
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern);
    }

    if (genre) {
      conditions.push('genre = ?');
      params.push(genre);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    const [rows] = await pool.execute(query, params);
    return rows[0].total;
  }

  static async getGenres() {
    const [rows] = await pool.execute(
      'SELECT DISTINCT genre FROM songs WHERE genre IS NOT NULL AND genre != "" ORDER BY genre ASC'
    );
    return rows.map(r => r.genre);
  }
}

module.exports = Song;

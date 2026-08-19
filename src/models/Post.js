const { pool } = require('../config/database');

class Post {
  static async create(postData) {
    const { user_id, song_id, caption, hashtags } = postData;
    const [result] = await pool.execute(
      'INSERT INTO song_posts (user_id, song_id, caption, hashtags) VALUES (?, ?, ?, ?)',
      [user_id, song_id, caption || null, hashtags || null]
    );
    return this.findById(result.insertId);
  }

  static async findById(id) {
    const [rows] = await pool.execute(
      `SELECT sp.*, 
        u.name as user_name, u.avatar as user_avatar, u.display_name as user_display_name,
        s.title as song_title, s.artist as song_artist, s.cover_image as song_cover, 
        s.audio_file as song_audio, s.duration as song_duration, s.album as song_album
      FROM song_posts sp
      JOIN users u ON sp.user_id = u.id
      JOIN songs s ON sp.song_id = s.id
      WHERE sp.id = ?`,
      [id]
    );
    return rows[0];
  }

  static async findAll({ limit = 20, offset = 0, userId = null, hashtag = null } = {}) {
    let query = `SELECT sp.*, 
      u.name as user_name, u.avatar as user_avatar, u.display_name as user_display_name,
      s.title as song_title, s.artist as song_artist, s.cover_image as song_cover, 
      s.audio_file as song_audio, s.duration as song_duration, s.album as song_album`;
    const conditions = [];
    const params = [];

    if (userId) {
      // If userId provided, get posts from users that the current user follows + their own
      conditions.push('(sp.user_id = ? OR sp.user_id IN (SELECT following_id FROM followers WHERE follower_id = ?))');
      params.push(userId, userId);
    }

    if (hashtag) {
      conditions.push('sp.hashtags LIKE ?');
      params.push(`%${hashtag}%`);
    }

    let fromClause = ' FROM song_posts sp JOIN users u ON sp.user_id = u.id JOIN songs s ON sp.song_id = s.id';
    
    if (conditions.length > 0) {
      fromClause += ' WHERE ' + conditions.join(' AND ');
    }

    query += fromClause + ' ORDER BY sp.created_at DESC';

    const [rows] = await pool.execute(query, params);
    
    // Apply pagination in JavaScript
    const parsedLimit = parseInt(limit);
    const parsedOffset = parseInt(offset);
    const safeLimit = isNaN(parsedLimit) ? 20 : parsedLimit;
    const safeOffset = isNaN(parsedOffset) ? 0 : parsedOffset;
    
    return rows.slice(safeOffset, safeOffset + safeLimit);
  }

  // Get ALL posts from ALL users (Facebook-style public feed)
  static async findAllPublic({ limit = 20, offset = 0 } = {}) {
    const [rows] = await pool.execute(
      `SELECT sp.*, 
        u.name as user_name, u.avatar as user_avatar, u.display_name as user_display_name,
        s.title as song_title, s.artist as song_artist, s.cover_image as song_cover, 
        s.audio_file as song_audio, s.duration as song_duration, s.album as song_album
      FROM song_posts sp
      JOIN users u ON sp.user_id = u.id
      JOIN songs s ON sp.song_id = s.id
      ORDER BY sp.created_at DESC`
    );

    const parsedLimit = parseInt(limit);
    const parsedOffset = parseInt(offset);
    const safeLimit = isNaN(parsedLimit) ? 20 : parsedLimit;
    const safeOffset = isNaN(parsedOffset) ? 0 : parsedOffset;
    
    return rows.slice(safeOffset, safeOffset + safeLimit);
  }

  static async findByUser(userId, { limit = 20, offset = 0 } = {}) {
    const parsedUserId = parseInt(userId);
    const parsedLimit = parseInt(limit);
    const parsedOffset = parseInt(offset);
    
    // Ensure values are valid integers, fallback to defaults
    const safeUserId = isNaN(parsedUserId) ? 0 : parsedUserId;
    const safeLimit = isNaN(parsedLimit) ? 20 : parsedLimit;
    const safeOffset = isNaN(parsedOffset) ? 0 : parsedOffset;
    
    // Try without LIMIT/OFFSET first
    const [rows] = await pool.execute(
      `SELECT sp.* FROM song_posts sp WHERE sp.user_id = ? ORDER BY sp.created_at DESC`,
      [safeUserId]
    );
    
    // Apply pagination in JavaScript
    const paginatedRows = rows.slice(safeOffset, safeOffset + safeLimit);
    
    // Manually join with user and song data for each post
    for (const row of paginatedRows) {
      const [users] = await pool.execute(
        'SELECT name, avatar, display_name FROM users WHERE id = ?',
        [row.user_id]
      );
      if (users.length > 0) {
        row.user_name = users[0].name;
        row.user_avatar = users[0].avatar;
        row.user_display_name = users[0].display_name;
      }
      
      const [songs] = await pool.execute(
        'SELECT title, artist, cover_image, audio_file, duration, album FROM songs WHERE id = ?',
        [row.song_id]
      );
      if (songs.length > 0) {
        row.song_title = songs[0].title;
        row.song_artist = songs[0].artist;
        row.song_cover = songs[0].cover_image;
        row.song_audio = songs[0].audio_file;
        row.song_duration = songs[0].duration;
        row.song_album = songs[0].album;
      }
    }
    
    return paginatedRows;
  }

  static async countByUser(userId) {
    const [rows] = await pool.execute(
      'SELECT COUNT(*) as total FROM song_posts WHERE user_id = ?',
      [parseInt(userId)]
    );
    return rows[0].total;
  }

  static async delete(id) {
    const [result] = await pool.execute('DELETE FROM song_posts WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  static async count(searchParams = {}) {
    let query = 'SELECT COUNT(*) as total FROM song_posts sp';
    const conditions = [];
    const params = [];

    if (searchParams.userId) {
      conditions.push('(sp.user_id = ? OR sp.user_id IN (SELECT following_id FROM followers WHERE follower_id = ?))');
      params.push(searchParams.userId, searchParams.userId);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    const [rows] = await pool.execute(query, params);
    return rows[0].total;
  }

  // Count ALL posts (for the public feed pagination)
  static async countAll() {
    const [rows] = await pool.execute('SELECT COUNT(*) as total FROM song_posts');
    return rows[0].total;
  }

  // Like operations
  static async likePost(userId, postId) {
    try {
      await pool.execute(
        'INSERT INTO post_likes (user_id, post_id) VALUES (?, ?)',
        [userId, postId]
      );
      await pool.execute(
        'UPDATE song_posts SET likes_count = likes_count + 1 WHERE id = ?',
        [postId]
      );
      return true;
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') return false;
      throw err;
    }
  }

  static async unlikePost(userId, postId) {
    const [result] = await pool.execute(
      'DELETE FROM post_likes WHERE user_id = ? AND post_id = ?',
      [userId, postId]
    );
    if (result.affectedRows > 0) {
      await pool.execute(
        'UPDATE song_posts SET likes_count = GREATEST(likes_count - 1, 0) WHERE id = ?',
        [postId]
      );
      return true;
    }
    return false;
  }

  static async hasLiked(userId, postId) {
    const [rows] = await pool.execute(
      'SELECT * FROM post_likes WHERE user_id = ? AND post_id = ?',
      [userId, postId]
    );
    return rows.length > 0;
  }

  static async getUserLikedPostIds(userId, postIds) {
    if (postIds.length === 0) return [];
    const placeholders = postIds.map(() => '?').join(',');
    const [rows] = await pool.execute(
      `SELECT post_id FROM post_likes WHERE user_id = ? AND post_id IN (${placeholders})`,
      [userId, ...postIds]
    );
    return rows.map(r => r.post_id);
  }

  // Comment operations
  static async addComment(userId, postId, content) {
    const [result] = await pool.execute(
      'INSERT INTO post_comments (user_id, post_id, content) VALUES (?, ?, ?)',
      [userId, postId, content]
    );
    await pool.execute(
      'UPDATE song_posts SET comments_count = comments_count + 1 WHERE id = ?',
      [postId]
    );
    return this.findCommentById(result.insertId);
  }

  static async findCommentById(commentId) {
    const [rows] = await pool.execute(
      `SELECT pc.*, u.name as user_name, u.avatar as user_avatar, u.display_name as user_display_name
      FROM post_comments pc
      JOIN users u ON pc.user_id = u.id
      WHERE pc.id = ?`,
      [commentId]
    );
    return rows[0];
  }

  static async getComments(postId, { limit = 20, offset = 0 } = {}) {
    const [rows] = await pool.execute(
      `SELECT pc.*, u.name as user_name, u.avatar as user_avatar, u.display_name as user_display_name
      FROM post_comments pc
      JOIN users u ON pc.user_id = u.id
      WHERE pc.post_id = ?
      ORDER BY pc.created_at ASC LIMIT ? OFFSET ?`,
      [postId, parseInt(limit), parseInt(offset)]
    );
    return rows;
  }

  static async updateComment(commentId, content) {
    await pool.execute(
      'UPDATE post_comments SET content = ? WHERE id = ?',
      [content, commentId]
    );
    return this.findCommentById(commentId);
  }

  static async deleteComment(commentId) {
    const [rows] = await pool.execute(
      'SELECT post_id FROM post_comments WHERE id = ?',
      [commentId]
    );
    if (rows.length > 0) {
      const postId = rows[0].post_id;
      await pool.execute('DELETE FROM post_comments WHERE id = ?', [commentId]);
      await pool.execute(
        'UPDATE song_posts SET comments_count = GREATEST(comments_count - 1, 0) WHERE id = ?',
        [postId]
      );
      return true;
    }
    return false;
  }

  // Share tracking
  static async recordShare(userId, postId) {
    try {
      await pool.execute(
        'INSERT INTO post_shares (user_id, post_id) VALUES (?, ?)',
        [userId, postId]
      );
      return true;
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') return false;
      throw err;
    }
  }

  // Download tracking
  static async recordDownload(userId, songId) {
    try {
      await pool.execute(
        'INSERT INTO downloads (user_id, song_id) VALUES (?, ?)',
        [userId, songId]
      );
      return true;
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') return false;
      throw err;
    }
  }

  static async hasDownloaded(userId, songId) {
    const [rows] = await pool.execute(
      'SELECT * FROM downloads WHERE user_id = ? AND song_id = ?',
      [userId, songId]
    );
    return rows.length > 0;
  }
}

module.exports = Post;

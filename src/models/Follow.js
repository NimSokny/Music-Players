const { pool } = require('../config/database');

class Follow {
  static async follow(followerId, followingId) {
    if (followerId === followingId) return false;
    try {
      await pool.execute(
        'INSERT INTO followers (follower_id, following_id) VALUES (?, ?)',
        [followerId, followingId]
      );
      return true;
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') return false;
      throw err;
    }
  }

  static async unfollow(followerId, followingId) {
    const [result] = await pool.execute(
      'DELETE FROM followers WHERE follower_id = ? AND following_id = ?',
      [followerId, followingId]
    );
    return result.affectedRows > 0;
  }

  static async isFollowing(followerId, followingId) {
    const [rows] = await pool.execute(
      'SELECT * FROM followers WHERE follower_id = ? AND following_id = ?',
      [followerId, followingId]
    );
    return rows.length > 0;
  }

  static async getFollowers(userId, { limit = 20, offset = 0 } = {}) {
    const [rows] = await pool.execute(
      `SELECT u.id, u.name, u.avatar, u.display_name, u.bio, f.created_at as followed_at
      FROM followers f
      JOIN users u ON f.follower_id = u.id
      WHERE f.following_id = ?
      ORDER BY f.created_at DESC`,
      [userId]
    );
    
    // Apply pagination in JavaScript
    const parsedLimit = parseInt(limit);
    const parsedOffset = parseInt(offset);
    const safeLimit = isNaN(parsedLimit) ? 20 : parsedLimit;
    const safeOffset = isNaN(parsedOffset) ? 0 : parsedOffset;
    
    return rows.slice(safeOffset, safeOffset + safeLimit);
  }

  static async getFollowing(userId, { limit = 20, offset = 0 } = {}) {
    const [rows] = await pool.execute(
      `SELECT u.id, u.name, u.avatar, u.display_name, u.bio, f.created_at as followed_at
      FROM followers f
      JOIN users u ON f.following_id = u.id
      WHERE f.follower_id = ?
      ORDER BY f.created_at DESC`,
      [userId]
    );
    
    // Apply pagination in JavaScript
    const parsedLimit = parseInt(limit);
    const parsedOffset = parseInt(offset);
    const safeLimit = isNaN(parsedLimit) ? 20 : parsedLimit;
    const safeOffset = isNaN(parsedOffset) ? 0 : parsedOffset;
    
    return rows.slice(safeOffset, safeOffset + safeLimit);
  }

  static async countFollowers(userId) {
    const [rows] = await pool.execute(
      'SELECT COUNT(*) as total FROM followers WHERE following_id = ?',
      [userId]
    );
    return rows[0].total;
  }

  static async countFollowing(userId) {
    const [rows] = await pool.execute(
      'SELECT COUNT(*) as total FROM followers WHERE follower_id = ?',
      [userId]
    );
    return rows[0].total;
  }

  static async getFollowStatus(currentUserId, targetUserIds) {
    if (targetUserIds.length === 0) return {};
    const placeholders = targetUserIds.map(() => '?').join(',');
    const [rows] = await pool.execute(
      `SELECT following_id FROM followers WHERE follower_id = ? AND following_id IN (${placeholders})`,
      [currentUserId, ...targetUserIds]
    );
    const result = {};
    rows.forEach(r => { result[r.following_id] = true; });
    return result;
  }
}

module.exports = Follow;

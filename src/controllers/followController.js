const User = require('../models/User');
const Follow = require('../models/Follow');
const Post = require('../models/Post');
const { pool } = require('../config/database');

// Get public user profile
exports.getPublicProfile = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user?.userId;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const [followersCount, followingCount, songsCount, playlistsCount, postsCount] = await Promise.all([
      Follow.countFollowers(userId),
      Follow.countFollowing(userId),
      pool.execute('SELECT COUNT(*) as total FROM songs WHERE uploaded_by = ?', [userId]).then(r => r[0][0].total),
      pool.execute('SELECT COUNT(*) as total FROM playlists WHERE user_id = ?', [userId]).then(r => r[0][0].total),
      Post.countByUser(userId)
    ]);

    let isFollowing = false;
    if (currentUserId && currentUserId !== parseInt(userId)) {
      isFollowing = await Follow.isFollowing(currentUserId, userId);
    }

    res.json({
      user: {
        id: user.id,
        name: user.name,
        display_name: user.display_name,
        avatar: user.avatar,
        bio: user.bio,
        created_at: user.created_at
      },
      stats: {
        followers: followersCount,
        following: followingCount,
        songs: songsCount,
        playlists: playlistsCount,
        posts: postsCount
      },
      is_following: isFollowing
    });
  } catch (error) {
    console.error('Get public profile error:', error);
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
};

// Follow/unfollow a user
exports.toggleFollow = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user.userId;
    const parsedUserId = parseInt(userId);

    if (currentUserId === parsedUserId) {
      return res.status(400).json({ error: 'Cannot follow yourself' });
    }

    const user = await User.findById(parsedUserId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const isFollowing = await Follow.isFollowing(currentUserId, parsedUserId);
    if (isFollowing) {
      await Follow.unfollow(currentUserId, parsedUserId);
      res.json({ message: 'Unfollowed', following: false });
    } else {
      await Follow.follow(currentUserId, parsedUserId);
      res.json({ message: 'Followed', following: true });
    }
  } catch (error) {
    console.error('Toggle follow error:', error);
    res.status(500).json({ error: 'Failed to toggle follow' });
  }
};

// Get followers list
exports.getFollowers = async (req, res) => {
  try {
    const { userId } = req.params;
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;

    const followers = await Follow.getFollowers(userId, { limit, offset });
    res.json({ followers, pagination: { limit, offset, hasMore: followers.length === limit } });
  } catch (error) {
    console.error('Get followers error:', error);
    res.status(500).json({ error: 'Failed to fetch followers' });
  }
};

// Get following list
exports.getFollowing = async (req, res) => {
  try {
    const { userId } = req.params;
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;

    const following = await Follow.getFollowing(userId, { limit, offset });
    res.json({ following, pagination: { limit, offset, hasMore: following.length === limit } });
  } catch (error) {
    console.error('Get following error:', error);
    res.status(500).json({ error: 'Failed to fetch following' });
  }
};

// Search users
exports.searchUsers = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || !q.trim()) {
      return res.json({ users: [] });
    }

    const [rows] = await pool.execute(
      `SELECT id, name, display_name, avatar, bio FROM users 
       WHERE name LIKE ? OR display_name LIKE ? 
       LIMIT 20`,
      [`%${q}%`, `%${q}%`]
    );

    res.json({ users: rows });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ error: 'Failed to search users' });
  }
};

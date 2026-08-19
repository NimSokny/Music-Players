const { pool } = require('../config/database');
const Song = require('../models/Song');
const Playlist = require('../models/Playlist');
const Favorite = require('../models/Favorite');
const RecentlyPlayed = require('../models/RecentlyPlayed');

exports.getProfile = async (req, res) => {
  try {
    const userId = req.user.userId;
    const User = require('../models/User');
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    let songCount;
    try {
      songCount = await Song.countByUser(userId);
    } catch (e) {
      // Fallback: uploaded_by column doesn't exist yet
      songCount = await Song.count();
    }

    const [playlistCount, favoriteCount, totalPlays] = await Promise.all([
      Playlist.countByUser(userId),
      Favorite.count(userId),
      Song.totalPlays(),
    ]);

    // Fetch the new social stats requested by the user
    const [postsResult] = await pool.execute('SELECT COUNT(*) as total FROM song_posts WHERE user_id = ?', [userId]);
    const [followersResult] = await pool.execute('SELECT COUNT(*) as total FROM followers WHERE following_id = ?', [userId]);
    const [followingResult] = await pool.execute('SELECT COUNT(*) as total FROM followers WHERE follower_id = ?', [userId]);

    res.json({
      user: {
        id: user.id,
        name: user.name,
        display_name: user.display_name || user.name,
        email: user.email,
        avatar: user.avatar,
        bio: user.bio || null,
        created_at: user.created_at
      },
      stats: {
        songs: songCount,
        playlists: playlistCount,
        favorites: favoriteCount,
        plays: totalPlays,
        posts: postsResult[0].total,
        followers: followersResult[0].total,
        following: followingResult[0].total
      }
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

exports.getUserSongs = async (req, res) => {
  try {
    const userId = parseInt(req.user.userId);
    const limit = parseInt(req.query.limit) || 50;
    const offset = parseInt(req.query.offset) || 0;

    // Use Song model method to ensure consistency
    const Song = require('../models/Song');
    const songs = await Song.findByUser(userId, limit, offset);
    const total = await Song.countByUser(userId);

    res.json({
      songs,
      pagination: { total, limit, offset, hasMore: offset + limit < total }
    });
  } catch (error) {
    console.error('User songs error:', error);
    res.status(500).json({ error: 'Failed to fetch songs' });
  }
};

exports.getUserPlaylists = async (req, res) => {
  try {
    const userId = parseInt(req.user.userId);
    const playlists = await Playlist.findByUser(userId);
    res.json({ playlists });
  } catch (error) {
    console.error('User playlists error:', error);
    res.status(500).json({ error: 'Failed to fetch playlists' });
  }
};

exports.getUserFavorites = async (req, res) => {
  try {
    const userId = parseInt(req.user.userId);
    const { limit = 50, offset = 0 } = req.query;
    const songs = await Favorite.getUserFavorites(userId, parseInt(limit), parseInt(offset));
    const total = await Favorite.count(userId);
    res.json({
      songs,
      pagination: { total, limit: parseInt(limit), offset: parseInt(offset), hasMore: parseInt(offset) + parseInt(limit) < total }
    });
  } catch (error) {
    console.error('User favorites error:', error);
    res.status(500).json({ error: 'Failed to fetch favorites' });
  }
};

exports.getUserRecentlyPlayed = async (req, res) => {
  try {
    const userId = parseInt(req.user.userId);
    const { limit = 20 } = req.query;
    const songs = await RecentlyPlayed.getRecent(userId, parseInt(limit));
    res.json({ songs });
  } catch (error) {
    console.error('Recently played error:', error);
    res.status(500).json({ error: 'Failed to fetch recently played' });
  }
};

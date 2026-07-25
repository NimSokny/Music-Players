const Favorite = require('../models/Favorite');

exports.toggleFavorite = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { song_id } = req.body;

    if (!song_id) {
      return res.status(400).json({ error: 'Song ID is required' });
    }

    const isNowFavorite = await Favorite.toggle(userId, parseInt(song_id));

    res.json({
      message: isNowFavorite ? 'Added to favorites' : 'Removed from favorites',
      is_favorite: isNowFavorite
    });
  } catch (error) {
    console.error('Toggle favorite error:', error);
    res.status(500).json({ error: 'Failed to update favorite' });
  }
};

exports.getFavorites = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { limit = 50, offset = 0 } = req.query;

    const songs = await Favorite.getUserFavorites(userId, parseInt(limit), parseInt(offset));
    const total = await Favorite.count(userId);

    res.json({
      songs,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: parseInt(offset) + parseInt(limit) < total
      }
    });
  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({ error: 'Failed to fetch favorites' });
  }
};

exports.checkFavorite = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { song_id } = req.params;

    const isFavorite = await Favorite.isFavorite(userId, parseInt(song_id));

    res.json({ is_favorite: isFavorite });
  } catch (error) {
    console.error('Check favorite error:', error);
    res.status(500).json({ error: 'Failed to check favorite status' });
  }
};

exports.getFavoriteIds = async (req, res) => {
  try {
    const userId = req.user.userId;
    const ids = await Favorite.getFavoriteIds(userId);
    res.json({ favorite_ids: ids });
  } catch (error) {
    console.error('Get favorite ids error:', error);
    res.status(500).json({ error: 'Failed to fetch favorite IDs' });
  }
};

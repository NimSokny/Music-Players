const RecentlyPlayed = require('../models/RecentlyPlayed');

exports.recordPlay = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { song_id } = req.body;

    if (!song_id) {
      return res.status(400).json({ error: 'Song ID is required' });
    }

    await RecentlyPlayed.record(userId, parseInt(song_id));

    res.json({ message: 'Play recorded' });
  } catch (error) {
    console.error('Record play error:', error);
    res.status(500).json({ error: 'Failed to record play' });
  }
};

exports.getRecentlyPlayed = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { limit = 20 } = req.query;

    const songs = await RecentlyPlayed.getRecent(userId, parseInt(limit));

    res.json({ songs });
  } catch (error) {
    console.error('Get recently played error:', error);
    res.status(500).json({ error: 'Failed to fetch recently played songs' });
  }
};

exports.clearRecentlyPlayed = async (req, res) => {
  try {
    const userId = req.user.userId;
    await RecentlyPlayed.clear(userId);
    res.json({ message: 'Recently played cleared' });
  } catch (error) {
    console.error('Clear recently played error:', error);
    res.status(500).json({ error: 'Failed to clear recently played' });
  }
};

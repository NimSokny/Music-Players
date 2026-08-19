const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, profileController.getProfile);
router.get('/songs', authenticateToken, profileController.getUserSongs);
router.get('/playlists', authenticateToken, profileController.getUserPlaylists);
router.get('/favorites', authenticateToken, profileController.getUserFavorites);
router.get('/recent', authenticateToken, profileController.getUserRecentlyPlayed);

module.exports = router;

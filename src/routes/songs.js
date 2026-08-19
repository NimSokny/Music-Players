const express = require('express');
const router = express.Router();
const songController = require('../controllers/songController');
const { authenticateToken, optionalAuth } = require('../middleware/auth');
const { uploadSong } = require('../middleware/upload');

router.get('/', songController.getAllSongs);
router.get('/genres', songController.getGenres);
router.get('/most-played', songController.getMostPlayed);
router.get('/user', authenticateToken, songController.getUserSongs);
router.get('/:id', songController.getSongById);

router.post('/', authenticateToken, uploadSong, songController.uploadSong);
router.post('/:id/play', songController.recordPlay);
router.put('/:id', authenticateToken, uploadSong, songController.updateSong);
router.delete('/:id', authenticateToken, songController.deleteSong);

module.exports = router;

const express = require('express');
const router = express.Router();
const playlistController = require('../controllers/playlistController');
const favoriteController = require('../controllers/favoriteController');
const recentlyPlayedController = require('../controllers/recentlyPlayedController');
const { authenticateToken } = require('../middleware/auth');
const { uploadPlaylistCover } = require('../middleware/upload');
const { body } = require('express-validator');
const { validate } = require('../middleware/validator');

const createPlaylistValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Playlist name is required')
    .isLength({ min: 1, max: 100 })
    .withMessage('Playlist name must be between 1 and 100 characters')
];

const addSongValidation = [
  body('song_id')
    .notEmpty()
    .withMessage('Song ID is required')
    .isInt()
    .withMessage('Song ID must be an integer')
];

const addSongsValidation = [
  body('song_ids')
    .isArray({ min: 1 })
    .withMessage('song_ids must be a non-empty array')
    .custom((ids) => ids.every((id) => Number.isInteger(id)))
    .withMessage('song_ids must contain only integers')
];

router.get('/', authenticateToken, playlistController.getUserPlaylists);
router.get('/:id', authenticateToken, playlistController.getPlaylistById);
router.post('/', authenticateToken, uploadPlaylistCover, createPlaylistValidation, validate, playlistController.createPlaylist);
router.put('/:id', authenticateToken, uploadPlaylistCover, createPlaylistValidation, validate, playlistController.updatePlaylist);
router.delete('/:id', authenticateToken, playlistController.deletePlaylist);
router.post('/:id/songs', authenticateToken, addSongValidation, validate, playlistController.addSongToPlaylist);
router.post('/:id/songs/bulk', authenticateToken, addSongsValidation, validate, playlistController.addSongsToPlaylist);
router.delete('/:id/songs/:song_id', authenticateToken, playlistController.removeSongFromPlaylist);

router.post('/favorites/toggle', authenticateToken, favoriteController.toggleFavorite);
router.get('/favorites/list', authenticateToken, favoriteController.getFavorites);
router.get('/favorites/ids', authenticateToken, favoriteController.getFavoriteIds);
router.get('/favorites/check/:song_id', authenticateToken, favoriteController.checkFavorite);

router.post('/recently/record', authenticateToken, recentlyPlayedController.recordPlay);
router.get('/recently/list', authenticateToken, recentlyPlayedController.getRecentlyPlayed);
router.delete('/recently/clear', authenticateToken, recentlyPlayedController.clearRecentlyPlayed);

module.exports = router;

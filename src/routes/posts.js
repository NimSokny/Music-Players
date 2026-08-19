const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const { authenticateToken } = require('../middleware/auth');

// Public feed (no auth)
router.get('/public', postController.getPublicFeed);

// Protected routes
router.get('/feed', authenticateToken, postController.getFeed);
router.get('/user/:userId', authenticateToken, postController.getUserPosts);
router.get('/:id', authenticateToken, postController.getPostById);

router.post('/', authenticateToken, postController.createPost);
router.delete('/:id', authenticateToken, postController.deletePost);

// Like
router.post('/:id/like', authenticateToken, postController.toggleLike);

// Comments
router.get('/:id/comments', authenticateToken, postController.getComments);
router.post('/:id/comments', authenticateToken, postController.addComment);
router.put('/:id/comments/:commentId', authenticateToken, postController.updateComment);
router.delete('/:id/comments/:commentId', authenticateToken, postController.deleteComment);

// Share
router.post('/:id/share', authenticateToken, postController.sharePost);

// Download
router.get('/:id/download', authenticateToken, postController.downloadSong);
router.get('/:id/download/check', authenticateToken, postController.checkDownload);

module.exports = router;

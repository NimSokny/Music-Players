const express = require('express');
const router = express.Router();
const followController = require('../controllers/followController');
const { authenticateToken } = require('../middleware/auth');

router.get('/search', authenticateToken, followController.searchUsers);
router.get('/:userId', followController.getPublicProfile);
router.get('/:userId/followers', followController.getFollowers);
router.get('/:userId/following', followController.getFollowing);
router.post('/:userId/follow', authenticateToken, followController.toggleFollow);

module.exports = router;

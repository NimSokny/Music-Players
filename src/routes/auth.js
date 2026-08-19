const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');
const { validate, registerValidation, loginValidation } = require('../middleware/validator');
const { uploadAvatar } = require('../middleware/upload');

// Public routes
router.post('/register', registerValidation, validate, authController.register);
router.post('/login', loginValidation, validate, authController.login);

// Protected routes
router.get('/profile', authenticateToken, authController.getProfile);
router.put('/profile', authenticateToken, uploadAvatar, authController.updateProfile);

module.exports = router;

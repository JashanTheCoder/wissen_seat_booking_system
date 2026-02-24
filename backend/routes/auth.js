/**
 * Authentication Routes - Wissen Seat Booking System
 * © 2026 Wissen Technology
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');

// Login or register
router.post('/login', authController.login);

// Get current user
router.get('/me', auth, authController.getMe);

// Logout
router.post('/logout', auth, authController.logout);

module.exports = router;

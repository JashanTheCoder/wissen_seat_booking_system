/**
 * Schedule Routes - Wissen Seat Booking System
 * © 2026 Wissen Technology
 */

const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/scheduleController');
const auth = require('../middleware/auth');

// Get schedule for logged-in user
router.get('/', auth, scheduleController.getSchedule);

module.exports = router;

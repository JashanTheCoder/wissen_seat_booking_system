/**
 * Booking Routes - Wissen Seat Booking System
 * © 2026 Wissen Technology
 */

const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const auth = require('../middleware/auth');

// Get seat availability for a specific date
router.get('/seats/:date', auth, bookingController.getSeats);

// Book a seat
router.post('/book', auth, bookingController.bookSeat);

// Release a seat
router.post('/release', auth, bookingController.releaseSeat);

module.exports = router;

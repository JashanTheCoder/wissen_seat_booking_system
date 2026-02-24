/**
 * Booking Model - Wissen Seat Booking System
 * © 2026 Wissen Technology
 */

const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['BOOKED', 'RELEASED'],
    required: true,
    default: 'BOOKED'
  },
  seatType: {
    type: String,
    enum: ['REGULAR', 'FLEX'],
    required: true
  }
}, {
  timestamps: true
});

// Compound index to ensure one booking per user per date
bookingSchema.index({ userId: 1, date: 1 }, { unique: true });

// Index for querying bookings by date and status
bookingSchema.index({ date: 1, status: 1 });

module.exports = mongoose.model('Booking', bookingSchema);

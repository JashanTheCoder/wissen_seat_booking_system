/**
 * DailySeat Model - Wissen Seat Booking System
 * © 2026 Wissen Technology
 */

const mongoose = require('mongoose');

const dailySeatSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    unique: true
  },
  totalSeats: {
    type: Number,
    default: 50
  },
  regularBooked: {
    type: Number,
    default: 0,
    min: 0
  },
  flexBooked: {
    type: Number,
    default: 0,
    min: 0
  },
  releasedSeats: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

// Virtual field for available flex seats
dailySeatSchema.virtual('availableFlexSeats').get(function() {
  return 10 + this.releasedSeats - this.flexBooked;
});

// Virtual field for available regular seats
dailySeatSchema.virtual('availableRegularSeats').get(function() {
  return 40 - this.regularBooked;
});

// Ensure virtuals are included in JSON
dailySeatSchema.set('toJSON', { virtuals: true });
dailySeatSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('DailySeat', dailySeatSchema);

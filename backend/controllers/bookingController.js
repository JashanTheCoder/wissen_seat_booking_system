/**
 * Booking Controller - Wissen Seat Booking System
 * © 2026 Wissen Technology
 */

const Booking = require('../models/Booking');
const DailySeat = require('../models/DailySeat');
const User = require('../models/User');
const { isWorkingDay } = require('../services/weekCalculator');

/**
 * Get seat availability for a specific date
 * GET /api/booking/seats/:date
 */
exports.getSeats = async (req, res, next) => {
  try {
    const { date } = req.params;
    const userId = req.session.userId;

    // Parse date
    const bookingDate = new Date(date);
    bookingDate.setHours(0, 0, 0, 0);

    // Get user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if it's a working day for this user
    const isWorking = isWorkingDay(bookingDate, user.group);

    // Get or create daily seats record
    let dailySeats = await DailySeat.findOne({ date: bookingDate });
    if (!dailySeats) {
      dailySeats = await DailySeat.create({ date: bookingDate });
    }

    // Get user's booking for this date
    const userBooking = await Booking.findOne({
      userId: userId,
      date: bookingDate
    });

    // Calculate available seats
    const availableRegular = 40 - dailySeats.regularBooked;
    const availableFlex = 10 + dailySeats.releasedSeats - dailySeats.flexBooked;

    res.status(200).json({
      success: true,
      date: date,
      isWorkingDay: isWorking,
      availableSeats: isWorking ? availableRegular : availableFlex,
      userBooking: userBooking ? {
        status: userBooking.status,
        seatType: userBooking.seatType
      } : null,
      seatDetails: {
        totalSeats: 50,
        regularBooked: dailySeats.regularBooked,
        flexBooked: dailySeats.flexBooked,
        releasedSeats: dailySeats.releasedSeats,
        regularAvailable: availableRegular,
        flexAvailable: availableFlex
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Book a seat for a specific date
 * POST /api/booking/book
 */
exports.bookSeat = async (req, res, next) => {
  try {
    const { date } = req.body;
    const userId = req.session.userId;

    if (!date) {
      return res.status(400).json({
        success: false,
        message: 'Date is required'
      });
    }

    // Parse date
    const bookingDate = new Date(date);
    bookingDate.setHours(0, 0, 0, 0);

    // Validate date is not in the past
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (bookingDate < today) {
      return res.status(400).json({
        success: false,
        message: 'Cannot book seats for past dates'
      });
    }

    // Check if user already has a booking
    const existingBooking = await Booking.findOne({
      userId: userId,
      date: bookingDate,
      status: 'BOOKED'
    });

    if (existingBooking) {
      return res.status(400).json({
        success: false,
        message: 'You already have a booking for this date'
      });
    }

    // Get user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if it's a working day
    const isWorking = isWorkingDay(bookingDate, user.group);

    // Get or create daily seats record
    let dailySeats = await DailySeat.findOne({ date: bookingDate });
    if (!dailySeats) {
      dailySeats = await DailySeat.create({ date: bookingDate });
    }

    // Determine seat type and check availability
    let seatType;

    if (isWorking) {
      // Working day - use regular seat
      const availableRegular = 40 - dailySeats.regularBooked;
      if (availableRegular <= 0) {
        return res.status(400).json({
          success: false,
          message: 'No regular seats available'
        });
      }
      seatType = 'REGULAR';
      dailySeats.regularBooked += 1;
    } else {
      // Non-working day - use flex seat
      const availableFlex = 10 + dailySeats.releasedSeats - dailySeats.flexBooked;
      if (availableFlex <= 0) {
        return res.status(400).json({
          success: false,
          message: 'No flexible seats available'
        });
      }
      seatType = 'FLEX';
      dailySeats.flexBooked += 1;
    }

    // Create booking
    const booking = await Booking.create({
      userId: userId,
      date: bookingDate,
      status: 'BOOKED',
      seatType: seatType
    });

    // Save daily seats
    await dailySeats.save();

    res.status(200).json({
      success: true,
      message: 'Seat booked successfully',
      booking: {
        date: date,
        status: booking.status,
        seatType: booking.seatType
      }
    });
  } catch (error) {
    // Handle unique constraint violation
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'You already have a booking for this date'
      });
    }
    next(error);
  }
};

/**
 * Release a booked seat
 * POST /api/booking/release
 */
exports.releaseSeat = async (req, res, next) => {
  try {
    const { date } = req.body;
    const userId = req.session.userId;

    if (!date) {
      return res.status(400).json({
        success: false,
        message: 'Date is required'
      });
    }

    // Parse date
    const bookingDate = new Date(date);
    bookingDate.setHours(0, 0, 0, 0);

    // Find active booking
    const booking = await Booking.findOne({
      userId: userId,
      date: bookingDate,
      status: 'BOOKED'
    });

    if (!booking) {
      return res.status(400).json({
        success: false,
        message: 'No active booking found for this date'
      });
    }

    // Update booking status
    booking.status = 'RELEASED';
    await booking.save();

    // Update daily seats
    const dailySeats = await DailySeat.findOne({ date: bookingDate });

    if (dailySeats) {
      if (booking.seatType === 'REGULAR') {
        dailySeats.regularBooked -= 1;
        dailySeats.releasedSeats += 1;
      } else {
        dailySeats.flexBooked -= 1;
      }
      await dailySeats.save();
    }

    res.status(200).json({
      success: true,
      message: 'Seat released successfully'
    });
  } catch (error) {
    next(error);
  }
};

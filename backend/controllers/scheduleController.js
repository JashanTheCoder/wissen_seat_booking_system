/**
 * Schedule Controller - Wissen Seat Booking System
 * © 2026 Wissen Technology
 */

const User = require('../models/User');
const { getWeekNumber, getWorkingDays, getCurrentWeekDays } = require('../services/weekCalculator');

/**
 * Get schedule for logged-in user
 * GET /api/schedule
 */
exports.getSchedule = async (req, res, next) => {
  try {
    const user = await User.findById(req.session.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const today = new Date();
    const weekNumber = getWeekNumber(today);
    const workingDays = getWorkingDays(user.group, weekNumber);

    res.status(200).json({
      success: true,
      weekNumber,
      workingDays,
      group: user.group
    });
  } catch (error) {
    next(error);
  }
};

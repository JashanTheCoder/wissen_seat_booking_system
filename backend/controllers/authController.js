/**
 * Authentication Controller - Wissen Seat Booking System
 * © 2026 Wissen Technology
 */

const User = require('../models/User');

/**
 * Login or register user
 * POST /api/auth/login
 */
exports.login = async (req, res, next) => {
  try {
    const { name, email, password, group } = req.body;

    // Validate input
    if (!name || !email || !password || !group) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Check if user exists
    let user = await User.findOne({ email });

    if (user) {
      // User exists - verify password
      const isMatch = await user.matchPassword(password);

      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }
    } else {
      // User doesn't exist - create new user
      user = await User.create({
        name,
        email,
        password,
        group
      });
    }

    // Create session
    req.session.userId = user._id;
    req.session.userGroup = user.group;

    // Save session explicitly
    req.session.save((err) => {
      if (err) {
        console.error('Session save error:', err);
        return res.status(500).json({
          success: false,
          message: 'Error creating session'
        });
      }

      console.log('Session created for user:', user.email);
      console.log('Session ID:', req.sessionID);

      res.status(200).json({
        success: true,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          group: user.group
        }
      });
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current logged-in user
 * GET /api/auth/me
 */
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.session.userId).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        group: user.group
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Logout user
 * POST /api/auth/logout
 */
exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Error logging out'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  });
};

/**
 * Authentication Middleware - Wissen Seat Booking System
 * © 2026 Wissen Technology
 *
 * Checks if user is logged in via session
 */
const auth = (req, res, next) => {
  console.log('Auth middleware - Session ID:', req.sessionID);
  console.log('Auth middleware - User ID:', req.session?.userId);

  if (req.session && req.session.userId) {
    // User is authenticated
    console.log('User authenticated:', req.session.userId);
    next();
  } else {
    // User is not authenticated
    console.log('User not authenticated - no session');
    return res.status(401).json({
      success: false,
      message: 'Unauthorized. Please login.'
    });
  }
};

module.exports = auth;

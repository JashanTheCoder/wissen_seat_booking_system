/**
 * Wissen Seat Booking System - Backend Server
 * © 2026 Wissen Technology
 */

require('dotenv').config();
const express = require('express');
const session = require('express-session');
const cors = require('cors');
const connectDB = require('./config/database');
const errorHandler = require('./middleware/errorHandler');

// Import routes
const authRoutes = require('./routes/auth');
const scheduleRoutes = require('./routes/schedule');
const bookingRoutes = require('./routes/booking');

// Initialize Express app
const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({
  origin: ['http://localhost:8000', 'http://127.0.0.1:8000', 'http://localhost:3001', 'null'], // Allow file:// and local servers
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'wissen-secret-key-2026',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // Set to false for development (HTTP)
    httpOnly: true,
    sameSite: 'lax', // Important for cross-origin requests
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/schedule', scheduleRoutes);
app.use('/api/booking', bookingRoutes);

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Wissen Seat Booking System - Server is running',
    version: '1.0.0'
  });
});

// Error handler (must be last)
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`╔════════════════════════════════════════════════╗`);
  console.log(`║   Wissen Seat Booking System - Server         ║`);
  console.log(`║   © 2026 Wissen Technology                     ║`);
  console.log(`╠════════════════════════════════════════════════╣`);
  console.log(`║   Server running on port ${PORT}                  ║`);
  console.log(`║   Environment: ${process.env.NODE_ENV || 'development'}                    ║`);
  console.log(`╚════════════════════════════════════════════════╝`);
});

/**
 * API Client for Wissen Seat Booking System
 * © 2026 Wissen Technology
 */

const API_BASE_URL = 'http://localhost:3000/api';

/**
 * Make HTTP request to API
 * @param {string} endpoint - API endpoint
 * @param {object} options - Fetch options
 * @returns {Promise} - API response
 */
async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;

  const defaultOptions = {
    credentials: 'include', // Include cookies for session
    mode: 'cors',
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const config = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  };

  try {
    console.log(`API Request: ${options.method || 'GET'} ${url}`);
    const response = await fetch(url, config);
    const data = await response.json();

    console.log(`API Response:`, data);

    if (!response.ok) {
      throw new Error(data.message || 'API request failed');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

/**
 * Authentication API
 */
const authAPI = {
  /**
   * Login or register user
   */
  login: async (credentials) => {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  /**
   * Get current logged-in user
   */
  getMe: async () => {
    return apiRequest('/auth/me');
  },

  /**
   * Logout user
   */
  logout: async () => {
    return apiRequest('/auth/logout', {
      method: 'POST',
    });
  },
};

/**
 * Schedule API
 */
const scheduleAPI = {
  /**
   * Get schedule for logged-in user
   */
  getSchedule: async () => {
    return apiRequest('/schedule');
  },
};

/**
 * Booking API
 */
const bookingAPI = {
  /**
   * Get seat availability for a specific date
   */
  getSeats: async (date) => {
    return apiRequest(`/booking/seats/${date}`);
  },

  /**
   * Book a seat
   */
  bookSeat: async (date) => {
    return apiRequest('/booking/book', {
      method: 'POST',
      body: JSON.stringify({ date }),
    });
  },

  /**
   * Release a seat
   */
  releaseSeat: async (date) => {
    return apiRequest('/booking/release', {
      method: 'POST',
      body: JSON.stringify({ date }),
    });
  },
};

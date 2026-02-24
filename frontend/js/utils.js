/**
 * Utility functions
 * Wissen Seat Booking System
 * © 2026 Wissen Technology
 */

/**
 * Format date to YYYY-MM-DD
 * @param {Date} date
 * @returns {string}
 */
function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Get day name from date
 * @param {Date} date
 * @returns {string}
 */
function getDayName(date) {
  return date.toLocaleDateString('en-US', { weekday: 'long' });
}

/**
 * Get current week days (Monday to Friday)
 * @returns {Array<Date>}
 */
function getCurrentWeekDays() {
  const days = [];
  const today = new Date();

  // Find Monday of current week
  const dayOfWeek = today.getDay();
  const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(today);
  monday.setDate(today.getDate() + diff);

  // Get Monday to Friday
  for (let i = 0; i < 5; i++) {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);
    days.push(day);
  }

  return days;
}

/**
 * Show notification toast
 * @param {string} message - Message to display
 * @param {string} type - Type of notification (success, error, info)
 */
function showNotification(message, type = 'info') {
  const notification = document.getElementById('notification');

  if (!notification) {
    console.warn('Notification element not found');
    return;
  }

  // Set message and type
  notification.textContent = message;
  notification.className = `notification ${type}`;

  // Show notification
  setTimeout(() => {
    notification.classList.add('show');
  }, 100);

  // Hide after 3 seconds
  setTimeout(() => {
    notification.classList.remove('show');
  }, 3000);
}

/**
 * Show error message in element
 * @param {string} elementId - Element ID
 * @param {string} message - Error message
 */
function showError(elementId, message) {
  const element = document.getElementById(elementId);
  if (element) {
    element.textContent = message;
    element.className = 'message error';
  }
}

/**
 * Show success message in element
 * @param {string} elementId - Element ID
 * @param {string} message - Success message
 */
function showSuccess(elementId, message) {
  const element = document.getElementById(elementId);
  if (element) {
    element.textContent = message;
    element.className = 'message success';
  }
}

/**
 * Clear message in element
 * @param {string} elementId - Element ID
 */
function clearMessage(elementId) {
  const element = document.getElementById(elementId);
  if (element) {
    element.textContent = '';
    element.className = 'message';
  }
}

/**
 * Validate email format
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Redirect to page
 * @param {string} page - Page filename
 */
function redirectTo(page) {
  window.location.href = page;
}

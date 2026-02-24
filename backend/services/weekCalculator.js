/**
 * Week Calculator Service - Wissen Seat Booking System
 * © 2026 Wissen Technology
 *
 * Handles 2-week rotation schedule for Wissen employee groups
 */

/**
 * Calculate week number from a reference start date
 * @param {Date} date - The date to calculate week number for
 * @returns {Number} - Week number starting from 1
 */
function getWeekNumber(date) {
  // Reference start date (a Monday) - adjust this to your office start date
  const startDate = new Date('2025-01-06');

  // Reset time to midnight for accurate day calculation
  const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const startOnly = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());

  const diffTime = dateOnly.getTime() - startOnly.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  const weekNumber = Math.floor(diffDays / 7) + 1;

  return weekNumber;
}

/**
 * Get working days for a group based on week number
 * @param {String} group - Group A or B
 * @param {Number} weekNumber - Current week number
 * @returns {Array} - Array of working day names
 */
function getWorkingDays(group, weekNumber) {
  const isOddWeek = weekNumber % 2 === 1;

  if (group === 'A') {
    return isOddWeek
      ? ['Monday', 'Tuesday', 'Wednesday']
      : ['Thursday', 'Friday'];
  } else { // Group B
    return isOddWeek
      ? ['Thursday', 'Friday']
      : ['Monday', 'Tuesday', 'Wednesday'];
  }
}

/**
 * Check if a date is a working day for a specific group
 * @param {Date} date - The date to check
 * @param {String} group - Group A or B
 * @returns {Boolean} - True if working day
 */
function isWorkingDay(date, group) {
  const weekNumber = getWeekNumber(date);
  const workingDays = getWorkingDays(group, weekNumber);
  const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });

  return workingDays.includes(dayName);
}

/**
 * Get all weekdays for the current week
 * @param {Date} date - Reference date (defaults to today)
 * @returns {Array} - Array of dates (Monday to Friday)
 */
function getCurrentWeekDays(date = new Date()) {
  const days = [];
  const current = new Date(date);

  // Find Monday of current week
  const dayOfWeek = current.getDay();
  const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Adjust if Sunday
  current.setDate(current.getDate() + diff);

  // Get Monday to Friday
  for (let i = 0; i < 5; i++) {
    days.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }

  return days;
}

module.exports = {
  getWeekNumber,
  getWorkingDays,
  isWorkingDay,
  getCurrentWeekDays
};

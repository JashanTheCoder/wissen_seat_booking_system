/**
 * Dashboard page functionality
 * Wissen Seat Booking System
 * © 2026 Wissen Technology
 */

// Global state
let currentUser = null;
let currentSchedule = null;
let weekDays = [];

// Initialize dashboard on page load
document.addEventListener('DOMContentLoaded', async () => {
  try {
    await loadDashboard();
    setupEventListeners();
  } catch (error) {
    console.error('Dashboard initialization error:', error);
    // If unauthorized, redirect to login
    if (error.message.includes('Unauthorized')) {
      redirectTo('login.html');
    } else {
      showNotification('Failed to load dashboard', 'error');
    }
  }
});

/**
 * Load dashboard data
 */
async function loadDashboard() {
  try {
    // Fetch user info
    const userResponse = await authAPI.getMe();
    currentUser = userResponse.user;

    // Fetch schedule
    const scheduleResponse = await scheduleAPI.getSchedule();
    currentSchedule = scheduleResponse;

    // Get week days
    weekDays = getCurrentWeekDays();

    // Render user info
    renderUserInfo();

    // Fetch and render weekly grid
    await renderWeeklyGrid();
  } catch (error) {
    throw error;
  }
}

/**
 * Render user information
 */
function renderUserInfo() {
  document.getElementById('userName').textContent = currentUser.name;
  document.getElementById('userNameFull').textContent = currentUser.name;
  document.getElementById('userGroup').textContent = `Group ${currentUser.group}`;
  document.getElementById('weekNumber').textContent = `Week ${currentSchedule.weekNumber}`;
  document.getElementById('workingDays').textContent = currentSchedule.workingDays.join(', ');
}

/**
 * Render weekly grid with seat availability
 */
async function renderWeeklyGrid() {
  const weeklyGrid = document.getElementById('weeklyGrid');
  weeklyGrid.innerHTML = '<div class="loading">Loading seats...</div>';

  try {
    // Fetch seat data for all days
    const seatPromises = weekDays.map(day =>
      bookingAPI.getSeats(formatDate(day))
    );
    const seatData = await Promise.all(seatPromises);

    // Clear loading message
    weeklyGrid.innerHTML = '';

    // Render day cards
    weekDays.forEach((day, index) => {
      const dayCard = createDayCard(day, seatData[index]);
      weeklyGrid.appendChild(dayCard);
    });
  } catch (error) {
    weeklyGrid.innerHTML = '<div class="loading">Error loading seat data</div>';
    console.error('Error loading seats:', error);
  }
}

/**
 * Create day card element
 * @param {Date} day - Date object
 * @param {Object} seatData - Seat availability data
 * @returns {HTMLElement}
 */
function createDayCard(day, seatData) {
  const card = document.createElement('div');
  card.className = 'day-card';
  card.dataset.date = formatDate(day);

  const dayName = getDayName(day);
  const isWorkingDay = seatData.isWorkingDay;
  const availableSeats = seatData.availableSeats;
  const userBooking = seatData.userBooking;

  // Determine card state
  let cardState = 'available';
  let bookButtonEnabled = true;
  let releaseButtonEnabled = false;

  if (userBooking && userBooking.status === 'BOOKED') {
    cardState = 'booked';
    bookButtonEnabled = false;
    releaseButtonEnabled = true;
  } else if (availableSeats <= 0) {
    cardState = 'full';
    bookButtonEnabled = false;
  }

  // Check if date is in the past
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const cardDate = new Date(day);
  cardDate.setHours(0, 0, 0, 0);

  if (cardDate < today) {
    cardState = 'not-allowed';
    bookButtonEnabled = false;
    releaseButtonEnabled = false;
  }

  card.className = `day-card ${cardState}`;

  // Build card HTML
  card.innerHTML = `
    <h3 class="day-name">${dayName}</h3>
    <p class="day-type ${isWorkingDay ? 'working' : 'non-working'}">
      ${isWorkingDay ? 'Working Day' : 'Non-Working Day'}
    </p>
    <p class="available-seats">
      Available: ${availableSeats}
    </p>
    <div class="card-actions">
      <button
        class="btn btn-book"
        data-date="${formatDate(day)}"
        ${!bookButtonEnabled ? 'disabled' : ''}
      >
        ${userBooking && userBooking.status === 'BOOKED' ? 'Already Booked' : 'Book Seat'}
      </button>
      <button
        class="btn btn-release"
        data-date="${formatDate(day)}"
        ${!releaseButtonEnabled ? 'disabled' : ''}
      >
        Release Seat
      </button>
    </div>
  `;

  return card;
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
  // Logout button
  document.getElementById('logoutBtn').addEventListener('click', handleLogout);

  // Delegate event listeners for book/release buttons
  document.getElementById('weeklyGrid').addEventListener('click', async (e) => {
    if (e.target.classList.contains('btn-book')) {
      await handleBookSeat(e.target.dataset.date);
    } else if (e.target.classList.contains('btn-release')) {
      await handleReleaseSeat(e.target.dataset.date);
    }
  });
}

/**
 * Handle book seat action
 * @param {string} date - Date in YYYY-MM-DD format
 */
async function handleBookSeat(date) {
  try {
    const response = await bookingAPI.bookSeat(date);

    if (response.success) {
      showNotification(response.message, 'success');
      // Refresh the specific day card
      await updateDayCard(date);
    }
  } catch (error) {
    showNotification(error.message || 'Failed to book seat', 'error');
  }
}

/**
 * Handle release seat action
 * @param {string} date - Date in YYYY-MM-DD format
 */
async function handleReleaseSeat(date) {
  try {
    const response = await bookingAPI.releaseSeat(date);

    if (response.success) {
      showNotification(response.message, 'success');
      // Refresh the specific day card
      await updateDayCard(date);
    }
  } catch (error) {
    showNotification(error.message || 'Failed to release seat', 'error');
  }
}

/**
 * Update a specific day card
 * @param {string} date - Date in YYYY-MM-DD format
 */
async function updateDayCard(date) {
  try {
    // Fetch updated seat data
    const seatData = await bookingAPI.getSeats(date);

    // Find the card and update it
    const card = document.querySelector(`.day-card[data-date="${date}"]`);
    if (card) {
      const dayDate = new Date(date);
      const newCard = createDayCard(dayDate, seatData);
      card.replaceWith(newCard);
    }
  } catch (error) {
    console.error('Error updating day card:', error);
  }
}

/**
 * Handle logout
 */
async function handleLogout() {
  try {
    await authAPI.logout();
    showNotification('Logged out successfully', 'success');

    setTimeout(() => {
      redirectTo('login.html');
    }, 500);
  } catch (error) {
    console.error('Logout error:', error);
    // Redirect anyway
    redirectTo('login.html');
  }
}

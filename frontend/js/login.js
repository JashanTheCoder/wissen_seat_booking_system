/**
 * Login page functionality
 * Wissen Seat Booking System
 * © 2026 Wissen Technology
 */

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');

  // Handle login form submission
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearMessage('message');

    // Get form data
    const formData = new FormData(loginForm);
    const credentials = {
      name: formData.get('name').trim(),
      email: formData.get('email').trim(),
      password: formData.get('password'),
      group: formData.get('group'),
    };

    // Validate input
    if (!credentials.name || !credentials.email || !credentials.password || !credentials.group) {
      showError('message', 'All fields are required');
      return;
    }

    if (!isValidEmail(credentials.email)) {
      showError('message', 'Invalid email format');
      return;
    }

    if (credentials.password.length < 6) {
      showError('message', 'Password must be at least 6 characters');
      return;
    }

    // Disable submit button
    const submitBtn = loginForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Logging in...';

    try {
      // Call login API
      const response = await authAPI.login(credentials);

      if (response.success) {
        showSuccess('message', 'Login successful! Redirecting...');

        // Redirect to dashboard after short delay
        setTimeout(() => {
          redirectTo('dashboard.html');
        }, 1000);
      }
    } catch (error) {
      showError('message', error.message || 'Login failed. Please try again.');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Login';
    }
  });
});

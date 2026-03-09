/**
 * Username validator for open-source version
 * Contains only generic validation logic
 */

/**
 * Validates username according to platform rules
 * @param {string} username - The username to validate
 * @returns {Object} Validation result with success flag and error message
 */
function validateUsername(username) {
  // Check if username exists
  if (!username) {
    return {
      success: false,
      error: 'Username is required'
    };
  }

  // Check minimum length
  if (username.length < 3) {
    return {
      success: false,
      error: 'Username must be at least 3 characters long'
    };
  }

  // Check character format
  const validFormat = /^[a-zA-Z0-9_-]+$/;
  if (!validFormat.test(username)) {
    return {
      success: false,
      error: 'Username can only contain letters, numbers, hyphens, and underscores'
    };
  }

  return {
    success: true,
    error: null
  };
}

module.exports = { validateUsername };

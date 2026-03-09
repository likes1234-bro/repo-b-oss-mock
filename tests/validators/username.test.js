const { validateUsername } = require('../../src/validators/username');

describe('Username Validator', () => {
  test('should reject empty username', () => {
    const result = validateUsername('');
    expect(result.success).toBe(false);
    expect(result.error).toBe('Username is required');
  });

  test('should reject username shorter than 3 characters', () => {
    const result = validateUsername('ab');
    expect(result.success).toBe(false);
    expect(result.error).toBe('Username must be at least 3 characters long');
  });

  test('should reject username with invalid characters', () => {
    const result = validateUsername('user@name!');
    expect(result.success).toBe(false);
    expect(result.error).toBe('Username can only contain letters, numbers, hyphens, and underscores');
  });

  test('should accept valid username with letters and numbers', () => {
    const result = validateUsername('user123');
    expect(result.success).toBe(true);
    expect(result.error).toBe(null);
  });

  test('should accept valid username with hyphens and underscores', () => {
    const result = validateUsername('user_name-123');
    expect(result.success).toBe(true);
    expect(result.error).toBe(null);
  });
});

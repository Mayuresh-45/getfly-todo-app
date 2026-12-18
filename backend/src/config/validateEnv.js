// Minimum acceptable secret length.
const MIN_SECRET_LENGTH = 32;

// Common placeholder values that must not be used in a real environment.
const PLACEHOLDERS = [
  'your_jwt_secret_here',
  'replace_with_a_long_random_secret',
  'changeme',
  'change_me',
  'secret',
  'jwt_secret',
  'none',
  'test',
];

/**
 * Validate JWT configuration at startup. Fails safely with a clear message
 * when the secret is missing, too short, or still a placeholder. The secret
 * value itself is never printed.
 */
export function validateEnv() {
  const secret = process.env.JWT_SECRET;

  if (typeof secret !== 'string' || secret.trim() === '') {
    throw new Error(
      'JWT_SECRET is not configured. Set a strong random value of at least ' +
        `${MIN_SECRET_LENGTH} characters in your environment (.env).`
    );
  }

  if (secret.length < MIN_SECRET_LENGTH) {
    throw new Error(
      `JWT_SECRET is too short (${secret.length} characters). It must be at ` +
        `least ${MIN_SECRET_LENGTH} characters. The secret value is not printed.`
    );
  }

  if (PLACEHOLDERS.includes(secret.trim().toLowerCase())) {
    throw new Error(
      'JWT_SECRET is still set to a placeholder value. Generate a strong ' +
        'random secret before starting the server. The secret value is not printed.'
    );
  }
}

export default validateEnv;

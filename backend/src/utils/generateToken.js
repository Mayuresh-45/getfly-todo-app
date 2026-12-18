import jwt from 'jsonwebtoken';

/**
 * Sign a JWT for the given user id. The secret is read from the environment
 * and is never hardcoded.
 */
export function generateToken(userId) {
  return jwt.sign({ id: String(userId) }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  });
}

export default generateToken;

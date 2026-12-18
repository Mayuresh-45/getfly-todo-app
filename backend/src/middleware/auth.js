import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Authentication middleware. Reads a Bearer token from the Authorization
 * header, verifies its signature and expiry, and attaches the authenticated
 * user document to req.user. Responds 401 for missing, invalid or expired tokens.
 */
export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new AppError('Not authorized, no token provided', 401);
  }

  // Throws JsonWebTokenError / TokenExpiredError, handled centrally.
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  // Password is excluded by the schema's `select: false`.
  const user = await User.findById(decoded.id);
  if (!user) {
    throw new AppError('Not authorized, user no longer exists', 401);
  }

  req.user = user;
  next();
});

export default protect;

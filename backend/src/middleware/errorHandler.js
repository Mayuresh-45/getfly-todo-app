import mongoose from 'mongoose';
import { AppError } from '../utils/AppError.js';

/**
 * Translate known error shapes into an AppError with a proper status code.
 */
function normalizeError(err) {
  if (err instanceof AppError) {
    return err;
  }

  // Mongoose schema validation
  if (err instanceof mongoose.Error.ValidationError) {
    const messages = Object.values(err.errors).map((e) => e.message);
    return new AppError(messages.join('; ') || 'Validation failed', 400);
  }

  // Invalid ObjectId / cast failure
  if (err instanceof mongoose.Error.CastError) {
    return new AppError(`Invalid value for ${err.path}`, 400);
  }

  // Duplicate key (e.g. unique email)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return new AppError(`An account with that ${field} already exists`, 409);
  }

  // JSON body parsing error
  if (err.type === 'entity.parse.failed') {
    return new AppError('Invalid JSON body', 400);
  }

  // JWT errors
  if (err.name === 'TokenExpiredError') {
    return new AppError('Not authorized, token expired', 401);
  }
  if (err.name === 'JsonWebTokenError') {
    return new AppError('Not authorized, invalid token', 401);
  }

  return err;
}

/**
 * Centralized error handler. Must be registered last.
 * Never leaks stack traces or internal details in production.
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const normalized = normalizeError(err);
  const statusCode = normalized.statusCode || 500;
  const isServerError = statusCode >= 500;

  // Log server-side errors only; never log request bodies or credentials.
  if (isServerError) {
    console.error(`[error] ${req.method} ${req.originalUrl}: ${normalized.message}`);
  }

  const message =
    isServerError && process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : normalized.message;

  res.status(statusCode).json({ status: 'error', message });
}

export default errorHandler;

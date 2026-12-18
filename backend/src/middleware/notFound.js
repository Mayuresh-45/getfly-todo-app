import { AppError } from '../utils/AppError.js';

/**
 * Catch-all for unmatched routes. Forwards a 404 to the error handler.
 */
export function notFound(req, res, next) {
  next(new AppError('Route not found', 404));
}

export default notFound;

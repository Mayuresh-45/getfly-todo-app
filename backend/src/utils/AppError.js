/**
 * Operational error with an HTTP status code. Thrown from controllers and
 * middleware; translated into a JSON response by the centralized error handler.
 */
export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;

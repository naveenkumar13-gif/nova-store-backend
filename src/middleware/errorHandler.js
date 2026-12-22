import { env } from '../config/env.js';

/**
 * Forwards unmatched routes as 404 errors to the centralized error handler.
 */
export const notFoundHandler = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

/**
 * Centralized Express error-handling middleware.
 */
export const errorHandler = (err, req, res, _next) => {
  const statusCode = err.statusCode || err.status || 500;
  const isServerError = statusCode >= 500;

  if (isServerError || env.nodeEnv === 'development') {
    console.error(`[Error] ${req.method} ${req.originalUrl} ->`, err);
  }

  res.status(statusCode).json({
    success: false,
    message: isServerError && env.nodeEnv === 'production'
      ? 'Internal server error'
      : err.message || 'Internal server error',
    ...(err.details && { errors: err.details }),
    ...(env.nodeEnv === 'development' && { stack: err.stack }),
  });
};

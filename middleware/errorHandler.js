// middleware/errorHandler.js
// Centralized error-handling middleware. Any error passed to next(err)
// anywhere in the app will end up here.

/**
 * Handles requests to routes that don't exist (404).
 * Should be registered AFTER all valid routes.
 */
const notFound = (req, res, next) => {
  const error = new Error(`Route not found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

/**
 * Global error handler. Catches errors from controllers/middleware
 * and sends a consistent JSON error response.
 * Must be registered LAST in server.js (it takes 4 arguments so
 * Express recognizes it as an error handler).
 */
const errorHandler = (err, req, res, next) => {
  // Handle invalid MongoDB ObjectId format
  if (err.name === 'CastError') {
    err.statusCode = 400;
    err.message = 'Invalid ID format';
  }

  // Handle duplicate key errors from MongoDB (e.g. duplicate shortCode)
  if (err.code === 11000) {
    err.statusCode = 409;
    err.message = 'Duplicate value entered, please try again';
  }

  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    // Only include the stack trace in development mode for debugging
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};

module.exports = { notFound, errorHandler };

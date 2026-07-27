// middleware/validateUrl.js
// Uses express-validator to validate incoming request data before
// it reaches the controller.

const { body, param, validationResult } = require('express-validator');

/**
 * Validation rules for creating a short URL.
 * - originalUrl must be present and a valid URL (http/https)
 * - expiresInDays (optional) must be a positive number if provided
 */
const createUrlValidationRules = [
  body('originalUrl')
    .trim()
    .notEmpty()
    .withMessage('originalUrl is required')
    .bail()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('originalUrl must be a valid URL and include http:// or https://'),

  body('expiresInDays')
    .optional()
    .isFloat({ gt: 0 })
    .withMessage('expiresInDays must be a positive number'),
];

/**
 * Validation rule for the short code used in redirect / stats routes.
 * Ensures the code only contains URL-safe characters and is a reasonable length.
 */
const shortCodeValidationRules = [
  param('shortCode')
    .trim()
    .notEmpty()
    .withMessage('shortCode is required')
    .isLength({ min: 3, max: 20 })
    .withMessage('shortCode must be between 3 and 20 characters')
    .matches(/^[a-zA-Z0-9_-]+$/)
    .withMessage('shortCode contains invalid characters'),
];

/**
 * Middleware that checks the results of the validation rules above.
 * If there are validation errors, responds with 400 and a list of messages.
 * Otherwise, passes control to the next middleware/controller.
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }

  next();
};

module.exports = {
  createUrlValidationRules,
  shortCodeValidationRules,
  handleValidationErrors,
};

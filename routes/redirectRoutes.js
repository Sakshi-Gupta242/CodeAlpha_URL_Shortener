// routes/redirectRoutes.js
// Handles the root-level short URL redirect, e.g. GET /aZ3kD9
// Kept separate from urlRoutes.js (which is mounted under /api/url)
// because this route lives at the root of the app.

const express = require('express');
const router = express.Router();

const { redirectToOriginalUrl } = require('../controllers/urlController');
const {
  shortCodeValidationRules,
  handleValidationErrors,
} = require('../middleware/validateUrl');

// @route   GET /:shortCode
// @desc    Redirect to the original URL
router.get(
  '/:shortCode',
  shortCodeValidationRules,
  handleValidationErrors,
  redirectToOriginalUrl
);

module.exports = router;

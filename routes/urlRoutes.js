// routes/urlRoutes.js
// Defines all API routes related to URL shortening and mounts the
// appropriate validation middleware and controller functions.

const express = require('express');
const router = express.Router();

const {
  createShortUrl,
  redirectToOriginalUrl,
  getUrlStats,
  getAllUrls,
} = require('../controllers/urlController');

const {
  createUrlValidationRules,
  shortCodeValidationRules,
  handleValidationErrors,
} = require('../middleware/validateUrl');

// @route   POST /api/url/shorten
// @desc    Create a new short URL
router.post(
  '/shorten',
  createUrlValidationRules,
  handleValidationErrors,
  createShortUrl
);

// @route   GET /api/url/stats/:shortCode
// @desc    Get click stats for a short URL
router.get(
  '/stats/:shortCode',
  shortCodeValidationRules,
  handleValidationErrors,
  getUrlStats
);

// @route   GET /api/url
// @desc    Get all short URLs
router.get('/', getAllUrls);

module.exports = router;

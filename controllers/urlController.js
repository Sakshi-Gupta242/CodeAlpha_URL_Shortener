// controllers/urlController.js
// Contains the core business logic for creating, redirecting,
// and fetching stats for shortened URLs.

const Url = require('../models/Url');
const generateShortCode = require('../utils/generateShortCode');

/**
 * @desc    Create a short URL from a long/original URL
 * @route   POST /api/url/shorten
 * @access  Public
 * @body    { originalUrl: string, expiresInDays?: number }
 */
const createShortUrl = async (req, res, next) => {
  try {
    const { originalUrl, expiresInDays } = req.body;
    const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;

    // If the same original URL was already shortened and is not expired,
    // return the existing short URL instead of creating a duplicate entry.
    const existingUrl = await Url.findOne({ originalUrl });
    if (existingUrl && (!existingUrl.expiresAt || existingUrl.expiresAt > new Date())) {
      return res.status(200).json({
        success: true,
        message: 'Short URL already exists for this original URL',
        data: existingUrl,
      });
    }

    // Generate a unique short code. In the extremely rare case of a
    // collision, retry until a unique one is found.
    let shortCode;
    let codeExists = true;
    while (codeExists) {
      shortCode = generateShortCode();
      // eslint-disable-next-line no-await-in-loop
      codeExists = await Url.findOne({ shortCode });
    }

    // Calculate expiry date if expiresInDays was provided
    let expiresAt = null;
    if (expiresInDays) {
      expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + Number(expiresInDays));
    }

    const shortUrl = `${baseUrl}/${shortCode}`;

    const newUrl = await Url.create({
      originalUrl,
      shortCode,
      shortUrl,
      expiresAt,
    });

    return res.status(201).json({
      success: true,
      message: 'Short URL created successfully',
      data: newUrl,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Redirect a short URL to its original URL
 * @route   GET /:shortCode
 * @access  Public
 */
const redirectToOriginalUrl = async (req, res, next) => {
  try {
    const { shortCode } = req.params;

    const url = await Url.findOne({ shortCode });

    if (!url) {
      return res.status(404).json({
        success: false,
        message: 'Short URL not found',
      });
    }

    // Check if the short URL has expired
    if (url.expiresAt && url.expiresAt < new Date()) {
      return res.status(410).json({
        success: false,
        message: 'This short URL has expired',
      });
    }

    // Increment click count and save (fire-and-forget style, but awaited
    // here to keep data consistent before redirecting)
    url.clicks += 1;
    await url.save();

    return res.redirect(url.originalUrl);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get stats (click count, created date, etc.) for a short URL
 * @route   GET /api/url/stats/:shortCode
 * @access  Public
 */
const getUrlStats = async (req, res, next) => {
  try {
    const { shortCode } = req.params;

    const url = await Url.findOne({ shortCode });

    if (!url) {
      return res.status(404).json({
        success: false,
        message: 'Short URL not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        originalUrl: url.originalUrl,
        shortUrl: url.shortUrl,
        shortCode: url.shortCode,
        clicks: url.clicks,
        createdAt: url.createdAt,
        expiresAt: url.expiresAt,
        isExpired: url.expiresAt ? url.expiresAt < new Date() : false,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all shortened URLs (useful for a simple admin/listing view)
 * @route   GET /api/url
 * @access  Public
 */
const getAllUrls = async (req, res, next) => {
  try {
    const urls = await Url.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: urls.length,
      data: urls,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createShortUrl,
  redirectToOriginalUrl,
  getUrlStats,
  getAllUrls,
};

// models/Url.js
// Mongoose schema/model for storing shortened URLs.

const mongoose = require('mongoose');

const urlSchema = new mongoose.Schema(
  {
    // The original, full-length URL provided by the user
    originalUrl: {
      type: String,
      required: [true, 'Original URL is required'],
      trim: true,
    },

    // The unique short code generated for this URL (e.g. "aZ3kD9")
    shortCode: {
      type: String,
      required: true,
      unique: true,
      index: true, // Indexed for fast lookups on redirect
    },

    // Full short URL (e.g. http://localhost:5000/aZ3kD9) stored for convenience
    shortUrl: {
      type: String,
      required: true,
    },

    // Number of times the short URL has been visited/clicked
    clicks: {
      type: Number,
      default: 0,
    },

    // Optional expiry date. If set and in the past, the short URL
    // is considered expired and will no longer redirect.
    expiresAt: {
      type: Date,
      default: null,
    },
  },
  {
    // Automatically adds createdAt and updatedAt fields
    timestamps: true,
  }
);

module.exports = mongoose.model('Url', urlSchema);

// utils/generateShortCode.js
// Small utility wrapper around nanoid to generate short, URL-safe unique codes.

const { nanoid } = require('nanoid');

/**
 * Generates a short, URL-safe unique code.
 * Default length is 7 characters, which gives a huge number of possible
 * combinations while keeping the short URL short.
 *
 * @param {number} length - Length of the generated code (default: 7)
 * @returns {string} A unique short code, e.g. "aZ3kD9x"
 */
const generateShortCode = (length = 7) => {
  return nanoid(length);
};

module.exports = generateShortCode;

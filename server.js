// server.js
// Entry point of the application. Sets up Express, connects to MongoDB,
// mounts routes/middleware, and starts the server.

const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const urlRoutes = require('./routes/urlRoutes');
const redirectRoutes = require('./routes/redirectRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

// Load environment variables from .env into process.env
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Built-in middleware to parse incoming JSON request bodies
app.use(express.json());

// Simple health check route
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Server is up and running' });
});

// API routes for creating short URLs, stats, and listing all URLs
// e.g. POST /api/url/shorten, GET /api/url/stats/:shortCode, GET /api/url
app.use('/api/url', urlRoutes);

// Root-level redirect route, e.g. GET /aZ3kD9
// IMPORTANT: This is mounted last (among real routes) since it uses a
// wildcard-like ":shortCode" param that would otherwise catch everything.
app.use('/', redirectRoutes);

// 404 handler for any route not matched above
app.use(notFound);

// Global error handler (must be the last middleware registered)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

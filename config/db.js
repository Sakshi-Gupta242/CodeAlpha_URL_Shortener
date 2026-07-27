// config/db.js
// Handles the connection to MongoDB using Mongoose.

const mongoose = require('mongoose');

/**
 * Connects to MongoDB using the connection string defined in .env (MONGO_URI).
 * Exits the process if the connection fails, since the app cannot function
 * without a database.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    // Exit the process with failure code 1 if the DB connection fails
    process.exit(1);
  }
};

module.exports = connectDB;

const mongoose = require('mongoose');

let cachedPromise = null;

/**
 * Connect to MongoDB with connection caching for both long-lived Node servers
 * and warm serverless function instances.
 */
const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI (or MONGODB_URI) is not defined in environment variables.');
  }

  if (!cachedPromise) {
    cachedPromise = mongoose
      .connect(mongoUri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 8000,
      })
      .then((conn) => {
        console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
        return conn;
      })
      .catch((error) => {
        cachedPromise = null;
        throw error;
      });
  }

  return cachedPromise;
};

module.exports = connectDB;

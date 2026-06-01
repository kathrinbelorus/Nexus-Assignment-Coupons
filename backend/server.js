const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const healthRoutes  = require('./routes/health');
const resellerRoutes = require('./routes/reseller');
const adminRoutes   = require('./routes/admin');
const customerRoutes = require('./routes/customer');
const seedDatabase  = require('./seeders/seed');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

// Guard: fail fast if critical env vars are missing
if (!MONGO_URI) {
  console.error('FATAL: MONGO_URI is not set. Check your backend/.env file.');
  process.exit(1);
}
if (!process.env.JWT_SECRET) {
  console.error('FATAL: JWT_SECRET is not set. Check your backend/.env file.');
  process.exit(1);
}
if (!process.env.RESELLER_API_KEY) {
  console.error('FATAL: RESELLER_API_KEY is not set. Check your backend/.env file.');
  process.exit(1);
}

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/health',   healthRoutes);
app.use('/api/v1',       resellerRoutes);
app.use('/api/admin',    adminRoutes);
app.use('/api/customer', customerRoutes);

// Global error handler (catches anything thrown with next(err))
app.use((err, req, res, next) => {
  console.error('[Unhandled Error]:', err.stack);
  res.status(err.statusCode || 500).json({
    error_code: err.error_code || 'INTERNAL_ERROR',
    message: err.message || 'Internal Server Error',
  });
});

// Connect to MongoDB then start server
mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('[DB] Successfully connected to MongoDB.');
    await seedDatabase();
    app.listen(PORT, () => {
      console.log(`[Server] Running on port ${PORT} — NODE_ENV: ${process.env.NODE_ENV}`);
    });
  })
  .catch((err) => {
    console.error('[DB] Connection failed:', err.message);
    // Still start server so health check remains responsive
    app.listen(PORT, () => {
      console.log(`[Server] Started on port ${PORT} (Database unreachable)`);
    });
  });

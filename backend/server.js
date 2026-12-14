require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');

const connectDB = require('./config/db');
const { sanitizeBodyMiddleware } = require('./middleware/validateMiddleware');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const { uploadDir } = require('./middleware/uploadMiddleware');
const { ensureSeeded } = require('./seed/seedData');

const authRoutes = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const reservationRoutes = require('./routes/reservationRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const contactRoutes = require('./routes/contactRoutes');
const galleryRoutes = require('./routes/galleryRoutes');
const adminRoutes = require('./routes/adminRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const contentRoutes = require('./routes/contentRoutes');
const teamRoutes = require('./routes/teamRoutes');

const app = express();
app.set('trust proxy', 1);

// Security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// CORS configuration (supports configured CLIENT_URL, Vercel hostnames, and same-origin requests)
const buildAllowedOrigins = () => {
  const configured = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  const vercelHosts = [
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ]
    .filter(Boolean)
    .map((host) => `https://${host.trim().replace(/^https?:\/\//, '').replace(/\/+$/, '')}`);

  return Array.from(new Set([...configured, ...vercelHosts]));
};

const isSameOriginRequest = (origin, req) => {
  try {
    const requestHost = req.headers['x-forwarded-host'] || req.headers.host;
    if (!requestHost) return false;
    return new URL(origin).host === requestHost;
  } catch {
    return false;
  }
};

app.use(
  cors((req, callback) => {
    const origin = req.headers.origin;
    const allowedOrigins = buildAllowedOrigins();
    const isAllowed =
      !origin ||
      allowedOrigins.includes(origin.replace(/\/+$/, '')) ||
      isSameOriginRequest(origin, req);

    if (isAllowed) {
      return callback(null, { origin: true, credentials: true });
    }
    return callback(new Error(`Origin ${origin} is not allowed by CORS policy.`));
  })
);

// Body parsing & NoSQL key sanitization
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(sanitizeBodyMiddleware);

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 2500,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests from this IP. Please try again shortly.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Please wait a few minutes.' },
});

let seededOnce = false;
let seedInFlight = null;

const ensureAppReady = async () => {
  await connectDB();

  if (seededOnce) return;

  if (!seedInFlight) {
    seedInFlight = ensureSeeded()
      .then(() => {
        seededOnce = true;
      })
      .catch((error) => {
        // Guard against benign duplicate-key races if two cold serverless instances seed at once
        if (error?.code === 11000) {
          seededOnce = true;
          return;
        }
        seedInFlight = null;
        throw error;
      });
  }

  await seedInFlight;
};

app.use('/api', apiLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/admin-login', authLimiter);
app.use('/api/auth/register', authLimiter);

// Serve uploaded images statically
app.use('/uploads', express.static(uploadDir));

// Health check
app.get('/api/health', async (_req, res) => {
  const hasUri = Boolean(process.env.MONGO_URI || process.env.MONGODB_URI);
  let dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  let dbError = null;

  if (hasUri && dbStatus !== 'connected') {
    try {
      await ensureAppReady();
      dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
    } catch (error) {
      dbStatus = 'error';
      dbError = error.message;
    }
  }

  res.status(dbStatus === 'error' ? 503 : 200).json({
    status: dbStatus === 'connected' ? 'ok' : 'degraded',
    brand: 'LA FIORA',
    database: dbStatus,
    databaseConfigured: hasUri,
    ...(dbError ? { message: dbError } : {}),
    timestamp: new Date().toISOString(),
  });
});

// Ensure MongoDB connection and initial seed before handling API routes (needed for serverless invocations)
app.use('/api', async (req, _res, next) => {
  if (req.path === '/health') {
    return next();
  }
  try {
    await ensureAppReady();
    return next();
  } catch (error) {
    return next(error);
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/team', teamRoutes);

// 404 & Error Middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await ensureAppReady();
    app.listen(PORT, () => {
      console.log(`La Fiora API server listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start La Fiora server:', error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = app;

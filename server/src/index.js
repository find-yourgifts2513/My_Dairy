require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');

const authRoutes = require('./routes/auth');
const onboardingRoutes = require('./routes/onboarding');
const trackerRoutes = require('./routes/trackers');
const entryRoutes = require('./routes/entries');
const bingoRoutes = require('./routes/bingo');
const friendRoutes = require('./routes/friends');
const shareRoutes = require('./routes/share');
const hydrationRoutes = require('./routes/hydration');
const workoutRoutes = require('./routes/workouts');
const foodRoutes = require('./routes/food');
const sleepRoutes = require('./routes/sleep');
const habitRoutes = require('./routes/habits');
const lifeRoutes = require('./routes/life');

const app = express();

// Trust first proxy hop in production (Render, Railway, Fly, Nginx) for accurate rate limiting
app.set('trust proxy', 1);

// Security headers (allow same-origin/configured assets)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// CORS configuration
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim().replace(/\/+$/, ''))
  .filter(Boolean);

function isOriginAllowed(origin) {
  if (!origin) return true;
  const normalized = origin.replace(/\/+$/, '');
  return allowedOrigins.some((pattern) => {
    if (pattern === normalized) return true;
    // Support wildcard patterns like https://*.vercel.app
    if (pattern.includes('*')) {
      const escaped = pattern
        .split('*')
        .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
        .join('[a-zA-Z0-9-]+');
      return new RegExp(`^${escaped}$`).test(normalized);
    }
    return false;
  });
}

const corsOptions = {
  origin(origin, callback) {
    if (isOriginAllowed(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.use(express.json({ limit: '1mb' }));

// Gentle rate limiting on auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again in a few minutes.' },
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'my-dairy-2027-year-in-pixels',
    dbState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

// Routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/onboarding', onboardingRoutes);
app.use('/api/trackers', trackerRoutes);
app.use('/api/entries', entryRoutes);
app.use('/api/bingo', bingoRoutes);
app.use('/api/friends', friendRoutes);
app.use('/api/share', shareRoutes);
app.use('/api/hydration', hydrationRoutes);
app.use('/api/workouts', workoutRoutes);
app.use('/api/food', foodRoutes);
app.use('/api/sleep', sleepRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/life', lifeRoutes);

// 404 fallback for unknown API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Serve built React frontend in single-service production deployments when client/dist exists
const clientDistPath = path.resolve(__dirname, '../../client/dist');
const clientIndexHtml = path.join(clientDistPath, 'index.html');
if (process.env.NODE_ENV === 'production' && fs.existsSync(clientIndexHtml)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res) => {
    res.sendFile(clientIndexHtml);
  });
}

// Global error handler
app.use((err, req, res, _next) => {
  if (err && err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid resource ID format.' });
  }
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Internal server error.' });
});

const PORT = Number(process.env.PORT) || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

async function start() {
  if (!MONGODB_URI) {
    console.error('❌ Missing MONGODB_URI in server/.env. Copy server/.env.example to server/.env and configure it.');
    process.exit(1);
  }
  if (!process.env.JWT_SECRET) {
    console.error('❌ Missing JWT_SECRET in server/.env. Please set a long random secret.');
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');
    const server = app.listen(PORT, () => {
      console.log(`🚀 2027 Life in Pixels API running at http://localhost:${PORT}`);
    });

    const shutdown = async (signal) => {
      console.log(`\n${signal} received. Closing server gracefully...`);
      server.close(async () => {
        await mongoose.connection.close();
        process.exit(0);
      });
    };
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (err) {
    console.error('❌ Failed to connect to MongoDB:', err.message);
    process.exit(1);
  }
}

start();

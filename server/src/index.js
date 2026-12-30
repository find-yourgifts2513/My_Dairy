require('dotenv').config();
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

const app = express();

// Security headers
app.use(helmet());

// CORS configuration
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);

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

// 404 fallback
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Global error handler
app.use((err, req, res, _next) => {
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
    app.listen(PORT, () => {
      console.log(`🚀 2027 Year in Pixels API running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to connect to MongoDB:', err.message);
    process.exit(1);
  }
}

start();

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Tracker = require('../models/Tracker');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function signToken(userId) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured on the server.');
  }
  return jwt.sign({ sub: String(userId) }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const rawUsername = (req.body.username || '').trim().toLowerCase();
    const rawEmail = (req.body.email || '').trim().toLowerCase();
    const displayName = (req.body.displayName || rawUsername).trim();
    const password = String(req.body.password || '');

    if (!rawUsername || !/^[a-z0-9_.-]{3,24}$/.test(rawUsername)) {
      return res.status(400).json({
        error: 'Username must be 3–24 characters using letters, numbers, underscores, dots, or hyphens.',
      });
    }
    if (!rawEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }
    if (!displayName || displayName.length > 40) {
      return res.status(400).json({ error: 'Display name must be between 1 and 40 characters.' });
    }

    const existing = await User.findOne({
      $or: [{ username: rawUsername }, { email: rawEmail }],
    });
    if (existing) {
      const field = existing.username === rawUsername ? 'Username' : 'Email';
      return res.status(409).json({ error: `${field} is already taken.` });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await User.create({
      username: rawUsername,
      displayName,
      email: rawEmail,
      passwordHash,
      hasCompletedOnboarding: false,
    });

    const token = signToken(user._id);
    return res.status(201).json({
      token,
      user: user.toSafeObject(),
      trackers: [],
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'An account with that username or email already exists.' });
    }
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Could not create account. Please try again.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const identifier = (req.body.identifier || req.body.email || req.body.username || '')
      .trim()
      .toLowerCase();
    const password = String(req.body.password || '');

    if (!identifier || !password) {
      return res.status(400).json({ error: 'Please enter your username/email and password.' });
    }

    const user = await User.findOne({
      $or: [{ username: identifier }, { email: identifier }],
    }).select('+passwordHash');

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const token = signToken(user._id);
    const trackers = await Tracker.find({ userId: user._id }).sort({ order: 1, createdAt: 1 });

    return res.json({
      token,
      user: user.toSafeObject(),
      trackers,
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Could not sign in. Please try again.' });
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req, res) => {
  try {
    const trackers = await Tracker.find({ userId: req.user._id }).sort({ order: 1, createdAt: 1 });
    return res.json({
      user: req.user.toSafeObject(),
      trackers,
    });
  } catch (err) {
    console.error('Auth me error:', err);
    return res.status(500).json({ error: 'Could not load profile.' });
  }
});

module.exports = router;

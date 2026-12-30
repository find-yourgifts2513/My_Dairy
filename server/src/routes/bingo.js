const express = require('express');
const BingoCard = require('../models/BingoCard');
const { requireAuth } = require('../middleware/auth');
const { DEFAULT_BINGO_CELLS } = require('../config/defaults');
const { JOURNAL_YEAR } = require('../utils/calendar2027');

const router = express.Router();
router.use(requireAuth);

function buildDefaultCells() {
  return DEFAULT_BINGO_CELLS.map((text, index) => ({
    index,
    text,
    completed: index === 12, // Center FREE SPACE
    completedAt: index === 12 ? new Date() : null,
  }));
}

// GET /api/bingo
router.get('/', async (req, res) => {
  try {
    let card = await BingoCard.findOne({ userId: req.user._id, year: JOURNAL_YEAR });
    if (!card) {
      card = await BingoCard.create({
        userId: req.user._id,
        year: JOURNAL_YEAR,
        title: `${req.user.displayName}'s 2027 Bingo`,
        cells: buildDefaultCells(),
      });
    }
    return res.json({ bingoCard: card });
  } catch (err) {
    console.error('Get bingo error:', err);
    return res.status(500).json({ error: 'Could not load Bingo card.' });
  }
});

// PUT /api/bingo
router.put('/', async (req, res) => {
  try {
    const { title, cells } = req.body;
    if (!Array.isArray(cells) || cells.length !== 25) {
      return res.status(400).json({ error: 'Bingo card must contain exactly 25 cells.' });
    }

    const cleanedCells = cells.map((c, idx) => ({
      index: idx,
      text: String(c?.text || '').trim().slice(0, 80),
      completed: Boolean(c?.completed),
      completedAt: c?.completed ? (c?.completedAt ? new Date(c.completedAt) : new Date()) : null,
    }));

    const cleanedTitle = String(title || 'My 2027 Bingo Card').trim().slice(0, 60) || 'My 2027 Bingo Card';

    const card = await BingoCard.findOneAndUpdate(
      { userId: req.user._id, year: JOURNAL_YEAR },
      {
        $set: {
          title: cleanedTitle,
          cells: cleanedCells,
        },
      },
      { new: true, upsert: true, runValidators: true }
    );

    return res.json({ bingoCard: card });
  } catch (err) {
    console.error('Save bingo error:', err);
    return res.status(500).json({ error: 'Could not save Bingo card.' });
  }
});

// POST /api/bingo/reset
router.post('/reset', async (req, res) => {
  try {
    const card = await BingoCard.findOneAndUpdate(
      { userId: req.user._id, year: JOURNAL_YEAR },
      {
        $set: {
          title: `${req.user.displayName}'s 2027 Bingo`,
          cells: buildDefaultCells(),
        },
      },
      { new: true, upsert: true }
    );
    return res.json({ bingoCard: card });
  } catch (err) {
    console.error('Reset bingo error:', err);
    return res.status(500).json({ error: 'Could not reset Bingo card.' });
  }
});

module.exports = router;

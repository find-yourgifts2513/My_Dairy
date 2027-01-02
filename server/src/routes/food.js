const express = require('express');
const FoodLog = require('../models/FoodLog');
const { FOOD_CATEGORIES } = require('../models/FoodLog');
const { requireAuth } = require('../middleware/auth');
const { isValid2027DateKey } = require('../utils/calendar2027');
const { evaluateUserAchievements } = require('../utils/achievements');

const router = express.Router();
router.use(requireAuth);

// GET /api/food
router.get('/', async (req, res) => {
  try {
    const { date, month, page = 1, limit = 150 } = req.query;
    const query = { userId: req.user._id };

    if (date) {
      if (!isValid2027DateKey(String(date))) {
        return res.status(400).json({ error: 'Invalid 2027 date format.' });
      }
      query.date = String(date);
    } else if (month) {
      const m = Number(month);
      if (!Number.isInteger(m) || m < 1 || m > 12) {
        return res.status(400).json({ error: 'Invalid month (1–12).' });
      }
      query.date = { $regex: `^2027-${String(m).padStart(2, '0')}-` };
    }

    const safeLimit = Math.min(500, Math.max(1, Number(limit) || 150));
    const safePage = Math.max(1, Number(page) || 1);

    const [logs, allLogs] = await Promise.all([
      FoodLog.find(query)
        .sort({ date: -1, createdAt: -1 })
        .skip((safePage - 1) * safeLimit)
        .limit(safeLimit)
        .lean(),
      FoodLog.find({ userId: req.user._id }).sort({ date: 1 }).lean(),
    ]);

    return res.json({ logs, allLogs });
  } catch (err) {
    console.error('Get food logs error:', err);
    return res.status(500).json({ error: 'Could not fetch food logs.' });
  }
});

// POST /api/food
router.post('/', async (req, res) => {
  try {
    const { date, categories, description = '', notes = '' } = req.body;
    if (!isValid2027DateKey(String(date || ''))) {
      return res.status(400).json({ error: 'Please provide a valid 2027 date (YYYY-MM-DD).' });
    }

    const validCategories = [
      ...new Set(
        (Array.isArray(categories) ? categories : []).filter((c) => FOOD_CATEGORIES.includes(c))
      ),
    ];
    if (validCategories.length === 0) {
      return res.status(400).json({ error: 'Select at least one food category.' });
    }

    const log = await FoodLog.create({
      userId: req.user._id,
      date: String(date).trim(),
      categories: validCategories,
      description: String(description || '').trim().slice(0, 160),
      notes: String(notes || '').trim().slice(0, 300),
    });

    const { newlyUnlocked } = await evaluateUserAchievements(req.user);
    return res.status(201).json({ log, newlyUnlocked });
  } catch (err) {
    console.error('Create food log error:', err);
    return res.status(500).json({ error: 'Could not save food log.' });
  }
});

// PUT /api/food/:id
router.put('/:id', async (req, res) => {
  try {
    const log = await FoodLog.findOne({ _id: req.params.id, userId: req.user._id });
    if (!log) {
      return res.status(404).json({ error: 'Food log not found.' });
    }

    if (req.body.date !== undefined) {
      if (!isValid2027DateKey(String(req.body.date))) {
        return res.status(400).json({ error: 'Invalid 2027 date.' });
      }
      log.date = String(req.body.date).trim();
    }
    if (req.body.categories !== undefined) {
      const validCategories = [
        ...new Set(
          (Array.isArray(req.body.categories) ? req.body.categories : []).filter((c) =>
            FOOD_CATEGORIES.includes(c)
          )
        ),
      ];
      if (validCategories.length === 0) {
        return res.status(400).json({ error: 'Select at least one food category.' });
      }
      log.categories = validCategories;
    }
    if (req.body.description !== undefined) {
      log.description = String(req.body.description || '').trim().slice(0, 160);
    }
    if (req.body.notes !== undefined) {
      log.notes = String(req.body.notes || '').trim().slice(0, 300);
    }

    await log.save();
    const { newlyUnlocked } = await evaluateUserAchievements(req.user);
    return res.json({ log, newlyUnlocked });
  } catch (err) {
    console.error('Update food log error:', err);
    return res.status(500).json({ error: 'Could not update food log.' });
  }
});

// DELETE /api/food/:id
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await FoodLog.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ error: 'Food log not found.' });
    }
    return res.json({ deletedId: req.params.id });
  } catch (err) {
    console.error('Delete food log error:', err);
    return res.status(500).json({ error: 'Could not delete food log.' });
  }
});

module.exports = router;

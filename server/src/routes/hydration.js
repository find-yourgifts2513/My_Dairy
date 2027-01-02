const express = require('express');
const HydrationLog = require('../models/HydrationLog');
const { requireAuth } = require('../middleware/auth');
const { isValid2027DateKey } = require('../utils/calendar2027');
const { evaluateUserAchievements } = require('../utils/achievements');

const router = express.Router();
router.use(requireAuth);

// GET /api/hydration
router.get('/', async (req, res) => {
  try {
    const { date, month, page = 1, limit = 100 } = req.query;
    const query = { userId: req.user._id };

    if (date) {
      if (!isValid2027DateKey(String(date))) {
        return res.status(400).json({ error: 'Invalid 2027 date format (expected YYYY-MM-DD).' });
      }
      query.date = String(date);
    } else if (month) {
      const m = Number(month);
      if (!Number.isInteger(m) || m < 1 || m > 12) {
        return res.status(400).json({ error: 'Invalid month (1–12).' });
      }
      query.date = { $regex: `^2027-${String(m).padStart(2, '0')}-` };
    }

    const safeLimit = Math.min(500, Math.max(1, Number(limit) || 100));
    const safePage = Math.max(1, Number(page) || 1);

    const [logs, allYearAgg] = await Promise.all([
      HydrationLog.find(query)
        .sort({ date: -1, createdAt: -1 })
        .skip((safePage - 1) * safeLimit)
        .limit(safeLimit)
        .lean(),
      HydrationLog.aggregate([
        { $match: { userId: req.user._id } },
        {
          $group: {
            _id: '$date',
            totalMl: { $sum: '$amountMl' },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const goalMl = Number(req.user.waterGoalMl) || 2000;
    const dailyTotals = allYearAgg.map((d) => ({
      date: d._id,
      totalMl: d.totalMl,
      count: d.count,
      goalMet: d.totalMl >= goalMl,
      percent: Math.round((d.totalMl / goalMl) * 100),
    }));

    return res.json({
      goalMl,
      logs,
      dailyTotals,
    });
  } catch (err) {
    console.error('Get hydration error:', err);
    return res.status(500).json({ error: 'Could not fetch hydration logs.' });
  }
});

// POST /api/hydration
router.post('/', async (req, res) => {
  try {
    const { date, amountMl, note = '' } = req.body;
    if (!isValid2027DateKey(String(date || ''))) {
      return res.status(400).json({ error: 'Please provide a valid 2027 date (YYYY-MM-DD).' });
    }
    const amt = Number(amountMl);
    if (!Number.isFinite(amt) || amt < 1 || amt > 10000) {
      return res.status(400).json({ error: 'Water amount must be between 1 ml and 10,000 ml.' });
    }

    const log = await HydrationLog.create({
      userId: req.user._id,
      date: String(date).trim(),
      amountMl: Math.round(amt),
      note: String(note || '').trim().slice(0, 140),
    });

    const dayLogs = await HydrationLog.find({ userId: req.user._id, date: log.date }).lean();
    const dailyTotalMl = dayLogs.reduce((sum, item) => sum + item.amountMl, 0);
    const { newlyUnlocked } = await evaluateUserAchievements(req.user);

    return res.status(201).json({
      log,
      dailyTotalMl,
      newlyUnlocked,
    });
  } catch (err) {
    console.error('Create hydration error:', err);
    return res.status(500).json({ error: 'Could not save hydration log.' });
  }
});

// PUT /api/hydration/:id
router.put('/:id', async (req, res) => {
  try {
    const log = await HydrationLog.findOne({ _id: req.params.id, userId: req.user._id });
    if (!log) {
      return res.status(404).json({ error: 'Hydration entry not found.' });
    }

    if (req.body.date !== undefined) {
      if (!isValid2027DateKey(String(req.body.date))) {
        return res.status(400).json({ error: 'Invalid 2027 date.' });
      }
      log.date = String(req.body.date).trim();
    }
    if (req.body.amountMl !== undefined) {
      const amt = Number(req.body.amountMl);
      if (!Number.isFinite(amt) || amt < 1 || amt > 10000) {
        return res.status(400).json({ error: 'Water amount must be between 1 ml and 10,000 ml.' });
      }
      log.amountMl = Math.round(amt);
    }
    if (req.body.note !== undefined) {
      log.note = String(req.body.note || '').trim().slice(0, 140);
    }

    await log.save();
    const { newlyUnlocked } = await evaluateUserAchievements(req.user);
    return res.json({ log, newlyUnlocked });
  } catch (err) {
    console.error('Update hydration error:', err);
    return res.status(500).json({ error: 'Could not update hydration entry.' });
  }
});

// DELETE /api/hydration/:id
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await HydrationLog.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ error: 'Hydration entry not found.' });
    }
    return res.json({ deletedId: req.params.id });
  } catch (err) {
    console.error('Delete hydration error:', err);
    return res.status(500).json({ error: 'Could not delete hydration entry.' });
  }
});

module.exports = router;

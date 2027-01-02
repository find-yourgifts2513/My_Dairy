const express = require('express');
const SleepLog = require('../models/SleepLog');
const { requireAuth } = require('../middleware/auth');
const { isValid2027DateKey, computeSleepDurationMinutes } = require('../utils/calendar2027');
const { evaluateUserAchievements } = require('../utils/achievements');

const router = express.Router();
router.use(requireAuth);

// GET /api/sleep
router.get('/', async (req, res) => {
  try {
    const { date, month } = req.query;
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

    const [logs, allLogs] = await Promise.all([
      SleepLog.find(query).sort({ date: -1 }).lean(),
      SleepLog.find({ userId: req.user._id }).sort({ date: 1 }).lean(),
    ]);

    return res.json({
      logs,
      allLogs,
      selfCareChecklist: req.user.selfCareChecklist || [],
    });
  } catch (err) {
    console.error('Get sleep logs error:', err);
    return res.status(500).json({ error: 'Could not fetch sleep logs.' });
  }
});

// PUT /api/sleep (upsert sleep & self-care log for a 2027 date)
router.put('/', async (req, res) => {
  try {
    const {
      date,
      bedtime = '23:00',
      wakeTime = '07:00',
      quality = 3,
      selfCareCompleted = [],
      notes = '',
    } = req.body;

    if (!isValid2027DateKey(String(date || ''))) {
      return res.status(400).json({ error: 'Please provide a valid 2027 date (YYYY-MM-DD).' });
    }

    const durationMinutes = computeSleepDurationMinutes(bedtime, wakeTime);
    if (durationMinutes === null) {
      return res.status(400).json({ error: 'Bedtime and wake-up time must use HH:MM format.' });
    }

    const q = Number(quality);
    if (!Number.isInteger(q) || q < 1 || q > 5) {
      return res.status(400).json({ error: 'Sleep quality must be between 1 and 5.' });
    }

    const cleanSelfCare = [
      ...new Set(
        (Array.isArray(selfCareCompleted) ? selfCareCompleted : [])
          .map((id) => String(id).trim().slice(0, 40))
          .filter(Boolean)
      ),
    ].slice(0, 25);

    const log = await SleepLog.findOneAndUpdate(
      { userId: req.user._id, date: String(date).trim() },
      {
        $set: {
          bedtime: String(bedtime).trim(),
          wakeTime: String(wakeTime).trim(),
          durationMinutes,
          quality: q,
          selfCareCompleted: cleanSelfCare,
          notes: String(notes || '').trim().slice(0, 300),
        },
      },
      { new: true, upsert: true, runValidators: true }
    );

    const { newlyUnlocked } = await evaluateUserAchievements(req.user);
    return res.json({ log, newlyUnlocked });
  } catch (err) {
    console.error('Upsert sleep log error:', err);
    return res.status(500).json({ error: 'Could not save sleep log.' });
  }
});

// DELETE /api/sleep/:id
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await SleepLog.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ error: 'Sleep log not found.' });
    }
    return res.json({ deletedId: req.params.id });
  } catch (err) {
    console.error('Delete sleep log error:', err);
    return res.status(500).json({ error: 'Could not delete sleep log.' });
  }
});

module.exports = router;

const express = require('express');
const WorkoutLog = require('../models/WorkoutLog');
const { WORKOUT_TYPES, WORKOUT_INTENSITIES } = require('../models/WorkoutLog');
const { requireAuth } = require('../middleware/auth');
const { isValid2027DateKey } = require('../utils/calendar2027');
const { evaluateUserAchievements } = require('../utils/achievements');

const router = express.Router();
router.use(requireAuth);

// GET /api/workouts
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
      WorkoutLog.find(query)
        .sort({ date: -1, createdAt: -1 })
        .skip((safePage - 1) * safeLimit)
        .limit(safeLimit)
        .lean(),
      WorkoutLog.find({ userId: req.user._id }).sort({ date: 1 }).lean(),
    ]);

    return res.json({
      logs,
      allLogs,
      fitnessGoal: req.user.fitnessGoal || { weeklySessions: 3, weeklyMinutes: 150 },
    });
  } catch (err) {
    console.error('Get workouts error:', err);
    return res.status(500).json({ error: 'Could not fetch workout logs.' });
  }
});

// POST /api/workouts
router.post('/', async (req, res) => {
  try {
    const {
      date,
      workoutType,
      customTitle = '',
      durationMinutes = 0,
      steps = null,
      intensity = '',
      notes = '',
    } = req.body;

    if (!isValid2027DateKey(String(date || ''))) {
      return res.status(400).json({ error: 'Please provide a valid 2027 date (YYYY-MM-DD).' });
    }
    if (!WORKOUT_TYPES.includes(workoutType)) {
      return res.status(400).json({ error: 'Please select a valid workout type.' });
    }
    const mins = Number(durationMinutes);
    if (!Number.isFinite(mins) || mins < 0 || mins > 1440) {
      return res.status(400).json({ error: 'Duration must be between 0 and 1,440 minutes.' });
    }
    const cleanIntensity = WORKOUT_INTENSITIES.includes(String(intensity || ''))
      ? String(intensity || '')
      : '';

    let cleanSteps = null;
    if (steps !== null && steps !== '' && steps !== undefined) {
      const s = Number(steps);
      if (!Number.isFinite(s) || s < 0 || s > 250000) {
        return res.status(400).json({ error: 'Steps must be between 0 and 250,000.' });
      }
      cleanSteps = Math.round(s);
    }

    const log = await WorkoutLog.create({
      userId: req.user._id,
      date: String(date).trim(),
      workoutType,
      customTitle: String(customTitle || '').trim().slice(0, 60),
      durationMinutes: Math.round(mins),
      steps: cleanSteps,
      intensity: workoutType === 'Rest Day' ? 'rest' : cleanIntensity,
      notes: String(notes || '').trim().slice(0, 300),
    });

    const { newlyUnlocked } = await evaluateUserAchievements(req.user);
    return res.status(201).json({ log, newlyUnlocked });
  } catch (err) {
    console.error('Create workout error:', err);
    return res.status(500).json({ error: 'Could not save workout log.' });
  }
});

// PUT /api/workouts/:id
router.put('/:id', async (req, res) => {
  try {
    const log = await WorkoutLog.findOne({ _id: req.params.id, userId: req.user._id });
    if (!log) {
      return res.status(404).json({ error: 'Workout log not found.' });
    }

    if (req.body.date !== undefined) {
      if (!isValid2027DateKey(String(req.body.date))) {
        return res.status(400).json({ error: 'Invalid 2027 date.' });
      }
      log.date = String(req.body.date).trim();
    }
    if (req.body.workoutType !== undefined) {
      if (!WORKOUT_TYPES.includes(req.body.workoutType)) {
        return res.status(400).json({ error: 'Invalid workout type.' });
      }
      log.workoutType = req.body.workoutType;
    }
    if (req.body.customTitle !== undefined) {
      log.customTitle = String(req.body.customTitle || '').trim().slice(0, 60);
    }
    if (req.body.durationMinutes !== undefined) {
      const mins = Number(req.body.durationMinutes);
      if (!Number.isFinite(mins) || mins < 0 || mins > 1440) {
        return res.status(400).json({ error: 'Duration must be between 0 and 1,440 minutes.' });
      }
      log.durationMinutes = Math.round(mins);
    }
    if (req.body.steps !== undefined) {
      if (req.body.steps === null || req.body.steps === '') {
        log.steps = null;
      } else {
        const s = Number(req.body.steps);
        if (!Number.isFinite(s) || s < 0 || s > 250000) {
          return res.status(400).json({ error: 'Invalid steps count.' });
        }
        log.steps = Math.round(s);
      }
    }
    if (req.body.intensity !== undefined) {
      if (WORKOUT_INTENSITIES.includes(String(req.body.intensity))) {
        log.intensity = String(req.body.intensity);
      }
    }
    if (req.body.notes !== undefined) {
      log.notes = String(req.body.notes || '').trim().slice(0, 300);
    }

    await log.save();
    const { newlyUnlocked } = await evaluateUserAchievements(req.user);
    return res.json({ log, newlyUnlocked });
  } catch (err) {
    console.error('Update workout error:', err);
    return res.status(500).json({ error: 'Could not update workout log.' });
  }
});

// DELETE /api/workouts/:id
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await WorkoutLog.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ error: 'Workout log not found.' });
    }
    return res.json({ deletedId: req.params.id });
  } catch (err) {
    console.error('Delete workout error:', err);
    return res.status(500).json({ error: 'Could not delete workout log.' });
  }
});

module.exports = router;

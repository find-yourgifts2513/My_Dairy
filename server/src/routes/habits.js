const express = require('express');
const CustomHabit = require('../models/CustomHabit');
const { HABIT_TRACKING_TYPES } = require('../models/CustomHabit');
const HabitEntry = require('../models/HabitEntry');
const { requireAuth } = require('../middleware/auth');
const { isValid2027DateKey } = require('../utils/calendar2027');
const { evaluateUserAchievements } = require('../utils/achievements');

const router = express.Router();
router.use(requireAuth);

const HEX_RE = /^#[0-9A-Fa-f]{6}$/;

// GET /api/habits
router.get('/', async (req, res) => {
  try {
    const includeArchived = req.query.includeArchived === 'true';
    const filter = { userId: req.user._id };
    if (!includeArchived) {
      filter.isArchived = false;
    }

    const habits = await CustomHabit.find(filter).sort({ createdAt: 1 }).lean();
    const counts = await HabitEntry.aggregate([
      { $match: { userId: req.user._id, value: { $gt: 0 } } },
      { $group: { _id: '$habitId', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

    const enriched = habits.map((h) => ({
      ...h,
      completedCount: countMap.get(String(h._id)) || 0,
    }));

    return res.json({ habits: enriched });
  } catch (err) {
    console.error('Get habits error:', err);
    return res.status(500).json({ error: 'Could not load custom habits.' });
  }
});

// POST /api/habits
router.post('/', async (req, res) => {
  try {
    const {
      name,
      icon = 'sparkles',
      color = '#6B8E6E',
      trackingType = 'yesno',
      target = 1,
      unit = '',
      isPrivate = true,
      startDate = '2027-01-01',
    } = req.body;

    const cleanName = String(name || '').trim().slice(0, 50);
    if (!cleanName) {
      return res.status(400).json({ error: 'Habit name is required.' });
    }
    if (!HABIT_TRACKING_TYPES.includes(trackingType)) {
      return res.status(400).json({ error: 'Invalid tracking type.' });
    }
    const cleanColor = HEX_RE.test(String(color || '')) ? String(color).toUpperCase() : '#6B8E6E';
    const numTarget = Number(target);
    if (!Number.isFinite(numTarget) || numTarget < 0 || numTarget > 100000) {
      return res.status(400).json({ error: 'Target must be between 0 and 100,000.' });
    }
    const cleanStart = isValid2027DateKey(String(startDate)) ? String(startDate) : '2027-01-01';

    const habit = await CustomHabit.create({
      userId: req.user._id,
      name: cleanName,
      icon: String(icon || 'sparkles').trim().slice(0, 32),
      color: cleanColor,
      trackingType,
      target: trackingType === 'yesno' ? 1 : numTarget,
      unit: String(unit || '').trim().slice(0, 24),
      isPrivate: Boolean(isPrivate),
      isArchived: false,
      startDate: cleanStart,
    });

    return res.status(201).json({ habit: { ...habit.toObject(), completedCount: 0 } });
  } catch (err) {
    console.error('Create habit error:', err);
    return res.status(500).json({ error: 'Could not create custom habit.' });
  }
});

// PUT /api/habits/:id
router.put('/:id', async (req, res) => {
  try {
    const habit = await CustomHabit.findOne({ _id: req.params.id, userId: req.user._id });
    if (!habit) {
      return res.status(404).json({ error: 'Habit not found.' });
    }

    if (req.body.name !== undefined) {
      const cleanName = String(req.body.name || '').trim().slice(0, 50);
      if (!cleanName) {
        return res.status(400).json({ error: 'Habit name cannot be empty.' });
      }
      habit.name = cleanName;
    }
    if (req.body.icon !== undefined) {
      habit.icon = String(req.body.icon || 'sparkles').trim().slice(0, 32);
    }
    if (req.body.color !== undefined && HEX_RE.test(String(req.body.color))) {
      habit.color = String(req.body.color).toUpperCase();
    }
    if (req.body.trackingType !== undefined) {
      if (!HABIT_TRACKING_TYPES.includes(req.body.trackingType)) {
        return res.status(400).json({ error: 'Invalid tracking type.' });
      }
      habit.trackingType = req.body.trackingType;
    }
    if (req.body.target !== undefined) {
      const numTarget = Number(req.body.target);
      if (!Number.isFinite(numTarget) || numTarget < 0 || numTarget > 100000) {
        return res.status(400).json({ error: 'Invalid target value.' });
      }
      habit.target = habit.trackingType === 'yesno' ? 1 : numTarget;
    }
    if (req.body.unit !== undefined) {
      habit.unit = String(req.body.unit || '').trim().slice(0, 24);
    }
    if (req.body.isPrivate !== undefined) {
      habit.isPrivate = Boolean(req.body.isPrivate);
    }
    if (req.body.isArchived !== undefined) {
      habit.isArchived = Boolean(req.body.isArchived);
    }
    if (req.body.startDate !== undefined && isValid2027DateKey(String(req.body.startDate))) {
      habit.startDate = String(req.body.startDate);
    }

    await habit.save();
    return res.json({ habit });
  } catch (err) {
    console.error('Update habit error:', err);
    return res.status(500).json({ error: 'Could not update habit.' });
  }
});

// DELETE /api/habits/:id
router.delete('/:id', async (req, res) => {
  try {
    const habit = await CustomHabit.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!habit) {
      return res.status(404).json({ error: 'Habit not found.' });
    }
    await HabitEntry.deleteMany({ userId: req.user._id, habitId: habit._id });
    return res.json({ deletedId: req.params.id });
  } catch (err) {
    console.error('Delete habit error:', err);
    return res.status(500).json({ error: 'Could not delete habit.' });
  }
});

// GET /api/habits/:id/entries
router.get('/:id/entries', async (req, res) => {
  try {
    const habit = await CustomHabit.findOne({ _id: req.params.id, userId: req.user._id }).lean();
    if (!habit) {
      return res.status(404).json({ error: 'Habit not found.' });
    }

    const entries = await HabitEntry.find({
      userId: req.user._id,
      habitId: habit._id,
    })
      .sort({ date: 1 })
      .lean();

    return res.json({ habit, entries });
  } catch (err) {
    console.error('Get habit entries error:', err);
    return res.status(500).json({ error: 'Could not fetch habit entries.' });
  }
});

// PUT /api/habits/:id/entries
router.put('/:id/entries', async (req, res) => {
  try {
    const habit = await CustomHabit.findOne({ _id: req.params.id, userId: req.user._id });
    if (!habit) {
      return res.status(404).json({ error: 'Habit not found.' });
    }

    const { date, value, notes = '' } = req.body;
    if (!isValid2027DateKey(String(date || ''))) {
      return res.status(400).json({ error: 'Please provide a valid 2027 date (YYYY-MM-DD).' });
    }

    const numVal = Number(value);
    if (!Number.isFinite(numVal) || numVal < 0 || numVal > 100000) {
      return res.status(400).json({ error: 'Value must be between 0 and 100,000.' });
    }

    const entry = await HabitEntry.findOneAndUpdate(
      { userId: req.user._id, habitId: habit._id, date: String(date).trim() },
      {
        $set: {
          value: numVal,
          notes: String(notes || '').trim().slice(0, 300),
        },
      },
      { new: true, upsert: true, runValidators: true }
    );

    const { newlyUnlocked } = await evaluateUserAchievements(req.user);
    return res.json({ entry, newlyUnlocked });
  } catch (err) {
    console.error('Upsert habit entry error:', err);
    return res.status(500).json({ error: 'Could not save habit entry.' });
  }
});

// DELETE /api/habits/:id/entries/:entryId
router.delete('/:id/entries/:entryId', async (req, res) => {
  try {
    const deleted = await HabitEntry.findOneAndDelete({
      _id: req.params.entryId,
      habitId: req.params.id,
      userId: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ error: 'Habit entry not found.' });
    }
    return res.json({ deletedId: req.params.entryId });
  } catch (err) {
    console.error('Delete habit entry error:', err);
    return res.status(500).json({ error: 'Could not delete habit entry.' });
  }
});

module.exports = router;

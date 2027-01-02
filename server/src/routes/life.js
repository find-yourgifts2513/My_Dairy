const express = require('express');
const HydrationLog = require('../models/HydrationLog');
const WorkoutLog = require('../models/WorkoutLog');
const FoodLog = require('../models/FoodLog');
const SleepLog = require('../models/SleepLog');
const CustomHabit = require('../models/CustomHabit');
const HabitEntry = require('../models/HabitEntry');
const PixelEntry = require('../models/PixelEntry');
const Tracker = require('../models/Tracker');
const { requireAuth } = require('../middleware/auth');
const { isValid2027DateKey, JOURNAL_YEAR, MONTH_NAMES } = require('../utils/calendar2027');
const { evaluateUserAchievements } = require('../utils/achievements');

const router = express.Router();
router.use(requireAuth);

const STUDY_HOURS_BY_KEY = {
  peak: 4.5,
  solid: 3,
  light: 1,
  distracted: 0.5,
  rest: 0,
  zero: 0,
};

// GET /api/life/dashboard?date=2027-01-02
router.get('/dashboard', async (req, res) => {
  try {
    const date = String(req.query.date || '2027-01-02').trim();
    if (!isValid2027DateKey(date)) {
      return res.status(400).json({ error: 'Invalid 2027 date (expected YYYY-MM-DD).' });
    }

    const userId = req.user._id;
    const [
      hydrationLogs,
      workoutLogs,
      foodLogs,
      sleepLog,
      habits,
      habitEntries,
      trackers,
      pixelEntries,
    ] = await Promise.all([
      HydrationLog.find({ userId, date }).sort({ createdAt: -1 }).lean(),
      WorkoutLog.find({ userId, date }).sort({ createdAt: -1 }).lean(),
      FoodLog.find({ userId, date }).sort({ createdAt: -1 }).lean(),
      SleepLog.findOne({ userId, date }).lean(),
      CustomHabit.find({ userId, isArchived: false }).sort({ createdAt: 1 }).lean(),
      HabitEntry.find({ userId, date }).lean(),
      Tracker.find({ userId, isEnabled: true }).lean(),
      PixelEntry.find({ userId, year: JOURNAL_YEAR, dateKey: date }).lean(),
    ]);

    const trackerById = new Map(trackers.map((t) => [String(t._id), t]));
    const pixelByKey = {};
    let journalSummary = null;
    for (const pe of pixelEntries) {
      const t = trackerById.get(String(pe.trackerId));
      if (!t) continue;
      pixelByKey[t.key] = {
        trackerId: t._id,
        colorKeyId: pe.colorKeyId,
        colorHex: pe.colorHex,
        colorLabel: pe.colorLabel,
        hasNote: Boolean(pe.note || pe.textContent),
      };
      if (!t.isPeriodTracker && (pe.textContent || pe.note) && !journalSummary) {
        journalSummary = {
          trackerId: t._id,
          trackerName: t.name,
          excerpt: (pe.textContent || pe.note || '').slice(0, 120),
        };
      }
    }

    const habitEntryMap = new Map(habitEntries.map((he) => [String(he.habitId), he]));
    const habitItems = habits.map((h) => ({
      ...h,
      todayEntry: habitEntryMap.get(String(h._id)) || null,
    }));

    const waterGoalMl = Number(req.user.waterGoalMl) || 2000;
    const waterTotalMl = hydrationLogs.reduce((sum, l) => sum + l.amountMl, 0);

    return res.json({
      date,
      water: {
        totalMl: waterTotalMl,
        goalMl: waterGoalMl,
        percent: Math.min(100, Math.round((waterTotalMl / waterGoalMl) * 100)),
        logsCount: hydrationLogs.length,
      },
      workouts: {
        logs: workoutLogs,
        totalMinutes: workoutLogs.reduce((sum, w) => sum + (w.durationMinutes || 0), 0),
        sessionsCount: workoutLogs.filter((w) => w.workoutType !== 'Rest Day').length,
        hasRestDay: workoutLogs.some((w) => w.workoutType === 'Rest Day'),
      },
      food: {
        logs: foodLogs,
        categories: [...new Set(foodLogs.flatMap((f) => f.categories || []))],
      },
      sleep: sleepLog,
      mood: pixelByKey.mood || null,
      study: pixelByKey.study || null,
      nospend: pixelByKey.nospend || null,
      habits: habitItems,
      journal: journalSummary,
      selfCareChecklist: req.user.selfCareChecklist || [],
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    return res.status(500).json({ error: 'Could not load daily dashboard.' });
  }
});

// GET /api/life/wrapped?month=1..12
router.get('/wrapped', async (req, res) => {
  try {
    const month = Number(req.query.month || 1);
    if (!Number.isInteger(month) || month < 1 || month > 12) {
      return res.status(400).json({ error: 'Month must be between 1 and 12.' });
    }

    const userId = req.user._id;
    const mm = String(month).padStart(2, '0');
    const datePrefix = { $regex: `^${JOURNAL_YEAR}-${mm}-` };
    const waterGoalMl = Number(req.user.waterGoalMl) || 2000;

    const [
      hydrationAgg,
      workoutLogs,
      foodLogs,
      sleepLogs,
      habits,
      habitEntries,
      trackers,
      pixelEntries,
    ] = await Promise.all([
      HydrationLog.aggregate([
        { $match: { userId, date: { $regex: `^${JOURNAL_YEAR}-${mm}-` } } },
        { $group: { _id: '$date', totalMl: { $sum: '$amountMl' } } },
      ]),
      WorkoutLog.find({ userId, date: datePrefix }).lean(),
      FoodLog.find({ userId, date: datePrefix }).lean(),
      SleepLog.find({ userId, date: datePrefix }).lean(),
      CustomHabit.find({ userId, isArchived: false }).lean(),
      HabitEntry.find({ userId, date: datePrefix, value: { $gt: 0 } }).lean(),
      Tracker.find({ userId }).lean(),
      PixelEntry.find({ userId, year: JOURNAL_YEAR, month }).lean(),
    ]);

    const trackerByKey = new Map(trackers.map((t) => [t.key, t]));
    const moodTracker = trackerByKey.get('mood');
    const studyTracker = trackerByKey.get('study');
    const nospendTracker = trackerByKey.get('nospend');

    // Exclude period tracker entries from wrapped exports/counts by default
    const periodTracker = trackerByKey.get('period');
    const nonPeriodEntries = pixelEntries.filter(
      (e) => !periodTracker || String(e.trackerId) !== String(periodTracker._id)
    );

    // Mood frequency
    let mostFrequentMood = null;
    if (moodTracker) {
      const moodEntries = nonPeriodEntries.filter(
        (e) => String(e.trackerId) === String(moodTracker._id)
      );
      if (moodEntries.length > 0) {
        const counts = {};
        for (const me of moodEntries) {
          counts[me.colorLabel] = counts[me.colorLabel] || {
            label: me.colorLabel,
            hex: me.colorHex,
            count: 0,
          };
          counts[me.colorLabel].count += 1;
        }
        mostFrequentMood = Object.values(counts).sort((a, b) => b.count - a.count)[0];
      }
    }

    // Study hours
    let studyHours = null;
    let studyLoggedDays = 0;
    if (studyTracker) {
      const studyEntries = nonPeriodEntries.filter(
        (e) => String(e.trackerId) === String(studyTracker._id)
      );
      studyLoggedDays = studyEntries.length;
      if (studyLoggedDays > 0) {
        studyHours = Number(
          studyEntries
            .reduce((sum, e) => sum + (STUDY_HOURS_BY_KEY[e.colorKeyId] ?? 0), 0)
            .toFixed(1)
        );
      }
    }

    // No-spend days
    let noSpendDays = null;
    let noSpendLoggedDays = 0;
    if (nospendTracker) {
      const nsEntries = nonPeriodEntries.filter(
        (e) => String(e.trackerId) === String(nospendTracker._id)
      );
      noSpendLoggedDays = nsEntries.length;
      if (noSpendLoggedDays > 0) {
        noSpendDays = nsEntries.filter((e) =>
          ['zero', 'essentials', 'saved'].includes(e.colorKeyId)
        ).length;
      }
    }

    // Hydration
    const hydrationLoggedDays = hydrationAgg.length;
    const daysMeetingHydrationGoal =
      hydrationLoggedDays > 0
        ? hydrationAgg.filter((d) => d.totalMl >= waterGoalMl).length
        : null;

    // Workouts
    const workoutLoggedDays = new Set(workoutLogs.map((w) => w.date)).size;
    const activeWorkouts = workoutLogs.filter((w) => w.workoutType !== 'Rest Day');
    const restDays = workoutLogs.filter((w) => w.workoutType === 'Rest Day').length;
    const workoutSessions = workoutLoggedDays > 0 ? activeWorkouts.length : null;
    const totalWorkoutMinutes =
      workoutLoggedDays > 0
        ? activeWorkouts.reduce((sum, w) => sum + (w.durationMinutes || 0), 0)
        : null;

    // Food
    const foodByDate = new Map();
    for (const fl of foodLogs) {
      if (!foodByDate.has(fl.date)) foodByDate.set(fl.date, new Set());
      for (const c of fl.categories || []) {
        foodByDate.get(fl.date).add(c);
      }
    }
    const foodLoggedDays = foodByDate.size;
    let fastFoodDays = null;
    let homemadeMealDays = null;
    let fruitVegDays = null;
    if (foodLoggedDays > 0) {
      fastFoodDays = 0;
      homemadeMealDays = 0;
      fruitVegDays = 0;
      for (const cats of foodByDate.values()) {
        if (cats.has('Fast food')) fastFoodDays += 1;
        if (cats.has('Homemade meals')) homemadeMealDays += 1;
        if (cats.has('Fruits') || cats.has('Vegetables')) fruitVegDays += 1;
      }
    }

    // Sleep
    const sleepLoggedDays = sleepLogs.length;
    const averageSleepMinutes =
      sleepLoggedDays > 0
        ? Math.round(sleepLogs.reduce((sum, s) => sum + s.durationMinutes, 0) / sleepLoggedDays)
        : null;

    // Journal entries completed (unique dates in non-period trackers)
    const journalEntriesCompleted = new Set(nonPeriodEntries.map((e) => e.dateKey)).size;

    // Custom habit progress
    const habitEntriesByHabit = new Map();
    for (const he of habitEntries) {
      const k = String(he.habitId);
      if (!habitEntriesByHabit.has(k)) habitEntriesByHabit.set(k, []);
      habitEntriesByHabit.get(k).push(he);
    }

    const customHabitProgress = habits.map((h) => {
      const list = habitEntriesByHabit.get(String(h._id)) || [];
      return {
        habitId: h._id,
        name: h.name,
        icon: h.icon,
        color: h.color,
        loggedDays: list.length,
        isPrivate: h.isPrivate,
      };
    });

    // Privacy-safe allowlisted wrapped summary (never includes notes, period data, symptoms, or medication)
    return res.json({
      year: JOURNAL_YEAR,
      month,
      monthName: MONTH_NAMES[month - 1],
      displayName: req.user.displayName,
      metrics: {
        mostFrequentMood,
        daysMeetingHydrationGoal,
        hydrationLoggedDays,
        workoutSessions,
        totalWorkoutMinutes,
        restDays,
        workoutLoggedDays,
        fastFoodDays,
        homemadeMealDays,
        fruitVegDays,
        foodLoggedDays,
        averageSleepMinutes,
        sleepLoggedDays,
        studyHours,
        studyLoggedDays,
        noSpendDays,
        noSpendLoggedDays,
        journalEntriesCompleted,
        customHabitProgress,
      },
    });
  } catch (err) {
    console.error('Wrapped error:', err);
    return res.status(500).json({ error: 'Could not generate Monthly Wrapped.' });
  }
});

// GET /api/life/achievements
router.get('/achievements', async (req, res) => {
  try {
    const result = await evaluateUserAchievements(req.user);
    return res.json(result);
  } catch (err) {
    console.error('Achievements error:', err);
    return res.status(500).json({ error: 'Could not load achievements.' });
  }
});

// GET /api/life/journal-entries (Daily Journal & Memories list for non-period trackers or explicit)
router.get('/journal-entries', async (req, res) => {
  try {
    const trackers = await Tracker.find({ userId: req.user._id }).lean();
    const trackerMap = new Map(trackers.map((t) => [String(t._id), t]));
    const entries = await PixelEntry.find({
      userId: req.user._id,
      year: JOURNAL_YEAR,
    })
      .sort({ dateKey: -1 })
      .limit(200)
      .lean();

    const enriched = entries.map((e) => {
      const t = trackerMap.get(String(e.trackerId));
      return {
        ...e,
        trackerName: t?.name || 'Journal',
        trackerKey: t?.key || 'journal',
        isPeriodTracker: Boolean(t?.isPeriodTracker),
      };
    });

    return res.json({ entries: enriched });
  } catch (err) {
    console.error('Journal entries error:', err);
    return res.status(500).json({ error: 'Could not load journal entries.' });
  }
});

module.exports = router;

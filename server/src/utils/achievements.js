const Achievement = require('../models/Achievement');
const HydrationLog = require('../models/HydrationLog');
const WorkoutLog = require('../models/WorkoutLog');
const FoodLog = require('../models/FoodLog');
const SleepLog = require('../models/SleepLog');
const CustomHabit = require('../models/CustomHabit');
const HabitEntry = require('../models/HabitEntry');
const PixelEntry = require('../models/PixelEntry');
const Tracker = require('../models/Tracker');
const BingoCard = require('../models/BingoCard');
const { ACHIEVEMENT_DEFINITIONS } = require('../config/achievements');
const { JOURNAL_YEAR } = require('./calendar2027');

/**
 * Evaluates all achievements against the user's real MongoDB records,
 * persists any newly unlocked achievements, and returns full progress + newlyUnlocked.
 */
async function evaluateUserAchievements(user) {
  const userId = user._id;
  const waterGoal = Number(user.waterGoalMl) || 2000;

  const [
    hydrationAgg,
    workoutLogs,
    foodDates,
    sleepCount,
    habits,
    habitEntries,
    pixelEntries,
    nospendTracker,
    bingoCard,
    existingUnlocked,
  ] = await Promise.all([
    HydrationLog.aggregate([
      { $match: { userId } },
      { $group: { _id: '$date', totalMl: { $sum: '$amountMl' } } },
    ]),
    WorkoutLog.find({ userId }).select('workoutType date').lean(),
    FoodLog.distinct('date', { userId }),
    SleepLog.countDocuments({ userId }),
    CustomHabit.find({ userId }).select('_id name').lean(),
    HabitEntry.find({ userId, value: { $gt: 0 } }).select('habitId date').lean(),
    PixelEntry.find({ userId, year: JOURNAL_YEAR }).select('dateKey trackerId colorKeyId stickers').lean(),
    Tracker.findOne({ userId, key: 'nospend' }).select('_id').lean(),
    BingoCard.findOne({ userId, year: JOURNAL_YEAR }).select('cells').lean(),
    Achievement.find({ userId }).lean(),
  ]);

  // 1. Hydration Star: days meeting waterGoal
  const hydrationGoalDays = hydrationAgg.filter((d) => d.totalMl >= waterGoal).length;

  // 2. Movement Explorer: workout sessions (non-Rest Day)
  const workoutSessions = workoutLogs.filter((w) => w.workoutType !== 'Rest Day').length;

  // 3. Bookworm: unique dates with reading in selfCareCompleted, reading custom habit, or 'book' sticker
  const readingDates = new Set();
  const sleepWithReading = await SleepLog.find({
    userId,
    selfCareCompleted: 'reading',
  })
    .select('date')
    .lean();
  for (const s of sleepWithReading) readingDates.add(s.date);

  const readingHabitIds = new Set(
    habits.filter((h) => /read|book/i.test(h.name)).map((h) => String(h._id))
  );
  for (const he of habitEntries) {
    if (readingHabitIds.has(String(he.habitId))) {
      readingDates.add(he.date);
    }
  }
  for (const pe of pixelEntries) {
    if (Array.isArray(pe.stickers) && pe.stickers.includes('book')) {
      readingDates.add(pe.dateKey);
    }
  }

  // 4. Journal Lover: unique dates with a PixelEntry
  const uniqueJournalDays = new Set(pixelEntries.map((e) => e.dateKey)).size;

  // 5. Savings Star: No-Spend / Saved days or completed savings Bingo cell
  let savingsProgress = 0;
  if (nospendTracker) {
    savingsProgress = pixelEntries.filter(
      (e) =>
        String(e.trackerId) === String(nospendTracker._id) &&
        ['zero', 'essentials', 'saved'].includes(e.colorKeyId)
    ).length;
  }
  const hasSavingsBingo =
    bingoCard &&
    Array.isArray(bingoCard.cells) &&
    bingoCard.cells.some((c) => c.completed && /sav|no-spend/i.test(c.text));
  if (hasSavingsBingo && savingsProgress < 10) {
    savingsProgress = 10;
  }

  // 6. Sleep Guardian
  const sleepDays = sleepCount;

  // 7. Mindful Eater
  const foodDays = foodDates.length;

  // 8. Habit Builder
  const habitCheckins = habitEntries.length;

  const progressMap = {
    'hydration-star': hydrationGoalDays,
    'movement-explorer': workoutSessions,
    bookworm: readingDates.size,
    'journal-lover': uniqueJournalDays,
    'savings-star': savingsProgress,
    'sleep-guardian': sleepDays,
    'balanced-plate': foodDays,
    'habit-builder': habitCheckins,
  };

  const unlockedMap = new Map(existingUnlocked.map((a) => [a.achievementId, a.unlockedAt]));
  const newlyUnlocked = [];

  for (const def of ACHIEVEMENT_DEFINITIONS) {
    const current = progressMap[def.id] || 0;
    if (current >= def.target && !unlockedMap.has(def.id)) {
      try {
        const created = await Achievement.create({
          userId,
          achievementId: def.id,
          unlockedAt: new Date(),
        });
        unlockedMap.set(def.id, created.unlockedAt);
        newlyUnlocked.push({
          ...def,
          unlockedAt: created.unlockedAt,
        });
      } catch (err) {
        if (err.code !== 11000) throw err;
      }
    }
  }

  const achievements = ACHIEVEMENT_DEFINITIONS.map((def) => {
    const current = progressMap[def.id] || 0;
    const unlockedAt = unlockedMap.get(def.id) || null;
    return {
      ...def,
      progress: Math.min(current, def.target),
      rawCount: current,
      percent: Math.min(100, Math.round((current / def.target) * 100)),
      unlocked: Boolean(unlockedAt),
      unlockedAt,
      assetUrl: `/stickers/${def.stickerId}.svg`,
    };
  });

  return { achievements, newlyUnlocked };
}

module.exports = { evaluateUserAchievements };

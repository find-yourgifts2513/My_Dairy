const express = require('express');
const Tracker = require('../models/Tracker');
const { requireAuth } = require('../middleware/auth');
const {
  ALLOWED_GENDERS,
  ALLOWED_THEMES,
  ALLOWED_TEXTURES,
  ALLOWED_STICKER_STYLES,
  ALLOWED_LIFE_TRACKERS,
  ALLOWED_DASHBOARD_CARDS,
  DEFAULT_TRACKER_TEMPLATES,
} = require('../config/defaults');

const router = express.Router();
router.use(requireAuth);

async function syncTrackersForUser(userId, selectedKeys, enablePeriod) {
  const coreKeys = ['mood', 'study', 'sleep', 'nospend'];
  const validSelected = new Set(
    (Array.isArray(selectedKeys) ? selectedKeys : []).filter((k) => coreKeys.includes(k))
  );

  // Always keep at least one tracker enabled so the journal is usable
  if (validSelected.size === 0 && !enablePeriod) {
    validSelected.add('mood');
  }

  for (const key of coreKeys) {
    const template = DEFAULT_TRACKER_TEMPLATES[key];
    const shouldEnable = validSelected.has(key);
    const existing = await Tracker.findOne({ userId, key });
    if (existing) {
      existing.isEnabled = shouldEnable;
      await existing.save();
    } else if (shouldEnable) {
      await Tracker.create({
        userId,
        ...template,
        isEnabled: true,
        isPrivate: false,
      });
    }
  }

  // Period tracker: STRICT privacy default (isPrivate: true)
  const existingPeriod = await Tracker.findOne({ userId, key: 'period' });
  if (existingPeriod) {
    existingPeriod.isEnabled = Boolean(enablePeriod);
    // Keep existing privacy choice when re-running wizard?
    // Safety rule: if newly enabling during onboarding, ensure it starts private unless already unlocked manually.
    await existingPeriod.save();
  } else if (enablePeriod) {
    await Tracker.create({
      userId,
      ...DEFAULT_TRACKER_TEMPLATES.period,
      isEnabled: true,
      isPrivate: true,
      isPeriodTracker: true,
    });
  }

  return Tracker.find({ userId }).sort({ order: 1, createdAt: 1 });
}

// PUT /api/onboarding/complete
router.put('/complete', async (req, res) => {
  try {
    const {
      gender,
      theme,
      paperTexture,
      stickerStyle,
      selectedTrackers,
      enablePeriodTracker,
      enabledLifeTrackers,
    } = req.body;

    if (!ALLOWED_GENDERS.includes(gender)) {
      return res.status(400).json({ error: 'Please select a valid gender option.' });
    }
    if (!ALLOWED_THEMES.includes(theme)) {
      return res.status(400).json({ error: 'Please select a valid aesthetic vibe.' });
    }
    if (!ALLOWED_TEXTURES.includes(paperTexture)) {
      return res.status(400).json({ error: 'Please select a valid paper texture.' });
    }
    if (!ALLOWED_STICKER_STYLES.includes(stickerStyle)) {
      return res.status(400).json({ error: 'Please select a valid sticker style.' });
    }

    // Conditional Rule: Onboarding only enables Period tracker if Female was selected in Q1
    // (Manual override remains available anytime in Settings.)
    const shouldEnablePeriod = gender === 'female' && Boolean(enablePeriodTracker);

    req.user.gender = gender;
    req.user.theme = theme;
    req.user.paperTexture = paperTexture;
    req.user.stickerStyle = stickerStyle;
    if (Array.isArray(enabledLifeTrackers)) {
      req.user.enabledLifeTrackers = enabledLifeTrackers.filter((k) =>
        ALLOWED_LIFE_TRACKERS.includes(k)
      );
    }
    req.user.hasCompletedOnboarding = true;
    await req.user.save();

    const trackers = await syncTrackersForUser(req.user._id, selectedTrackers, shouldEnablePeriod);

    // Initialize shareSettings.sharedTrackerIds to public enabled trackers on first completion
    if (!req.user.shareSettings || req.user.shareSettings.sharedTrackerIds.length === 0) {
      req.user.shareSettings = {
        ...req.user.shareSettings?.toObject?.(),
        isEnabled: req.user.shareSettings?.isEnabled || false,
        showNotes: false,
        allowPrivatePeriodInShare: false,
        snapshotTitle: `${req.user.displayName}'s 2027 in Pixels`,
        sharedTrackerIds: trackers
          .filter((t) => t.isEnabled && !t.isPrivate && !t.isPeriodTracker)
          .map((t) => t._id),
      };
      await req.user.save();
    }

    return res.json({
      user: req.user.toSafeObject(),
      trackers,
    });
  } catch (err) {
    console.error('Onboarding complete error:', err);
    return res.status(500).json({ error: 'Could not save your onboarding preferences.' });
  }
});

// PUT /api/onboarding/preferences
router.put('/preferences', async (req, res) => {
  try {
    const {
      gender,
      theme,
      paperTexture,
      stickerStyle,
      displayName,
      waterGoalMl,
      enabledLifeTrackers,
      lifeTrackerPrivacy,
      dashboardLayout,
      selfCareChecklist,
      fitnessGoal,
      notificationPreferences,
    } = req.body;

    if (gender !== undefined) {
      if (!ALLOWED_GENDERS.includes(gender)) {
        return res.status(400).json({ error: 'Invalid gender option.' });
      }
      req.user.gender = gender;
    }
    if (theme !== undefined) {
      if (!ALLOWED_THEMES.includes(theme)) {
        return res.status(400).json({ error: 'Invalid theme.' });
      }
      req.user.theme = theme;
    }
    if (paperTexture !== undefined) {
      if (!ALLOWED_TEXTURES.includes(paperTexture)) {
        return res.status(400).json({ error: 'Invalid paper texture.' });
      }
      req.user.paperTexture = paperTexture;
    }
    if (stickerStyle !== undefined) {
      if (!ALLOWED_STICKER_STYLES.includes(stickerStyle)) {
        return res.status(400).json({ error: 'Invalid sticker style.' });
      }
      req.user.stickerStyle = stickerStyle;
    }
    if (displayName !== undefined) {
      const cleaned = String(displayName).trim();
      if (!cleaned || cleaned.length > 40) {
        return res.status(400).json({ error: 'Display name must be 1–40 characters.' });
      }
      req.user.displayName = cleaned;
    }
    if (waterGoalMl !== undefined) {
      const goal = Number(waterGoalMl);
      if (!Number.isFinite(goal) || goal < 250 || goal > 10000) {
        return res.status(400).json({ error: 'Daily water goal must be between 250 ml and 10,000 ml.' });
      }
      req.user.waterGoalMl = Math.round(goal);
    }
    if (enabledLifeTrackers !== undefined) {
      if (!Array.isArray(enabledLifeTrackers)) {
        return res.status(400).json({ error: 'enabledLifeTrackers must be an array.' });
      }
      req.user.enabledLifeTrackers = [...new Set(enabledLifeTrackers.filter((k) => ALLOWED_LIFE_TRACKERS.includes(k)))];
    }
    if (lifeTrackerPrivacy !== undefined && typeof lifeTrackerPrivacy === 'object' && lifeTrackerPrivacy !== null) {
      const prev = req.user.lifeTrackerPrivacy || { water: true, workout: true, nutrition: true, sleep: true };
      req.user.lifeTrackerPrivacy = {
        water: lifeTrackerPrivacy.water !== undefined ? Boolean(lifeTrackerPrivacy.water) : prev.water,
        workout: lifeTrackerPrivacy.workout !== undefined ? Boolean(lifeTrackerPrivacy.workout) : prev.workout,
        nutrition: lifeTrackerPrivacy.nutrition !== undefined ? Boolean(lifeTrackerPrivacy.nutrition) : prev.nutrition,
        sleep: lifeTrackerPrivacy.sleep !== undefined ? Boolean(lifeTrackerPrivacy.sleep) : prev.sleep,
      };
    }
    if (dashboardLayout !== undefined && typeof dashboardLayout === 'object' && dashboardLayout !== null) {
      if (Array.isArray(dashboardLayout.visibleCards)) {
        req.user.dashboardLayout = {
          visibleCards: [...new Set(dashboardLayout.visibleCards.filter((c) => ALLOWED_DASHBOARD_CARDS.includes(c)))],
        };
      }
    }
    if (selfCareChecklist !== undefined) {
      if (!Array.isArray(selfCareChecklist)) {
        return res.status(400).json({ error: 'selfCareChecklist must be an array.' });
      }
      const cleanedList = selfCareChecklist
        .slice(0, 20)
        .filter((item) => item && typeof item.label === 'string' && item.label.trim())
        .map((item, idx) => ({
          id: String(item.id || `custom-${idx + 1}`).trim().slice(0, 40),
          label: item.label.trim().slice(0, 50),
          icon: String(item.icon || 'sparkles').trim().slice(0, 32),
        }));
      req.user.selfCareChecklist = cleanedList;
    }
    if (fitnessGoal !== undefined && typeof fitnessGoal === 'object' && fitnessGoal !== null) {
      const prevGoal = req.user.fitnessGoal || { weeklySessions: 3, weeklyMinutes: 150 };
      const ws = fitnessGoal.weeklySessions !== undefined ? Number(fitnessGoal.weeklySessions) : prevGoal.weeklySessions;
      const wm = fitnessGoal.weeklyMinutes !== undefined ? Number(fitnessGoal.weeklyMinutes) : prevGoal.weeklyMinutes;
      if (!Number.isFinite(ws) || ws < 1 || ws > 14 || !Number.isFinite(wm) || wm < 10 || wm > 2000) {
        return res.status(400).json({ error: 'Invalid weekly fitness goal.' });
      }
      req.user.fitnessGoal = { weeklySessions: Math.round(ws), weeklyMinutes: Math.round(wm) };
    }
    if (notificationPreferences !== undefined && typeof notificationPreferences === 'object' && notificationPreferences !== null) {
      const prevN = req.user.notificationPreferences || { achievementPopups: true, dailyReminders: false };
      req.user.notificationPreferences = {
        achievementPopups:
          notificationPreferences.achievementPopups !== undefined
            ? Boolean(notificationPreferences.achievementPopups)
            : prevN.achievementPopups,
        dailyReminders:
          notificationPreferences.dailyReminders !== undefined
            ? Boolean(notificationPreferences.dailyReminders)
            : prevN.dailyReminders,
      };
    }

    await req.user.save();
    return res.json({ user: req.user.toSafeObject() });
  } catch (err) {
    console.error('Update preferences error:', err);
    return res.status(500).json({ error: 'Could not update preferences.' });
  }
});

// POST /api/onboarding/reset (allows re-taking the quiz from Settings)
router.post('/reset', async (req, res) => {
  try {
    req.user.hasCompletedOnboarding = false;
    await req.user.save();
    return res.json({ user: req.user.toSafeObject() });
  } catch (err) {
    console.error('Reset onboarding error:', err);
    return res.status(500).json({ error: 'Could not reset onboarding quiz.' });
  }
});

module.exports = router;

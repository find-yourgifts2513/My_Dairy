const express = require('express');
const Tracker = require('../models/Tracker');
const { requireAuth } = require('../middleware/auth');
const {
  ALLOWED_GENDERS,
  ALLOWED_THEMES,
  ALLOWED_TEXTURES,
  ALLOWED_STICKER_STYLES,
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
    const { gender, theme, paperTexture, stickerStyle, displayName } = req.body;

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

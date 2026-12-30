const express = require('express');
const Tracker = require('../models/Tracker');
const { requireAuth } = require('../middleware/auth');
const { DEFAULT_TRACKER_TEMPLATES } = require('../config/defaults');

const router = express.Router();
router.use(requireAuth);

// GET /api/trackers
router.get('/', async (req, res) => {
  try {
    const trackers = await Tracker.find({ userId: req.user._id }).sort({ order: 1, createdAt: 1 });
    return res.json({ trackers });
  } catch (err) {
    console.error('List trackers error:', err);
    return res.status(500).json({ error: 'Could not fetch trackers.' });
  }
});

// POST /api/trackers/toggle-core (enable/disable a built-in core tracker from Settings)
router.post('/toggle-core', async (req, res) => {
  try {
    const { key, enabled } = req.body;
    const coreKeys = ['mood', 'study', 'sleep', 'nospend'];
    if (!coreKeys.includes(key)) {
      return res.status(400).json({ error: 'Invalid core tracker key.' });
    }

    let tracker = await Tracker.findOne({ userId: req.user._id, key });
    if (!tracker) {
      if (!enabled) {
        return res.json({ tracker: null, trackers: await Tracker.find({ userId: req.user._id }).sort({ order: 1 }) });
      }
      tracker = await Tracker.create({
        userId: req.user._id,
        ...DEFAULT_TRACKER_TEMPLATES[key],
        isEnabled: true,
        isPrivate: false,
      });
    } else {
      tracker.isEnabled = Boolean(enabled);
      await tracker.save();
    }

    const trackers = await Tracker.find({ userId: req.user._id }).sort({ order: 1, createdAt: 1 });
    return res.json({ tracker, trackers });
  } catch (err) {
    console.error('Toggle core tracker error:', err);
    return res.status(500).json({ error: 'Could not update tracker.' });
  }
});

// POST /api/trackers/toggle-period (manual Settings toggle for Period & Cycle Tracker)
router.post('/toggle-period', async (req, res) => {
  try {
    const enabled = Boolean(req.body.enabled);
    let tracker = await Tracker.findOne({ userId: req.user._id, key: 'period' });

    if (!tracker && enabled) {
      // Strictly private by default!
      tracker = await Tracker.create({
        userId: req.user._id,
        ...DEFAULT_TRACKER_TEMPLATES.period,
        isEnabled: true,
        isPrivate: true,
        isPeriodTracker: true,
      });
    } else if (tracker) {
      tracker.isEnabled = enabled;
      // Re-lock privacy when turning tracker off for extra safety
      if (!enabled) {
        tracker.isPrivate = true;
        if (req.user.shareSettings) {
          req.user.shareSettings.allowPrivatePeriodInShare = false;
          req.user.shareSettings.sharedTrackerIds = (req.user.shareSettings.sharedTrackerIds || []).filter(
            (id) => String(id) !== String(tracker._id)
          );
          await req.user.save();
        }
      }
      await tracker.save();
    }

    const trackers = await Tracker.find({ userId: req.user._id }).sort({ order: 1, createdAt: 1 });
    return res.json({ tracker, trackers, user: req.user.toSafeObject() });
  } catch (err) {
    console.error('Toggle period tracker error:', err);
    return res.status(500).json({ error: 'Could not update Period & Cycle Tracker.' });
  }
});

// PUT /api/trackers/:id/privacy (strict confirmation required to unlock Period tracker)
router.put('/:id/privacy', async (req, res) => {
  try {
    const { isPrivate, confirmUnlock } = req.body;
    const tracker = await Tracker.findOne({ _id: req.params.id, userId: req.user._id });
    if (!tracker) {
      return res.status(404).json({ error: 'Tracker not found.' });
    }

    const nextPrivate = Boolean(isPrivate);
    if (tracker.isPeriodTracker && nextPrivate === false && confirmUnlock !== true) {
      return res.status(400).json({
        error: 'Explicit confirmation is required to unlock privacy on the Period & Cycle Tracker.',
      });
    }

    tracker.isPrivate = nextPrivate;
    await tracker.save();

    // If locked back to private, immediately strip from share settings too!
    if (nextPrivate && req.user.shareSettings) {
      req.user.shareSettings.sharedTrackerIds = (req.user.shareSettings.sharedTrackerIds || []).filter(
        (id) => String(id) !== String(tracker._id)
      );
      if (tracker.isPeriodTracker) {
        req.user.shareSettings.allowPrivatePeriodInShare = false;
      }
      await req.user.save();
    }

    return res.json({ tracker, user: req.user.toSafeObject() });
  } catch (err) {
    console.error('Update tracker privacy error:', err);
    return res.status(500).json({ error: 'Could not update tracker privacy.' });
  }
});

// PUT /api/trackers/:id (update name, description, or color key labels/colors)
router.put('/:id', async (req, res) => {
  try {
    const tracker = await Tracker.findOne({ _id: req.params.id, userId: req.user._id });
    if (!tracker) {
      return res.status(404).json({ error: 'Tracker not found.' });
    }

    if (typeof req.body.name === 'string' && req.body.name.trim()) {
      tracker.name = req.body.name.trim().slice(0, 50);
    }
    if (typeof req.body.description === 'string') {
      tracker.description = req.body.description.trim().slice(0, 140);
    }
    if (Array.isArray(req.body.colorKey) && req.body.colorKey.length > 0) {
      const validHex = /^#[0-9A-Fa-f]{6}$/;
      const cleaned = req.body.colorKey
        .slice(0, 10)
        .filter((c) => c && typeof c.id === 'string' && typeof c.label === 'string' && validHex.test(c.hex))
        .map((c, idx) => ({
          id: c.id.trim(),
          label: c.label.trim().slice(0, 40),
          hex: c.hex.toUpperCase(),
          order: idx,
        }));
      if (cleaned.length > 0) {
        tracker.colorKey = cleaned;
      }
    }

    await tracker.save();
    return res.json({ tracker });
  } catch (err) {
    console.error('Update tracker error:', err);
    return res.status(500).json({ error: 'Could not update tracker.' });
  }
});

module.exports = router;

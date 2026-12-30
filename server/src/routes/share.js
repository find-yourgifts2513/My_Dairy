const express = require('express');
const User = require('../models/User');
const Tracker = require('../models/Tracker');
const PixelEntry = require('../models/PixelEntry');
const { requireAuth } = require('../middleware/auth');
const { generateShareToken } = require('../utils/inviteCode');
const { isTrackerVisibleOnShare, sanitizePublicEntry } = require('../utils/privacy');
const { JOURNAL_YEAR } = require('../utils/calendar2027');

const router = express.Router();

// GET /api/share/public/:token (NO AUTH REQUIRED — strictly honors privacy flags)
router.get('/public/:token', async (req, res) => {
  try {
    const token = String(req.params.token || '').trim();
    if (!token) {
      return res.status(400).json({ error: 'Invalid share token.' });
    }

    const owner = await User.findOne({ shareToken: token }).select(
      'username displayName theme paperTexture stickerStyle shareSettings'
    );
    if (!owner || !owner.shareSettings || !owner.shareSettings.isEnabled) {
      return res.status(404).json({
        error: 'This snapshot link is not active or has been turned off by its owner.',
      });
    }

    const allTrackers = await Tracker.find({ userId: owner._id }).sort({ order: 1, createdAt: 1 });
    const visibleTrackers = allTrackers.filter((t) =>
      isTrackerVisibleOnShare(t, owner.shareSettings)
    );

    const showNotes = Boolean(owner.shareSettings.showNotes);

    const grids = await Promise.all(
      visibleTrackers.map(async (tracker) => {
        const entries = await PixelEntry.find({
          userId: owner._id,
          trackerId: tracker._id,
          year: JOURNAL_YEAR,
        }).sort({ month: 1, day: 1 });

        return {
          tracker: {
            _id: tracker._id,
            key: tracker.key,
            name: tracker.name,
            description: tracker.description,
            icon: tracker.icon,
            colorKey: tracker.colorKey,
            isPrivate: tracker.isPrivate,
            isPeriodTracker: tracker.isPeriodTracker,
          },
          entries: entries.map((e) => sanitizePublicEntry(e, showNotes)),
        };
      })
    );

    return res.json({
      owner: {
        username: owner.username,
        displayName: owner.displayName,
        theme: owner.theme,
        paperTexture: owner.paperTexture,
        stickerStyle: owner.stickerStyle,
      },
      snapshotTitle: owner.shareSettings.snapshotTitle || `${owner.displayName}'s 2027 in Pixels`,
      showNotes,
      grids,
    });
  } catch (err) {
    console.error('Public share error:', err);
    return res.status(500).json({ error: 'Could not load shared snapshot.' });
  }
});

// Authenticated share management routes
router.use(requireAuth);

// GET /api/share/settings
router.get('/settings', async (req, res) => {
  try {
    const trackers = await Tracker.find({ userId: req.user._id, isEnabled: true }).sort({ order: 1 });
    return res.json({
      shareToken: req.user.shareToken,
      shareSettings: req.user.shareSettings,
      trackers,
    });
  } catch (err) {
    console.error('Get share settings error:', err);
    return res.status(500).json({ error: 'Could not fetch share settings.' });
  }
});

// PUT /api/share/settings
router.put('/settings', async (req, res) => {
  try {
    const {
      isEnabled,
      showNotes,
      sharedTrackerIds,
      allowPrivatePeriodInShare,
      snapshotTitle,
    } = req.body;

    const userTrackers = await Tracker.find({ userId: req.user._id });
    const trackerMap = new Map(userTrackers.map((t) => [String(t._id), t]));

    const requestedIds = Array.isArray(sharedTrackerIds) ? sharedTrackerIds.map(String) : [];
    const safeSharedIds = [];

    for (const id of requestedIds) {
      const tracker = trackerMap.get(id);
      if (!tracker || !tracker.isEnabled) continue;

      // Double-lock check for Period tracker:
      // Can ONLY be included if tracker.isPrivate === false AND allowPrivatePeriodInShare === true
      if (tracker.isPeriodTracker) {
        if (tracker.isPrivate === false && allowPrivatePeriodInShare === true) {
          safeSharedIds.push(tracker._id);
        }
      } else if (!tracker.isPrivate) {
        safeSharedIds.push(tracker._id);
      }
    }

    req.user.shareSettings = {
      isEnabled: Boolean(isEnabled),
      showNotes: Boolean(showNotes), // defaults false in UI
      allowPrivatePeriodInShare: Boolean(allowPrivatePeriodInShare),
      sharedTrackerIds: safeSharedIds,
      snapshotTitle:
        String(snapshotTitle || `${req.user.displayName}'s 2027 in Pixels`)
          .trim()
          .slice(0, 80) || 'My 2027 Year in Pixels',
    };

    await req.user.save();

    return res.json({
      shareToken: req.user.shareToken,
      shareSettings: req.user.shareSettings,
      user: req.user.toSafeObject(),
    });
  } catch (err) {
    console.error('Update share settings error:', err);
    return res.status(500).json({ error: 'Could not update share settings.' });
  }
});

// POST /api/share/regenerate
router.post('/regenerate', async (req, res) => {
  try {
    req.user.shareToken = generateShareToken();
    await req.user.save();
    return res.json({
      shareToken: req.user.shareToken,
      user: req.user.toSafeObject(),
    });
  } catch (err) {
    console.error('Regenerate share token error:', err);
    return res.status(500).json({ error: 'Could not regenerate share link.' });
  }
});

module.exports = router;

const express = require('express');
const User = require('../models/User');
const Tracker = require('../models/Tracker');
const PixelEntry = require('../models/PixelEntry');
const { requireAuth } = require('../middleware/auth');
const { isTrackerVisibleToFriends, sanitizePublicEntry } = require('../utils/privacy');
const { JOURNAL_YEAR } = require('../utils/calendar2027');

const router = express.Router();
router.use(requireAuth);

// GET /api/friends
router.get('/', async (req, res) => {
  try {
    const populated = await User.findById(req.user._id).populate(
      'friends',
      'username displayName theme paperTexture stickerStyle inviteCode'
    );

    const friendsWithCounts = await Promise.all(
      (populated.friends || []).map(async (f) => {
        const publicTrackers = await Tracker.find({
          userId: f._id,
          isEnabled: true,
          isPrivate: false,
        }).select('name key icon');
        return {
          id: f._id,
          username: f.username,
          displayName: f.displayName,
          theme: f.theme,
          paperTexture: f.paperTexture,
          stickerStyle: f.stickerStyle,
          publicTrackers: publicTrackers.map((t) => ({ id: t._id, name: t.name, key: t.key, icon: t.icon })),
        };
      })
    );

    return res.json({
      inviteCode: req.user.inviteCode,
      friends: friendsWithCounts,
    });
  } catch (err) {
    console.error('List friends error:', err);
    return res.status(500).json({ error: 'Could not load friends.' });
  }
});

// POST /api/friends/add (add by username or invite code)
router.post('/add', async (req, res) => {
  try {
    const rawQuery = String(req.body.query || req.body.username || req.body.inviteCode || '').trim();
    if (!rawQuery) {
      return res.status(400).json({ error: 'Enter a friend username or invite code.' });
    }

    const friend = await User.findOne({
      $or: [
        { username: rawQuery.toLowerCase() },
        { inviteCode: rawQuery.toUpperCase() },
      ],
    });

    if (!friend) {
      return res.status(404).json({ error: 'No journal user found with that username or invite code.' });
    }

    if (String(friend._id) === String(req.user._id)) {
      return res.status(400).json({ error: 'You cannot add yourself as a friend.' });
    }

    // Mutual connection so both friends can view each other's public grids
    await User.findByIdAndUpdate(req.user._id, { $addToSet: { friends: friend._id } });
    await User.findByIdAndUpdate(friend._id, { $addToSet: { friends: req.user._id } });

    return res.status(201).json({
      friend: {
        id: friend._id,
        username: friend.username,
        displayName: friend.displayName,
        theme: friend.theme,
      },
      message: `Added ${friend.displayName} (@${friend.username}) to your Friend Circle!`,
    });
  } catch (err) {
    console.error('Add friend error:', err);
    return res.status(500).json({ error: 'Could not add friend.' });
  }
});

// DELETE /api/friends/:friendId
router.delete('/:friendId', async (req, res) => {
  try {
    const { friendId } = req.params;
    await User.findByIdAndUpdate(req.user._id, { $pull: { friends: friendId } });
    await User.findByIdAndUpdate(friendId, { $pull: { friends: req.user._id } });
    return res.json({ removedId: friendId });
  } catch (err) {
    console.error('Remove friend error:', err);
    return res.status(500).json({ error: 'Could not remove friend.' });
  }
});

// GET /api/friends/:friendId/grids (STRICT PRIVACY: only public trackers, notes hidden)
router.get('/:friendId/grids', async (req, res) => {
  try {
    const { friendId } = req.params;
    const isConnected = (req.user.friends || []).some((id) => String(id) === String(friendId));
    if (!isConnected) {
      return res.status(403).json({ error: 'You can only view grids from users in your Friend Circle.' });
    }

    const friend = await User.findById(friendId).select(
      'username displayName theme paperTexture stickerStyle'
    );
    if (!friend) {
      return res.status(404).json({ error: 'Friend not found.' });
    }

    const allTrackers = await Tracker.find({ userId: friend._id }).sort({ order: 1, createdAt: 1 });
    const visibleTrackers = allTrackers.filter(isTrackerVisibleToFriends);

    const grids = await Promise.all(
      visibleTrackers.map(async (tracker) => {
        const entries = await PixelEntry.find({
          userId: friend._id,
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
            isPrivate: false,
            isPeriodTracker: tracker.isPeriodTracker,
          },
          // Private daily notes & symptoms are ALWAYS hidden in Friend views
          entries: entries.map((e) => sanitizePublicEntry(e, false)),
        };
      })
    );

    return res.json({
      friend: {
        id: friend._id,
        username: friend.username,
        displayName: friend.displayName,
        theme: friend.theme,
        paperTexture: friend.paperTexture,
        stickerStyle: friend.stickerStyle,
      },
      notesHidden: true,
      grids,
    });
  } catch (err) {
    console.error('Friend grids error:', err);
    return res.status(500).json({ error: 'Could not load friend pixel grids.' });
  }
});

module.exports = router;

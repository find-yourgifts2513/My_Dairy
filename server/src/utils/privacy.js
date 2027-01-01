/**
 * Strict Privacy Rule helpers.
 * Period/Cycle trackers are ALWAYS private by default and must never appear
 * in friend views or public share snapshots unless explicitly unlocked AND selected.
 */

function isTrackerVisibleToFriends(tracker) {
  if (!tracker || !tracker.isEnabled) return false;
  if (tracker.isPrivate) return false;
  return true;
}

function isTrackerVisibleOnShare(tracker, shareSettings) {
  if (!tracker || !tracker.isEnabled) return false;
  if (!shareSettings || !shareSettings.isEnabled) return false;

  const allowedIds = Array.isArray(shareSettings.sharedTrackerIds)
    ? shareSettings.sharedTrackerIds.map((id) => String(id))
    : [];

  if (!allowedIds.includes(String(tracker._id))) {
    return false;
  }

  // Double-lock for Period & Cycle tracker:
  // Must NOT be private (explicitly unlocked on tracker) AND user must have explicitly opted in
  if (tracker.isPeriodTracker) {
    return tracker.isPrivate === false && shareSettings.allowPrivatePeriodInShare === true;
  }

  // Other private trackers cannot appear in share links either
  if (tracker.isPrivate) {
    return false;
  }

  return true;
}

function sanitizePublicEntry(entry, showNotes = false) {
  const sanitized = {
    _id: entry._id,
    trackerId: entry.trackerId,
    year: entry.year,
    month: entry.month,
    day: entry.day,
    dateKey: entry.dateKey,
    colorKeyId: entry.colorKeyId,
    colorHex: entry.colorHex,
    colorLabel: entry.colorLabel,
    stickers: Array.isArray(entry.stickers) ? entry.stickers : [],
  };

  // STRICT PRIVACY: Private diary textContent, placedStickers layout,
  // template customization, and colors are NEVER exposed on public shares or friend views.
  if (showNotes) {
    sanitized.note = entry.note || '';
    sanitized.symptoms = Array.isArray(entry.symptoms) ? entry.symptoms : [];
  } else {
    sanitized.note = '';
    sanitized.symptoms = [];
  }

  return sanitized;
}

module.exports = {
  isTrackerVisibleToFriends,
  isTrackerVisibleOnShare,
  sanitizePublicEntry,
};

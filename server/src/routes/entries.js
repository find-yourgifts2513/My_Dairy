const express = require('express');
const Tracker = require('../models/Tracker');
const PixelEntry = require('../models/PixelEntry');
const Achievement = require('../models/Achievement');
const { requireAuth } = require('../middleware/auth');
const {
  JOURNAL_YEAR,
  MONTH_DAYS_2027,
  MONTH_NAMES,
  isValid2027Date,
  makeDateKey,
  dayOfYear2027,
  computeCycleStats,
} = require('../utils/calendar2027');
const { PERIOD_SYMPTOMS } = require('../config/defaults');
const {
  STICKER_CATEGORIES,
  STICKER_DEFINITIONS,
  ALLOWED_TEMPLATES,
  ALLOWED_FONTS,
  getCanonicalAssetUrl,
  sanitizePlacedStickers,
  sanitizeRichText,
  sanitizeOptionalHex,
} = require('../config/stickerCatalog');

const router = express.Router();
router.use(requireAuth);

// GET /api/entries/catalog (safe server-validated sticker & template metadata)
router.get('/catalog', async (req, res) => {
  try {
    const unlockedRows = await Achievement.find({ userId: req.user._id }).select('achievementId').lean();
    const unlockedSet = new Set(unlockedRows.map((a) => a.achievementId));

    return res.json({
      categories: STICKER_CATEGORIES,
      stickers: STICKER_DEFINITIONS.map((s) => ({
        ...s,
        assetUrl: getCanonicalAssetUrl(s.id),
        unlocked: s.achievementId ? unlockedSet.has(s.achievementId) : true,
      })),
      templates: ALLOWED_TEMPLATES,
      fonts: ALLOWED_FONTS,
    });
  } catch (err) {
    console.error('Get catalog error:', err);
    return res.status(500).json({ error: 'Could not load sticker catalog.' });
  }
});

// GET /api/entries?trackerId=...&year=2027
router.get('/', async (req, res) => {
  try {
    const { trackerId } = req.query;
    if (!trackerId) {
      return res.status(400).json({ error: 'trackerId query parameter is required.' });
    }

    const tracker = await Tracker.findOne({ _id: trackerId, userId: req.user._id });
    if (!tracker) {
      return res.status(404).json({ error: 'Tracker not found.' });
    }

    const entries = await PixelEntry.find({
      userId: req.user._id,
      trackerId: tracker._id,
      year: JOURNAL_YEAR,
    }).sort({ month: 1, day: 1 });

    return res.json({ entries });
  } catch (err) {
    console.error('Get entries error:', err);
    return res.status(500).json({ error: 'Could not fetch pixel entries.' });
  }
});

// PUT /api/entries (create or update a day's pixel entry + private scrapbook customization)
router.put('/', async (req, res) => {
  try {
    const {
      trackerId,
      month,
      day,
      colorKeyId,
      colorHex,
      colorLabel,
      note = '',
      symptoms = [],
      stickers = [],
      templateId,
      backgroundColor,
      fontFamily,
      textColor,
      textContent,
      placedStickers,
    } = req.body;

    if (!trackerId) {
      return res.status(400).json({ error: 'trackerId is required.' });
    }

    const m = Number(month);
    const d = Number(day);
    if (!isValid2027Date(m, d)) {
      return res.status(400).json({
        error: `Invalid 2027 calendar date (${m}/${d}). Dates like Feb 29–31, Apr 31, Jun 31, Sep 31, and Nov 31 do not exist in 2027.`,
      });
    }

    const tracker = await Tracker.findOne({ _id: trackerId, userId: req.user._id });
    if (!tracker) {
      return res.status(404).json({ error: 'Tracker not found.' });
    }

    // Match color against tracker's color key if available
    const matchedColor = tracker.colorKey.find((c) => c.id === colorKeyId);
    const finalHex = matchedColor ? matchedColor.hex : colorHex;
    const finalLabel = matchedColor ? matchedColor.label : (colorLabel || colorKeyId);

    if (!finalHex || !/^#[0-9A-Fa-f]{6}$/.test(finalHex)) {
      return res.status(400).json({ error: 'Please select a valid pixel color.' });
    }

    const dateKey = makeDateKey(JOURNAL_YEAR, m, d);
    const cleanedSymptoms = tracker.isPeriodTracker
      ? [...new Set((Array.isArray(symptoms) ? symptoms : []).filter((s) => PERIOD_SYMPTOMS.includes(s)))]
      : [];
    const cleanedStickers = [...new Set((Array.isArray(stickers) ? stickers : []).map(String))].slice(0, 12);

    const setFields = {
      userId: req.user._id,
      trackerId: tracker._id,
      year: JOURNAL_YEAR,
      month: m,
      day: d,
      dateKey,
      colorKeyId: String(colorKeyId || matchedColor?.id || 'custom').trim(),
      colorHex: finalHex.toUpperCase(),
      colorLabel: String(finalLabel).trim().slice(0, 40),
      note: String(note || '').trim().slice(0, 220),
      symptoms: cleanedSymptoms,
      stickers: cleanedStickers,
    };

    // Only overwrite journal customization fields when supplied (preserves existing layouts on quick edits!)
    if (templateId !== undefined) {
      const cleanedTemplate = String(templateId || '').trim();
      setFields.templateId = ALLOWED_TEMPLATES.includes(cleanedTemplate) ? cleanedTemplate : '';
    }
    if (backgroundColor !== undefined) {
      setFields.backgroundColor = sanitizeOptionalHex(backgroundColor);
    }
    if (fontFamily !== undefined) {
      const cleanedFont = String(fontFamily || '').trim();
      setFields.fontFamily = ALLOWED_FONTS.includes(cleanedFont) ? cleanedFont : 'sans';
    }
    if (textColor !== undefined) {
      setFields.textColor = sanitizeOptionalHex(textColor);
    }
    if (textContent !== undefined) {
      setFields.textContent = sanitizeRichText(textContent);
    }
    if (placedStickers !== undefined) {
      setFields.placedStickers = sanitizePlacedStickers(placedStickers);
    }

    const entry = await PixelEntry.findOneAndUpdate(
      { userId: req.user._id, trackerId: tracker._id, dateKey },
      { $set: setFields },
      { new: true, upsert: true, runValidators: true }
    );

    return res.json({ entry });
  } catch (err) {
    console.error('Upsert entry error:', err);
    return res.status(500).json({ error: 'Could not save pixel entry.' });
  }
});

// PATCH /api/entries/:id/layout (fast authenticated auto-save for sticker drag/resize/template changes)
router.patch('/:id/layout', async (req, res) => {
  try {
    const entry = await PixelEntry.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!entry) {
      return res.status(404).json({ error: 'Journal entry not found.' });
    }

    const { placedStickers, templateId, backgroundColor, fontFamily, textColor } = req.body;

    if (placedStickers !== undefined) {
      entry.placedStickers = sanitizePlacedStickers(placedStickers);
    }
    if (templateId !== undefined) {
      const cleanedTemplate = String(templateId || '').trim();
      entry.templateId = ALLOWED_TEMPLATES.includes(cleanedTemplate) ? cleanedTemplate : '';
    }
    if (backgroundColor !== undefined) {
      entry.backgroundColor = sanitizeOptionalHex(backgroundColor);
    }
    if (fontFamily !== undefined) {
      const cleanedFont = String(fontFamily || '').trim();
      entry.fontFamily = ALLOWED_FONTS.includes(cleanedFont) ? cleanedFont : 'sans';
    }
    if (textColor !== undefined) {
      entry.textColor = sanitizeOptionalHex(textColor);
    }

    await entry.save();
    return res.json({ entry });
  } catch (err) {
    console.error('Patch layout error:', err);
    return res.status(500).json({ error: 'Could not save sticker layout.' });
  }
});

// DELETE /api/entries/:id
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await PixelEntry.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ error: 'Entry not found.' });
    }
    return res.json({ deletedId: deleted._id });
  } catch (err) {
    console.error('Delete entry error:', err);
    return res.status(500).json({ error: 'Could not delete pixel entry.' });
  }
});

// GET /api/entries/analytics?trackerId=...
router.get('/analytics', async (req, res) => {
  try {
    const { trackerId } = req.query;
    if (!trackerId) {
      return res.status(400).json({ error: 'trackerId query parameter is required.' });
    }

    const tracker = await Tracker.findOne({ _id: trackerId, userId: req.user._id });
    if (!tracker) {
      return res.status(404).json({ error: 'Tracker not found.' });
    }

    const entries = await PixelEntry.find({
      userId: req.user._id,
      trackerId: tracker._id,
      year: JOURNAL_YEAR,
    }).sort({ month: 1, day: 1 });

    // Streaks (across logged day-of-year indices in 2027)
    const doys = entries.map((e) => dayOfYear2027(e.month, e.day)).sort((a, b) => a - b);
    let longestStreak = 0;
    let running = 0;
    let prev = null;
    for (const doy of doys) {
      if (prev === null || doy === prev + 1) {
        running += 1;
      } else {
        running = 1;
      }
      if (running > longestStreak) longestStreak = running;
      prev = doy;
    }

    let currentStreak = 0;
    if (doys.length > 0) {
      currentStreak = 1;
      for (let i = doys.length - 1; i > 0; i -= 1) {
        if (doys[i] - doys[i - 1] === 1) {
          currentStreak += 1;
        } else {
          break;
        }
      }
    }

    const colorCountsMap = {};
    for (const opt of tracker.colorKey) {
      colorCountsMap[opt.id] = {
        id: opt.id,
        label: opt.label,
        hex: opt.hex,
        count: 0,
      };
    }
    for (const e of entries) {
      if (!colorCountsMap[e.colorKeyId]) {
        colorCountsMap[e.colorKeyId] = {
          id: e.colorKeyId,
          label: e.colorLabel,
          hex: e.colorHex,
          count: 0,
        };
      }
      colorCountsMap[e.colorKeyId].count += 1;
    }

    const monthly = MONTH_NAMES.map((name, idx) => {
      const m = idx + 1;
      const logged = entries.filter((e) => e.month === m).length;
      const capacity = MONTH_DAYS_2027[idx];
      return {
        month: m,
        name,
        logged,
        capacity,
        percent: Math.round((logged / capacity) * 100),
      };
    });

    const cycleSummary = tracker.isPeriodTracker ? computeCycleStats(entries) : null;

    return res.json({
      trackerId: tracker._id,
      totalDaysIn2027: 365,
      totalLogged: entries.length,
      completionPercent: Number(((entries.length / 365) * 100).toFixed(1)),
      currentStreak,
      longestStreak,
      stickerCount: entries.reduce(
        (sum, e) => sum + (e.stickers?.length || 0) + (e.placedStickers?.length || 0),
        0
      ),
      noteCount: entries.filter(
        (e) =>
          (e.note && e.note.trim().length > 0) ||
          (e.textContent && e.textContent.replace(/<[^>]+>/g, '').trim().length > 0)
      ).length,
      colorBreakdown: Object.values(colorCountsMap),
      monthly,
      cycleSummary,
    });
  } catch (err) {
    console.error('Analytics error:', err);
    return res.status(500).json({ error: 'Could not compute analytics.' });
  }
});

module.exports = router;

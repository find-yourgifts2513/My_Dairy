const mongoose = require('mongoose');
const {
  ALLOWED_TEMPLATES,
  ALLOWED_FONTS,
} = require('../config/stickerCatalog');

const placedStickerSchema = new mongoose.Schema(
  {
    instanceId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 48,
    },
    stickerId: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 48,
    },
    assetUrl: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
      match: /^\/stickers\/[a-z0-9-]+\.svg$/, // Strictly local allowlisted asset paths only
    },
    x: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      default: 50,
    },
    y: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      default: 50,
    },
    width: {
      type: Number,
      required: true,
      min: 24,
      max: 260,
      default: 76,
    },
    height: {
      type: Number,
      required: true,
      min: 24,
      max: 260,
      default: 76,
    },
    rotation: {
      type: Number,
      default: 0,
      min: -180,
      max: 180,
    },
    zIndex: {
      type: Number,
      default: 1,
      min: 1,
      max: 999,
    },
  },
  { _id: false }
);

const pixelEntrySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    trackerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tracker',
      required: true,
      index: true,
    },
    year: {
      type: Number,
      required: true,
      default: 2027,
      min: 2027,
      max: 2027,
    },
    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    day: {
      type: Number,
      required: true,
      min: 1,
      max: 31,
    },
    dateKey: {
      type: String,
      required: true, // e.g., "2027-01-15"
    },
    colorKeyId: {
      type: String,
      required: true,
      trim: true,
    },
    colorHex: {
      type: String,
      required: true,
      match: /^#[0-9A-Fa-f]{6}$/,
    },
    colorLabel: {
      type: String,
      required: true,
      trim: true,
      maxlength: 40,
    },
    note: {
      type: String,
      default: '',
      maxlength: 220,
      trim: true,
    },
    symptoms: {
      type: [String],
      default: [],
    },
    // Legacy simple charm list (kept for grid icons & backwards compatibility)
    stickers: {
      type: [String],
      default: [],
    },
    // Private rich journal customization (NEVER exposed on public shares or friend views)
    templateId: {
      type: String,
      enum: [...ALLOWED_TEMPLATES, ''],
      default: '',
    },
    backgroundColor: {
      type: String,
      default: '',
      match: /^(|#[0-9A-Fa-f]{6})$/,
    },
    fontFamily: {
      type: String,
      enum: ALLOWED_FONTS,
      default: 'sans',
    },
    textColor: {
      type: String,
      default: '',
      match: /^(|#[0-9A-Fa-f]{6})$/,
    },
    textContent: {
      type: String,
      default: '',
      maxlength: 12000,
    },
    placedStickers: {
      type: [placedStickerSchema],
      default: [],
    },
  },
  { timestamps: true }
);

pixelEntrySchema.index({ userId: 1, trackerId: 1, dateKey: 1 }, { unique: true });

module.exports = mongoose.model('PixelEntry', pixelEntrySchema);

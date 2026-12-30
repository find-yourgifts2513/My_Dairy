const mongoose = require('mongoose');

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
    stickers: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

pixelEntrySchema.index({ userId: 1, trackerId: 1, dateKey: 1 }, { unique: true });

module.exports = mongoose.model('PixelEntry', pixelEntrySchema);

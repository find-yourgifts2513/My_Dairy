const mongoose = require('mongoose');

const colorOptionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true, maxlength: 40 },
    hex: {
      type: String,
      required: true,
      match: /^#[0-9A-Fa-f]{6}$/,
    },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const trackerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    key: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },
    description: {
      type: String,
      default: '',
      maxlength: 140,
    },
    icon: {
      type: String,
      default: 'sparkles',
    },
    isPrivate: {
      type: Boolean,
      default: false,
    },
    isPeriodTracker: {
      type: Boolean,
      default: false,
    },
    isEnabled: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    colorKey: {
      type: [colorOptionSchema],
      default: [],
    },
  },
  { timestamps: true }
);

trackerSchema.index({ userId: 1, key: 1 }, { unique: true });

// Strict privacy safety guard on initial creation of a period tracker
trackerSchema.pre('validate', function enforcePeriodPrivacyDefault(next) {
  if (this.isNew && (this.isPeriodTracker || this.key === 'period')) {
    this.isPrivate = true;
    this.isPeriodTracker = true;
  }
  next();
});

module.exports = mongoose.model('Tracker', trackerSchema);

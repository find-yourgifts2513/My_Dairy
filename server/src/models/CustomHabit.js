const mongoose = require('mongoose');

const HABIT_TRACKING_TYPES = ['yesno', 'count', 'duration', 'quantity'];

const customHabitSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 50,
    },
    icon: {
      type: String,
      default: 'sparkles',
      trim: true,
      maxlength: 32,
    },
    color: {
      type: String,
      default: '#6B8E6E',
      match: /^#[0-9A-Fa-f]{6}$/,
    },
    trackingType: {
      type: String,
      enum: HABIT_TRACKING_TYPES,
      default: 'yesno',
    },
    target: {
      type: Number,
      default: 1,
      min: 0,
      max: 100000,
    },
    unit: {
      type: String,
      default: '',
      trim: true,
      maxlength: 24,
    },
    isPrivate: {
      type: Boolean,
      default: true, // Private by default
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    startDate: {
      type: String,
      default: '2027-01-01',
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
  },
  { timestamps: true }
);

customHabitSchema.index({ userId: 1, isArchived: 1, createdAt: 1 });

module.exports = mongoose.model('CustomHabit', customHabitSchema);
module.exports.HABIT_TRACKING_TYPES = HABIT_TRACKING_TYPES;

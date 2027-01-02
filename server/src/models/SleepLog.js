const mongoose = require('mongoose');

const sleepLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    bedtime: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
    },
    wakeTime: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: 0,
      max: 1440,
    },
    quality: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    selfCareCompleted: {
      type: [String],
      default: [],
    },
    notes: {
      type: String,
      default: '',
      trim: true,
      maxlength: 300,
    },
  },
  { timestamps: true }
);

sleepLogSchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('SleepLog', sleepLogSchema);

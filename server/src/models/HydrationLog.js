const mongoose = require('mongoose');

const hydrationLogSchema = new mongoose.Schema(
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
    amountMl: {
      type: Number,
      required: true,
      min: 1,
      max: 10000,
    },
    note: {
      type: String,
      default: '',
      trim: true,
      maxlength: 140,
    },
  },
  { timestamps: true }
);

hydrationLogSchema.index({ userId: 1, date: 1 });

module.exports = mongoose.model('HydrationLog', hydrationLogSchema);

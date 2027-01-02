const mongoose = require('mongoose');

const WORKOUT_TYPES = [
  'Walking',
  'Running',
  'Gym',
  'Yoga',
  'Dancing',
  'Cycling',
  'Stretching',
  'Sports',
  'Rest Day',
  'Custom Workout',
];

const WORKOUT_INTENSITIES = ['light', 'moderate', 'vigorous', 'rest', ''];

const workoutLogSchema = new mongoose.Schema(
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
    workoutType: {
      type: String,
      required: true,
      enum: WORKOUT_TYPES,
    },
    customTitle: {
      type: String,
      default: '',
      trim: true,
      maxlength: 60,
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: 0,
      max: 1440,
    },
    steps: {
      type: Number,
      default: null,
      min: 0,
      max: 250000,
    },
    intensity: {
      type: String,
      enum: WORKOUT_INTENSITIES,
      default: '',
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

workoutLogSchema.index({ userId: 1, date: 1 });

module.exports = mongoose.model('WorkoutLog', workoutLogSchema);
module.exports.WORKOUT_TYPES = WORKOUT_TYPES;
module.exports.WORKOUT_INTENSITIES = WORKOUT_INTENSITIES;

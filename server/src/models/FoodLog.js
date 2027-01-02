const mongoose = require('mongoose');

const FOOD_CATEGORIES = [
  'Balanced meals',
  'Homemade meals',
  'Restaurant meals',
  'Fast food',
  'Fruits',
  'Vegetables',
  'Sweets',
  'Sugary drinks',
];

const foodLogSchema = new mongoose.Schema(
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
    categories: {
      type: [
        {
          type: String,
          enum: FOOD_CATEGORIES,
        },
      ],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 1,
        message: 'Select at least one food category.',
      },
      required: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: 160,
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

foodLogSchema.index({ userId: 1, date: 1 });

module.exports = mongoose.model('FoodLog', foodLogSchema);
module.exports.FOOD_CATEGORIES = FOOD_CATEGORIES;

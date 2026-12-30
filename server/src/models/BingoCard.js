const mongoose = require('mongoose');

const bingoCellSchema = new mongoose.Schema(
  {
    index: { type: Number, required: true, min: 0, max: 24 },
    text: { type: String, default: '', maxlength: 80, trim: true },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
  },
  { _id: false }
);

const bingoCardSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    year: {
      type: Number,
      default: 2027,
      min: 2027,
      max: 2027,
    },
    title: {
      type: String,
      default: 'My 2027 Bingo Card',
      maxlength: 60,
      trim: true,
    },
    cells: {
      type: [bingoCellSchema],
      default: [],
      validate: {
        validator: (arr) => arr.length === 25,
        message: 'Bingo card must contain exactly 25 cells (5×5).',
      },
    },
  },
  { timestamps: true }
);

bingoCardSchema.index({ userId: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('BingoCard', bingoCardSchema);

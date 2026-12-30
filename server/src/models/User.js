const mongoose = require('mongoose');
const {
  ALLOWED_THEMES,
  ALLOWED_TEXTURES,
  ALLOWED_STICKER_STYLES,
  ALLOWED_GENDERS,
} = require('../config/defaults');
const { generateInviteCode, generateShareToken } = require('../utils/inviteCode');

const shareSettingsSchema = new mongoose.Schema(
  {
    isEnabled: { type: Boolean, default: false },
    showNotes: { type: Boolean, default: false }, // Private daily text notes hidden by default
    allowPrivatePeriodInShare: { type: Boolean, default: false }, // Explicit double opt-in required
    sharedTrackerIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Tracker' }],
    snapshotTitle: { type: String, default: 'My 2027 Year in Pixels', maxlength: 80 },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 24,
      match: /^[a-z0-9_.-]+$/,
    },
    displayName: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 40,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    inviteCode: {
      type: String,
      unique: true,
      default: generateInviteCode,
    },
    shareToken: {
      type: String,
      unique: true,
      default: generateShareToken,
    },
    hasCompletedOnboarding: {
      type: Boolean,
      default: false,
    },
    gender: {
      type: String,
      enum: [...ALLOWED_GENDERS, null],
      default: null,
    },
    theme: {
      type: String,
      enum: ALLOWED_THEMES,
      default: 'cozy-cottagecore',
    },
    paperTexture: {
      type: String,
      enum: ALLOWED_TEXTURES,
      default: 'dotted-grid',
    },
    stickerStyle: {
      type: String,
      enum: ALLOWED_STICKER_STYLES,
      default: 'vinyl',
    },
    friends: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    shareSettings: {
      type: shareSettingsSchema,
      default: () => ({}),
    },
  },
  { timestamps: true }
);

userSchema.methods.toSafeObject = function toSafeObject() {
  return {
    id: this._id,
    username: this.username,
    displayName: this.displayName,
    email: this.email,
    inviteCode: this.inviteCode,
    shareToken: this.shareToken,
    hasCompletedOnboarding: this.hasCompletedOnboarding,
    gender: this.gender,
    theme: this.theme,
    paperTexture: this.paperTexture,
    stickerStyle: this.stickerStyle,
    friendCount: Array.isArray(this.friends) ? this.friends.length : 0,
    shareSettings: this.shareSettings,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('User', userSchema);

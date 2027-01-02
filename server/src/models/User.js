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
    waterGoalMl: {
      type: Number,
      default: 2000,
      min: 250,
      max: 10000,
    },
    enabledLifeTrackers: {
      type: [String],
      default: () => ['water', 'workout', 'nutrition', 'sleep', 'selfcare', 'habits'],
    },
    lifeTrackerPrivacy: {
      water: { type: Boolean, default: true },
      workout: { type: Boolean, default: true },
      nutrition: { type: Boolean, default: true },
      sleep: { type: Boolean, default: true },
    },
    dashboardLayout: {
      visibleCards: {
        type: [String],
        default: () => ['mood', 'water', 'workout', 'food', 'sleep', 'study', 'habits', 'journal'],
      },
    },
    selfCareChecklist: {
      type: [
        {
          id: { type: String, required: true, trim: true, maxlength: 40 },
          label: { type: String, required: true, trim: true, maxlength: 50 },
          icon: { type: String, default: 'sparkles', trim: true, maxlength: 32 },
        },
      ],
      default: () => [
        { id: 'meditation', label: 'Meditation', icon: 'brain' },
        { id: 'skincare', label: 'Skincare', icon: 'sparkles' },
        { id: 'reading', label: 'Reading', icon: 'book-open' },
        { id: 'outdoor', label: 'Outdoor time', icon: 'sun' },
        { id: 'screen-free', label: 'Screen-free time', icon: 'moon' },
        { id: 'relaxation', label: 'Relaxation', icon: 'coffee' },
      ],
    },
    fitnessGoal: {
      weeklySessions: { type: Number, default: 3, min: 1, max: 14 },
      weeklyMinutes: { type: Number, default: 150, min: 10, max: 2000 },
    },
    notificationPreferences: {
      achievementPopups: { type: Boolean, default: true },
      dailyReminders: { type: Boolean, default: false },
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
    waterGoalMl: this.waterGoalMl ?? 2000,
    enabledLifeTrackers: Array.isArray(this.enabledLifeTrackers)
      ? this.enabledLifeTrackers
      : ['water', 'workout', 'nutrition', 'sleep', 'selfcare', 'habits'],
    lifeTrackerPrivacy: this.lifeTrackerPrivacy || {
      water: true,
      workout: true,
      nutrition: true,
      sleep: true,
    },
    dashboardLayout: this.dashboardLayout || {
      visibleCards: ['mood', 'water', 'workout', 'food', 'sleep', 'study', 'habits', 'journal'],
    },
    selfCareChecklist: Array.isArray(this.selfCareChecklist) ? this.selfCareChecklist : [],
    fitnessGoal: this.fitnessGoal || { weeklySessions: 3, weeklyMinutes: 150 },
    notificationPreferences: this.notificationPreferences || {
      achievementPopups: true,
      dailyReminders: false,
    },
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('User', userSchema);

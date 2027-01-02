const ALLOWED_THEMES = [
  'cozy-cottagecore',
  'minimalist-sage',
  'cyberpunk-neon',
  'pastel-kawaii',
  'dark-academia',
  'retro-y2k',
];

const ALLOWED_TEXTURES = [
  'dotted-grid',
  'lined-notebook',
  'blank-kraft',
  'clean-glass',
];

const ALLOWED_STICKER_STYLES = [
  'vinyl',
  'stamp',
  'pixel',
];

const ALLOWED_GENDERS = [
  'female',
  'male',
  'non-binary',
  'prefer-not-to-say',
];

const PERIOD_SYMPTOMS = [
  'Cramps',
  'Headache',
  'Bloating',
  'Cravings',
  'Fatigue',
  'Mood Swings',
];

const DEFAULT_TRACKER_TEMPLATES = {
  mood: {
    key: 'mood',
    name: 'Mood & Emotions',
    description: 'Track your daily emotional weather across 2027.',
    icon: 'heart',
    isPrivate: false,
    isPeriodTracker: false,
    order: 0,
    colorKey: [
      { id: 'joyful', label: 'Joyful / Radiant', hex: '#F6C85F', order: 0 },
      { id: 'calm', label: 'Calm / Content', hex: '#86BFA4', order: 1 },
      { id: 'okay', label: 'Neutral / Okay', hex: '#B9C4CE', order: 2 },
      { id: 'tired', label: 'Tired / Drained', hex: '#9D8EC4', order: 3 },
      { id: 'anxious', label: 'Anxious / Stressed', hex: '#EE9668', order: 4 },
      { id: 'sad', label: 'Sad / Heavy', hex: '#6E8EB8', order: 5 },
    ],
  },
  study: {
    key: 'study',
    name: 'Study / Productivity',
    description: 'Log deep focus sessions, momentum, and rest days.',
    icon: 'book-open',
    isPrivate: false,
    isPeriodTracker: false,
    order: 1,
    colorKey: [
      { id: 'peak', label: 'Deep Focus (4h+)', hex: '#3D8C6E', order: 0 },
      { id: 'solid', label: 'Solid Progress (2–4h)', hex: '#7AC19A', order: 1 },
      { id: 'light', label: 'Light Study (<2h)', hex: '#E9D985', order: 2 },
      { id: 'distracted', label: 'Distracted / Low', hex: '#F0A27A', order: 3 },
      { id: 'rest', label: 'Planned Rest Day', hex: '#B8C5E6', order: 4 },
      { id: 'zero', label: 'Skipped / Off Track', hex: '#D97B85', order: 5 },
    ],
  },
  sleep: {
    key: 'sleep',
    name: 'Sleep & Habits',
    description: 'Keep tabs on restorative rest and healthy routines.',
    icon: 'moon',
    isPrivate: false,
    isPeriodTracker: false,
    order: 2,
    colorKey: [
      { id: 'great', label: 'Rested (8h+)', hex: '#6A8EDB', order: 0 },
      { id: 'good', label: 'Good (7–8h)', hex: '#9BB5EC', order: 1 },
      { id: 'fair', label: 'Okay (6–7h)', hex: '#C6B7E2', order: 2 },
      { id: 'short', label: 'Short (5–6h)', hex: '#F2B880', order: 3 },
      { id: 'poor', label: 'Restless (<5h)', hex: '#E27D89', order: 4 },
      { id: 'nap', label: 'Recovery / Nap Day', hex: '#8CC9B8', order: 5 },
    ],
  },
  nospend: {
    key: 'nospend',
    name: 'No-Spend',
    description: 'Mindful spending pixels to build saving streaks.',
    icon: 'wallet',
    isPrivate: false,
    isPeriodTracker: false,
    order: 3,
    colorKey: [
      { id: 'zero', label: 'True No-Spend ($0)', hex: '#52A87E', order: 0 },
      { id: 'essentials', label: 'Essentials Only', hex: '#94CEB0', order: 1 },
      { id: 'planned', label: 'Planned Treat', hex: '#F2CC6B', order: 2 },
      { id: 'social', label: 'Dining / Social Out', hex: '#F0A06A', order: 3 },
      { id: 'impulse', label: 'Impulse Spend', hex: '#DF747E', order: 4 },
      { id: 'saved', label: 'Added to Savings!', hex: '#7DA8DE', order: 5 },
    ],
  },
  period: {
    key: 'period',
    name: 'Period & Cycle Tracker',
    description: 'Private cycle log, flow intensity, symptoms, and phase insights.',
    icon: 'droplets',
    isPrivate: true, // STRICT PRIVACY DEFAULT
    isPeriodTracker: true,
    order: 4,
    colorKey: [
      { id: 'heavy', label: 'Heavy Flow', hex: '#B93855', order: 0 },
      { id: 'medium', label: 'Medium Flow', hex: '#DC617B', order: 1 },
      { id: 'light', label: 'Light / Spotting', hex: '#F2A3B3', order: 2 },
      { id: 'pms', label: 'PMS / Cramps', hex: '#A47BC4', order: 3 },
      { id: 'ovulation', label: 'Ovulation / High Energy', hex: '#54B09B', order: 4 },
      { id: 'symptom-free', label: 'Symptom-Free', hex: '#DCE3C8', order: 5 },
    ],
  },
};

const DEFAULT_BINGO_CELLS = [
  'Read 12 books',
  '30-day journaling streak',
  'Cook a new recipe monthly',
  'Finish a personal project',
  'Go on a solo coffee date',
  'Take a weekend trip',
  'Try a new hobby',
  'Declutter one room',
  'No-spend week challenge',
  'Watch a sunrise',
  'Learn 50 new words',
  'Write a letter to future me',
  'FREE SPACE ★ 2027',
  'Unplug for 24 hours',
  '10,000 steps in a day ×7',
  'Meet a friend in person',
  'Save towards a big goal',
  'Bake something from scratch',
  'Drink 2L water for 14 days',
  'Build a cozy playlist',
  'Volunteer or help someone',
  'Sleep before 11pm ×10',
  'Visit a museum or park',
  'Print a favorite photo',
  'Celebrate a tiny win',
];

const ALLOWED_LIFE_TRACKERS = [
  'water',
  'workout',
  'nutrition',
  'sleep',
  'selfcare',
  'habits',
];

const ALLOWED_DASHBOARD_CARDS = [
  'mood',
  'water',
  'workout',
  'food',
  'sleep',
  'study',
  'habits',
  'journal',
];

module.exports = {
  ALLOWED_THEMES,
  ALLOWED_TEXTURES,
  ALLOWED_STICKER_STYLES,
  ALLOWED_GENDERS,
  ALLOWED_LIFE_TRACKERS,
  ALLOWED_DASHBOARD_CARDS,
  PERIOD_SYMPTOMS,
  DEFAULT_TRACKER_TEMPLATES,
  DEFAULT_BINGO_CELLS,
};

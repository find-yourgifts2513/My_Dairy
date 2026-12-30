export const PERIOD_SYMPTOMS = [
  'Cramps',
  'Headache',
  'Bloating',
  'Cravings',
  'Fatigue',
  'Mood Swings',
];

export const CORE_TRACKER_OPTIONS = [
  {
    key: 'mood',
    name: 'Mood & Emotions',
    description: 'Track your daily emotional weather across 2027.',
    icon: 'heart',
    swatches: ['#F6C85F', '#86BFA4', '#9D8EC4', '#EE9668'],
  },
  {
    key: 'study',
    name: 'Study / Productivity',
    description: 'Log deep focus sessions, momentum, and rest days.',
    icon: 'book-open',
    swatches: ['#3D8C6E', '#7AC19A', '#E9D985', '#B8C5E6'],
  },
  {
    key: 'sleep',
    name: 'Sleep & Habits',
    description: 'Keep tabs on restorative rest and healthy routines.',
    icon: 'moon',
    swatches: ['#6A8EDB', '#9BB5EC', '#C6B7E2', '#F2B880'],
  },
  {
    key: 'nospend',
    name: 'No-Spend',
    description: 'Mindful spending pixels to build saving streaks.',
    icon: 'wallet',
    swatches: ['#52A87E', '#94CEB0', '#F2CC6B', '#DF747E'],
  },
];

export const PERIOD_TRACKER_OPTION = {
  key: 'period',
  name: 'Period & Cycle Tracker',
  description: 'Private cycle phases, symptoms & cycle length summary (locked private by default).',
  icon: 'droplets',
  swatches: ['#B93855', '#DC617B', '#A47BC4', '#54B09B'],
  defaultKey: [
    { id: 'heavy', label: 'Heavy Flow', hex: '#B93855' },
    { id: 'medium', label: 'Medium Flow', hex: '#DC617B' },
    { id: 'light', label: 'Light / Spotting', hex: '#F2A3B3' },
    { id: 'pms', label: 'PMS / Cramps', hex: '#A47BC4' },
    { id: 'ovulation', label: 'Ovulation / High Energy', hex: '#54B09B' },
    { id: 'symptom-free', label: 'Symptom-Free', hex: '#DCE3C8' },
  ],
};

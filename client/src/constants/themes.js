export const THEMES = [
  {
    id: 'cozy-cottagecore',
    name: 'Cozy Cottagecore',
    tagline: 'Warm cream paper, sage botanicals & terracotta',
    swatches: ['#FAF4E8', '#6B8E6E', '#C97F5D', '#3D3124'],
    dark: false,
    canvas: {
      bg: '#FAF4E8',
      surface: '#FFFDF7',
      text: '#3D3124',
      muted: '#7A6A55',
      border: '#DFD1B8',
      accent: '#6B8E6E',
      disabled: '#EAE1CF',
      empty: '#FFFDF9',
    },
  },
  {
    id: 'minimalist-sage',
    name: 'Minimalist Sage',
    tagline: 'Crisp airy calm with soft eucalyptus tones',
    swatches: ['#F3F6F4', '#4E7562', '#7B9A89', '#223029'],
    dark: false,
    canvas: {
      bg: '#F3F6F4',
      surface: '#FFFFFF',
      text: '#223029',
      muted: '#607369',
      border: '#CFD9D2',
      accent: '#4E7562',
      disabled: '#E4EBE6',
      empty: '#F9FBF9',
    },
  },
  {
    id: 'cyberpunk-neon',
    name: 'Cyberpunk Neon',
    tagline: 'Midnight grid lit by electric cyan & magenta',
    swatches: ['#090C18', '#00E5FF', '#FF2E97', '#1B223D'],
    dark: true,
    canvas: {
      bg: '#090C18',
      surface: '#12172B',
      text: '#EEF6FF',
      muted: '#8EA3C9',
      border: '#2A3763',
      accent: '#00E5FF',
      disabled: '#0D1122',
      empty: '#161D36',
    },
  },
  {
    id: 'pastel-kawaii',
    name: 'Pastel Kawaii',
    tagline: 'Strawberry milk blush, lavender & sweet curves',
    swatches: ['#FFF3F8', '#F06299', '#9C7FF5', '#4C3345'],
    dark: false,
    canvas: {
      bg: '#FFF3F8',
      surface: '#FFFFFF',
      text: '#4C3345',
      muted: '#8F6B84',
      border: '#F5CDE0',
      accent: '#F06299',
      disabled: '#F7E4ED',
      empty: '#FFFAFD',
    },
  },
  {
    id: 'dark-academia',
    name: 'Dark Academia',
    tagline: 'Candlelit espresso, antique gold & library charm',
    swatches: ['#181412', '#C9A15D', '#8C4146', '#EFE5D4'],
    dark: true,
    canvas: {
      bg: '#181412',
      surface: '#241E1A',
      text: '#EFE5D4',
      muted: '#B09E86',
      border: '#463A30',
      accent: '#C9A15D',
      disabled: '#1C1714',
      empty: '#2A231E',
    },
  },
  {
    id: 'retro-y2k',
    name: 'Retro Y2K',
    tagline: 'Sky chrome, cobalt blue & playful pop accents',
    swatches: ['#E7F0FF', '#3D5AFE', '#FF4DC4', '#1C2459'],
    dark: false,
    canvas: {
      bg: '#E7F0FF',
      surface: '#FFFFFF',
      text: '#1C2459',
      muted: '#525FA0',
      border: '#9EB5FF',
      accent: '#3D5AFE',
      disabled: '#D7E2FA',
      empty: '#F7FAFF',
    },
  },
];

export const PAPER_TEXTURES = [
  {
    id: 'dotted-grid',
    name: 'Dotted Grid',
    description: 'Classic bullet-journal dot matrix',
  },
  {
    id: 'lined-notebook',
    name: 'Lined Notebook',
    description: 'Ruled diary pages with margin line',
  },
  {
    id: 'blank-kraft',
    name: 'Blank Kraft Paper',
    description: 'Textured recycled stationery feel',
  },
  {
    id: 'clean-glass',
    name: 'Clean Digital Glass',
    description: 'Frosted modern cards over soft aura',
  },
];

export const STICKER_STYLES = [
  {
    id: 'vinyl',
    name: 'Cute Vinyl Stickers',
    description: 'White die-cut borders & soft drop shadows',
  },
  {
    id: 'stamp',
    name: 'Minimalist Ink Stamps',
    description: 'Pressed stationery ink outlines',
  },
  {
    id: 'pixel',
    name: 'Retro Pixel Badges',
    description: 'Chunky bordered arcade charms',
  },
];

export const GENDER_OPTIONS = [
  { id: 'female', label: 'Female' },
  { id: 'male', label: 'Male' },
  { id: 'non-binary', label: 'Non-binary / Other' },
  { id: 'prefer-not-to-say', label: 'Prefer not to say' },
];

export function getThemeMeta(themeId) {
  return THEMES.find((t) => t.id === themeId) || THEMES[0];
}

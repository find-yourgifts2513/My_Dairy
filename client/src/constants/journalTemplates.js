export const JOURNAL_TEMPLATES = [
  {
    id: 'pink-blossom',
    name: 'Pink Blossom',
    subtitle: 'Pastel pink, floral accents & bows',
    defaultBg: '#FFF0F5',
    defaultText: '#5B3447',
    defaultFont: 'rounded',
    accent: '#E977A1',
    border: '#F4C6D7',
    previewSwatches: ['#FFF0F5', '#F9C4D6', '#E977A1'],
    className: 'tpl-pink-blossom',
    dark: false,
    recommendedThemes: ['pastel-kawaii'],
  },
  {
    id: 'vintage-scrapbook',
    name: 'Vintage Scrapbook',
    subtitle: 'Warm beige paper, torn edges & washi tape',
    defaultBg: '#F4EBDD',
    defaultText: '#493B2C',
    defaultFont: 'serif',
    accent: '#B97F58',
    border: '#D6C4AA',
    previewSwatches: ['#F4EBDD', '#DEC9AB', '#B97F58'],
    className: 'tpl-vintage-scrapbook',
    dark: false,
    recommendedThemes: ['cozy-cottagecore'],
  },
  {
    id: 'midnight-dreams',
    name: 'Midnight Dreams',
    subtitle: 'Dark navy, moons, stars & soft glow',
    defaultBg: '#101830',
    defaultText: '#E9EEFF',
    defaultFont: 'sans',
    accent: '#8CB4FF',
    border: '#2B3A67',
    previewSwatches: ['#101830', '#243568', '#FDE38A'],
    className: 'tpl-midnight-dreams',
    dark: true,
    recommendedThemes: ['cyberpunk-neon'],
  },
  {
    id: 'strawberry-milk',
    name: 'Strawberry Milk',
    subtitle: 'Pink gingham, berries & sweet vibes',
    defaultBg: '#FFF4F6',
    defaultText: '#623142',
    defaultFont: 'rounded',
    accent: '#FF6B93',
    border: '#FFC4D4',
    previewSwatches: ['#FFF4F6', '#FFD5E1', '#FF6B93'],
    className: 'tpl-strawberry-milk',
    dark: false,
    recommendedThemes: ['pastel-kawaii', 'retro-y2k'],
  },
  {
    id: 'cozy-coffee',
    name: 'Cozy Coffee Journal',
    subtitle: 'Warm cream, espresso tones & cafe charm',
    defaultBg: '#F7EFE5',
    defaultText: '#443022',
    defaultFont: 'handwriting',
    accent: '#9C6B46',
    border: '#DEC9B2',
    previewSwatches: ['#F7EFE5', '#D6B89A', '#7A4F30'],
    className: 'tpl-cozy-coffee',
    dark: false,
    recommendedThemes: ['cozy-cottagecore'],
  },
  {
    id: 'lavender-dreams',
    name: 'Lavender Dreams',
    subtitle: 'Soft purple wash, butterflies & florals',
    defaultBg: '#F5F0FF',
    defaultText: '#42325F',
    defaultFont: 'rounded',
    accent: '#9A78DE',
    border: '#D7C7FA',
    previewSwatches: ['#F5F0FF', '#DDD0FA', '#9A78DE'],
    className: 'tpl-lavender-dreams',
    dark: false,
    recommendedThemes: ['retro-y2k', 'pastel-kawaii'],
  },
  {
    id: 'dark-academia',
    name: 'Dark Academia',
    subtitle: 'Espresso parchment, antique gold & ink',
    defaultBg: '#231C17',
    defaultText: '#F0E5D3',
    defaultFont: 'serif',
    accent: '#C9A15D',
    border: '#4A3C31',
    previewSwatches: ['#231C17', '#4A3C31', '#C9A15D'],
    className: 'tpl-dark-academia',
    dark: true,
    recommendedThemes: ['dark-academia'],
  },
  {
    id: 'minimalist-sage',
    name: 'Minimalist Sage',
    subtitle: 'Sage green, clean lines & botanicals',
    defaultBg: '#F1F6F2',
    defaultText: '#26382E',
    defaultFont: 'sans',
    accent: '#547D64',
    border: '#CBDACC',
    previewSwatches: ['#F1F6F2', '#CFE1D3', '#547D64'],
    className: 'tpl-minimalist-sage',
    dark: false,
    recommendedThemes: ['minimalist-sage'],
  },
];

export const JOURNAL_FONTS = [
  { id: 'sans', label: 'Clean Sans', css: "'Plus Jakarta Sans', system-ui, sans-serif", sample: 'AaBb' },
  { id: 'serif', label: 'Classic Serif', css: "'Fraunces', Georgia, serif", sample: 'AaBb' },
  { id: 'rounded', label: 'Soft Rounded', css: "'Quicksand', system-ui, sans-serif", sample: 'AaBb' },
  { id: 'handwriting', label: 'Handwriting', css: "'Caveat', cursive", sample: 'AaBb' },
  { id: 'mono', label: 'Typewriter', css: "'JetBrains Mono', monospace", sample: 'AaBb' },
];

export const BG_COLOR_PRESETS = [
  '#FFF0F5', '#FFF4F6', '#F4EBDD', '#F7EFE5', '#F1F6F2',
  '#F5F0FF', '#FFFFFF', '#E9F2FF', '#101830', '#231C17',
];

export const TEXT_COLOR_PRESETS = [
  '#3D3124', '#5B3447', '#26382E', '#42325F', '#443022',
  '#1C2459', '#0F172A', '#E9EEFF', '#F0E5D3', '#FFFFFF',
];

export const THEME_DEFAULT_TEMPLATE = {
  'cozy-cottagecore': 'cozy-coffee',
  'minimalist-sage': 'minimalist-sage',
  'cyberpunk-neon': 'midnight-dreams',
  'pastel-kawaii': 'pink-blossom',
  'dark-academia': 'dark-academia',
  'retro-y2k': 'strawberry-milk',
};

export const THEME_DEFAULT_STICKER_CATEGORY = {
  'cozy-cottagecore': 'cottagecore',
  'minimalist-sage': 'self-care',
  'cyberpunk-neon': 'celestial',
  'pastel-kawaii': 'kawaii',
  'dark-academia': 'scrapbook',
  'retro-y2k': 'retro-y2k',
};

export function getJournalTemplate(templateId, fallbackThemeId = 'cozy-cottagecore') {
  if (templateId) {
    const found = JOURNAL_TEMPLATES.find((t) => t.id === templateId);
    if (found) return found;
  }
  const defaultId = THEME_DEFAULT_TEMPLATE[fallbackThemeId] || 'pink-blossom';
  return JOURNAL_TEMPLATES.find((t) => t.id === defaultId) || JOURNAL_TEMPLATES[0];
}

export function getJournalFontCss(fontId) {
  return (JOURNAL_FONTS.find((f) => f.id === fontId) || JOURNAL_FONTS[0]).css;
}

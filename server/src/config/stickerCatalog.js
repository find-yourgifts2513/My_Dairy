const STICKER_CATEGORIES = [
  'coquette',
  'kawaii',
  'cottagecore',
  'cozy',
  'self-care',
  'celestial',
  'scrapbook',
  'retro-y2k',
  'achievements',
];

const STICKER_DEFINITIONS = [
  // 1. Coquette
  { id: 'coquette-bow', category: 'coquette', name: 'Pink Bow' },
  { id: 'coquette-ribbon', category: 'coquette', name: 'Silk Ribbon' },
  { id: 'coquette-pearls', category: 'coquette', name: 'Pearl Strand' },
  { id: 'coquette-lace-heart', category: 'coquette', name: 'Lace Heart' },
  { id: 'coquette-ballet', category: 'coquette', name: 'Ballet Slipper' },

  // 2. Kawaii
  { id: 'kawaii-teddy', category: 'kawaii', name: 'Teddy Bear' },
  { id: 'kawaii-bunny', category: 'kawaii', name: 'Sweet Bunny' },
  { id: 'kawaii-cat', category: 'kawaii', name: 'Cute Kitty' },
  { id: 'kawaii-strawberry', category: 'kawaii', name: 'Strawberry' },
  { id: 'kawaii-cupcake', category: 'kawaii', name: 'Cupcake' },

  // 3. Cottagecore
  { id: 'cottage-mushroom', category: 'cottagecore', name: 'Mushroom' },
  { id: 'cottage-wildflower', category: 'cottagecore', name: 'Wildflower' },
  { id: 'cottage-butterfly', category: 'cottagecore', name: 'Butterfly' },
  { id: 'cottage-plant', category: 'cottagecore', name: 'Potted Plant' },
  { id: 'cottage-books', category: 'cottagecore', name: 'Vintage Books' },

  // 4. Cozy
  { id: 'cozy-coffee', category: 'cozy', name: 'Coffee Cup' },
  { id: 'cozy-candle', category: 'cozy', name: 'Candle' },
  { id: 'cozy-blanket', category: 'cozy', name: 'Cozy Blanket' },
  { id: 'cozy-cookie', category: 'cozy', name: 'Cookie' },
  { id: 'cozy-tea', category: 'cozy', name: 'Tea Mug' },

  // 5. Self-Care
  { id: 'selfcare-heating-pad', category: 'self-care', name: 'Heating Pad' },
  { id: 'selfcare-herbal-tea', category: 'self-care', name: 'Herbal Tea' },
  { id: 'selfcare-flower', category: 'self-care', name: 'Lotus Bloom' },
  { id: 'selfcare-heart', category: 'self-care', name: 'Wellness Heart' },
  { id: 'selfcare-sleep-mask', category: 'self-care', name: 'Sleep Mask' },

  // 6. Celestial
  { id: 'celestial-moon', category: 'celestial', name: 'Crescent Moon' },
  { id: 'celestial-star', category: 'celestial', name: 'Glowing Star' },
  { id: 'celestial-cloud', category: 'celestial', name: 'Dream Cloud' },
  { id: 'celestial-planet', category: 'celestial', name: 'Ringed Planet' },
  { id: 'celestial-sparkles', category: 'celestial', name: 'Sparkles' },

  // 7. Scrapbook
  { id: 'scrapbook-washi', category: 'scrapbook', name: 'Washi Tape' },
  { id: 'scrapbook-clip', category: 'scrapbook', name: 'Paper Clip' },
  { id: 'scrapbook-note', category: 'scrapbook', name: 'Sticky Note' },
  { id: 'scrapbook-polaroid', category: 'scrapbook', name: 'Polaroid Frame' },
  { id: 'scrapbook-stamp', category: 'scrapbook', name: 'Postage Stamp' },

  // 8. Retro Y2K
  { id: 'y2k-pixel-heart', category: 'retro-y2k', name: 'Pixel Heart' },
  { id: 'y2k-smiley', category: 'retro-y2k', name: 'Smiley Face' },
  { id: 'y2k-computer', category: 'retro-y2k', name: 'Retro Computer' },
  { id: 'y2k-star', category: 'retro-y2k', name: 'Rainbow Star' },
  { id: 'y2k-cassette', category: 'retro-y2k', name: 'Mixtape' },

  // 9. Collectible Achievement Badges
  { id: 'ach-hydration-star', category: 'achievements', name: 'Hydration Star Badge', achievementId: 'hydration-star' },
  { id: 'ach-movement-explorer', category: 'achievements', name: 'Movement Explorer Badge', achievementId: 'movement-explorer' },
  { id: 'ach-bookworm', category: 'achievements', name: 'Bookworm Badge', achievementId: 'bookworm' },
  { id: 'ach-journal-lover', category: 'achievements', name: 'Journal Lover Badge', achievementId: 'journal-lover' },
  { id: 'ach-savings-star', category: 'achievements', name: 'Savings Star Badge', achievementId: 'savings-star' },
  { id: 'ach-sleep-guardian', category: 'achievements', name: 'Sleep Guardian Badge', achievementId: 'sleep-guardian' },
  { id: 'ach-balanced-plate', category: 'achievements', name: 'Mindful Eater Badge', achievementId: 'balanced-plate' },
  { id: 'ach-habit-builder', category: 'achievements', name: 'Habit Builder Badge', achievementId: 'habit-builder' },
];

const STICKER_ID_SET = new Set(STICKER_DEFINITIONS.map((s) => s.id));

const ALLOWED_TEMPLATES = [
  'pink-blossom',
  'vintage-scrapbook',
  'midnight-dreams',
  'strawberry-milk',
  'cozy-coffee',
  'lavender-dreams',
  'dark-academia',
  'minimalist-sage',
];

const ALLOWED_FONTS = [
  'sans',
  'serif',
  'rounded',
  'handwriting',
  'mono',
];

const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;

function clampNumber(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function getCanonicalAssetUrl(stickerId) {
  return `/stickers/${stickerId}.svg`;
}

/**
 * Strictly validates placed sticker objects from client input.
 * - Rejects unknown stickerIds
 * - Never trusts client-provided assetUrl (blocks arbitrary external URLs)
 * - Clamps coordinates, dimensions, rotation, and zIndex
 */
function sanitizePlacedStickers(input) {
  if (!Array.isArray(input)) return [];

  const result = [];
  const usedIds = new Set();

  for (let i = 0; i < input.length && result.length < 30; i += 1) {
    const raw = input[i];
    if (!raw || typeof raw !== 'object') continue;

    const stickerId = String(raw.stickerId || '').trim().toLowerCase();
    if (!STICKER_ID_SET.has(stickerId)) {
      continue; // Ignore non-allowlisted sticker IDs
    }

    // Explicitly reject any attempt to supply an external/non-canonical assetUrl
    if (raw.assetUrl !== undefined && raw.assetUrl !== null && raw.assetUrl !== '') {
      const incoming = String(raw.assetUrl).trim();
      const canonical = getCanonicalAssetUrl(stickerId);
      if (incoming !== canonical && incoming !== `local://stickers/${stickerId}`) {
        continue; // Block arbitrary external asset URLs
      }
    }

    let instanceId = String(raw.instanceId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
    if (!instanceId || usedIds.has(instanceId)) {
      instanceId = `stk_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 7)}`;
    }
    usedIds.add(instanceId);

    result.push({
      instanceId,
      stickerId,
      assetUrl: getCanonicalAssetUrl(stickerId), // Always canonical safe path
      x: Number(clampNumber(raw.x, 0, 96, 50).toFixed(2)),
      y: Number(clampNumber(raw.y, 0, 96, 50).toFixed(2)),
      width: Math.round(clampNumber(raw.width, 28, 240, 76)),
      height: Math.round(clampNumber(raw.height, 28, 240, 76)),
      rotation: Math.round(clampNumber(raw.rotation, -180, 180, 0)),
      zIndex: Math.round(clampNumber(raw.zIndex, 1, 999, i + 1)),
    });
  }

  return result;
}

/**
 * Lightweight XSS sanitizer for rich-text diary HTML.
 * Strips script/style/iframe tags, inline event handlers, and javascript: URIs,
 * keeping only safe text formatting tags.
 */
function sanitizeRichText(input) {
  if (typeof input !== 'string') return '';
  let clean = input.slice(0, 12000);

  // Drop dangerous container tags and their contents
  clean = clean.replace(/<(script|style|iframe|object|embed|svg|math)[^>]*>[\s\S]*?<\/\1>/gi, '');
  clean = clean.replace(/<(script|style|iframe|object|embed|link|meta|img)[^>]*\/?>/gi, '');

  // Strip event handler attributes and style/href/src attributes
  clean = clean.replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  clean = clean.replace(/\s(href|src|xlink:href|formaction|style)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');

  // Keep only allowlisted formatting tags; strip all other tags
  const allowedTags = new Set([
    'b', 'strong', 'i', 'em', 'u', 's', 'strike',
    'br', 'p', 'div', 'ul', 'ol', 'li', 'blockquote', 'span',
  ]);

  clean = clean.replace(/<\/?([a-zA-Z0-9]+)(?:\s[^>]*)?>/g, (match, tagName) => {
    const tag = tagName.toLowerCase();
    if (!allowedTags.has(tag)) return '';
    if (match.startsWith('</')) return `</${tag}>`;
    if (tag === 'br') return '<br>';
    return `<${tag}>`;
  });

  return clean.trim();
}

function sanitizeOptionalHex(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  return HEX_COLOR_RE.test(trimmed) ? trimmed.toUpperCase() : '';
}

module.exports = {
  STICKER_CATEGORIES,
  STICKER_DEFINITIONS,
  STICKER_ID_SET,
  ALLOWED_TEMPLATES,
  ALLOWED_FONTS,
  getCanonicalAssetUrl,
  sanitizePlacedStickers,
  sanitizeRichText,
  sanitizeOptionalHex,
};

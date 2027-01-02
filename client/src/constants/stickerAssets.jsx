import React from 'react';

export const STICKER_CATEGORIES = [
  { id: 'coquette', label: 'Coquette', icon: '🎀' },
  { id: 'kawaii', label: 'Kawaii', icon: '🍓' },
  { id: 'cottagecore', label: 'Cottagecore', icon: '🍄' },
  { id: 'cozy', label: 'Cozy', icon: '☕' },
  { id: 'self-care', label: 'Self-Care', icon: '🍵' },
  { id: 'celestial', label: 'Celestial', icon: '🌙' },
  { id: 'scrapbook', label: 'Scrapbook', icon: '📎' },
  { id: 'retro-y2k', label: 'Retro Y2K', icon: '💾' },
  { id: 'achievements', label: 'Badges', icon: '🏆' },
];

export const AESTHETIC_STICKER_LIBRARY = [
  // 1. Coquette
  { id: 'coquette-bow', name: 'Pink Bow', category: 'coquette', tags: ['ribbon', 'coquette', 'pink', 'cute'] },
  { id: 'coquette-ribbon', name: 'Silk Ribbon', category: 'coquette', tags: ['lace', 'bow', 'satin', 'pink'] },
  { id: 'coquette-pearls', name: 'Pearl Strand', category: 'coquette', tags: ['jewelry', 'necklace', 'white', 'elegant'] },
  { id: 'coquette-lace-heart', name: 'Lace Heart', category: 'coquette', tags: ['love', 'pink', 'frilly', 'heart'] },
  { id: 'coquette-ballet', name: 'Ballet Slipper', category: 'coquette', tags: ['dance', 'ribbon', 'pink', 'shoes'] },

  // 2. Kawaii
  { id: 'kawaii-teddy', name: 'Teddy Bear', category: 'kawaii', tags: ['plush', 'bear', 'cute', 'brown'] },
  { id: 'kawaii-bunny', name: 'Sweet Bunny', category: 'kawaii', tags: ['rabbit', 'cute', 'pastel', 'pet'] },
  { id: 'kawaii-cat', name: 'Cute Kitty', category: 'kawaii', tags: ['cat', 'neko', 'meow', 'pet'] },
  { id: 'kawaii-strawberry', name: 'Strawberry', category: 'kawaii', tags: ['fruit', 'pink', 'berry', 'milk'] },
  { id: 'kawaii-cupcake', name: 'Cupcake', category: 'kawaii', tags: ['cake', 'sweet', 'dessert', 'frosting'] },

  // 3. Cottagecore
  { id: 'cottage-mushroom', name: 'Mushroom', category: 'cottagecore', tags: ['forest', 'toadstool', 'red', 'nature'] },
  { id: 'cottage-wildflower', name: 'Wildflower', category: 'cottagecore', tags: ['daisy', 'bloom', 'floral', 'garden'] },
  { id: 'cottage-butterfly', name: 'Butterfly', category: 'cottagecore', tags: ['wings', 'meadow', 'nature', 'spring'] },
  { id: 'cottage-plant', name: 'Potted Plant', category: 'cottagecore', tags: ['leaf', 'botanical', 'sage', 'green'] },
  { id: 'cottage-books', name: 'Vintage Books', category: 'cottagecore', tags: ['read', 'library', 'study', 'academia'] },

  // 4. Cozy
  { id: 'cozy-coffee', name: 'Coffee Cup', category: 'cozy', tags: ['latte', 'cafe', 'espresso', 'warm'] },
  { id: 'cozy-candle', name: 'Candle', category: 'cozy', tags: ['flame', 'relax', 'vanilla', 'warm'] },
  { id: 'cozy-blanket', name: 'Cozy Blanket', category: 'cozy', tags: ['quilt', 'soft', 'comfort', 'knit'] },
  { id: 'cozy-cookie', name: 'Cookie', category: 'cozy', tags: ['chocolate', 'bake', 'snack', 'sweet'] },
  { id: 'cozy-tea', name: 'Tea Mug', category: 'cozy', tags: ['matcha', 'mug', 'warm', 'drink'] },

  // 5. Self-Care
  { id: 'selfcare-heating-pad', name: 'Heating Pad', category: 'self-care', tags: ['warm', 'cramps', 'period', 'comfort'] },
  { id: 'selfcare-herbal-tea', name: 'Herbal Tea', category: 'self-care', tags: ['chamomile', 'calm', 'wellness', 'cup'] },
  { id: 'selfcare-flower', name: 'Lotus Bloom', category: 'self-care', tags: ['yoga', 'peace', 'mindful', 'flower'] },
  { id: 'selfcare-heart', name: 'Wellness Heart', category: 'self-care', tags: ['care', 'health', 'love', 'self'] },
  { id: 'selfcare-sleep-mask', name: 'Sleep Mask', category: 'self-care', tags: ['rest', 'nap', 'bedtime', 'sleep'] },

  // 6. Celestial
  { id: 'celestial-moon', name: 'Crescent Moon', category: 'celestial', tags: ['night', 'sleep', 'dream', 'luna'] },
  { id: 'celestial-star', name: 'Glowing Star', category: 'celestial', tags: ['sky', 'gold', 'shine', 'constellation'] },
  { id: 'celestial-cloud', name: 'Dream Cloud', category: 'celestial', tags: ['soft', 'sky', 'pastel', 'fluffy'] },
  { id: 'celestial-planet', name: 'Ringed Planet', category: 'celestial', tags: ['saturn', 'space', 'galaxy', 'cosmic'] },
  { id: 'celestial-sparkles', name: 'Sparkles', category: 'celestial', tags: ['glitter', 'twinkle', 'magic', 'stars'] },

  // 7. Scrapbook
  { id: 'scrapbook-washi', name: 'Washi Tape', category: 'scrapbook', tags: ['tape', 'craft', 'paper', 'gingham'] },
  { id: 'scrapbook-clip', name: 'Paper Clip', category: 'scrapbook', tags: ['pin', 'stationery', 'gold', 'office'] },
  { id: 'scrapbook-note', name: 'Sticky Note', category: 'scrapbook', tags: ['memo', 'yellow', 'list', 'paper'] },
  { id: 'scrapbook-polaroid', name: 'Polaroid Frame', category: 'scrapbook', tags: ['photo', 'memory', 'camera', 'instant'] },
  { id: 'scrapbook-stamp', name: 'Postage Stamp', category: 'scrapbook', tags: ['mail', 'vintage', 'letter', 'airmail'] },

  // 8. Retro Y2K
  { id: 'y2k-pixel-heart', name: 'Pixel Heart', category: 'retro-y2k', tags: ['8bit', 'arcade', 'pink', 'retro'] },
  { id: 'y2k-smiley', name: 'Smiley Face', category: 'retro-y2k', tags: ['happy', 'yellow', '90s', 'cute'] },
  { id: 'y2k-computer', name: 'Retro Computer', category: 'retro-y2k', tags: ['pc', 'tech', 'cyber', 'desktop'] },
  { id: 'y2k-star', name: 'Rainbow Star', category: 'retro-y2k', tags: ['neon', 'chrome', 'pop', 'y2k'] },
  { id: 'y2k-cassette', name: 'Mixtape', category: 'retro-y2k', tags: ['music', 'tape', 'audio', 'retro'] },

  // 9. Collectible Achievement Badges
  { id: 'ach-hydration-star', name: 'Hydration Star', category: 'achievements', achievementId: 'hydration-star', tags: ['water', 'badge', 'achievement'] },
  { id: 'ach-movement-explorer', name: 'Movement Explorer', category: 'achievements', achievementId: 'movement-explorer', tags: ['workout', 'fitness', 'badge'] },
  { id: 'ach-bookworm', name: 'Bookworm', category: 'achievements', achievementId: 'bookworm', tags: ['book', 'reading', 'badge'] },
  { id: 'ach-journal-lover', name: 'Journal Lover', category: 'achievements', achievementId: 'journal-lover', tags: ['diary', 'journal', 'badge'] },
  { id: 'ach-savings-star', name: 'Savings Star', category: 'achievements', achievementId: 'savings-star', tags: ['savings', 'nospend', 'badge'] },
  { id: 'ach-sleep-guardian', name: 'Sleep Guardian', category: 'achievements', achievementId: 'sleep-guardian', tags: ['sleep', 'moon', 'badge'] },
  { id: 'ach-balanced-plate', name: 'Mindful Eater', category: 'achievements', achievementId: 'balanced-plate', tags: ['food', 'nutrition', 'badge'] },
  { id: 'ach-habit-builder', name: 'Habit Builder', category: 'achievements', achievementId: 'habit-builder', tags: ['habit', 'sparkle', 'badge'] },
];

export const AESTHETIC_STICKER_MAP = new Map(
  AESTHETIC_STICKER_LIBRARY.map((s) => [s.id, s])
);

export function getAestheticStickerMeta(stickerId) {
  return AESTHETIC_STICKER_MAP.get(stickerId) || null;
}

export function getCanonicalStickerAssetUrl(stickerId) {
  return `/stickers/${stickerId}.svg`;
}

function renderStickerGlyph(stickerId) {
  switch (stickerId) {
    // ---- COQUETTE ----
    case 'coquette-bow':
      return (
        <>
          <path d="M32 34 C16 14 4 20 8 36 C12 46 24 44 32 36 Z" fill="#F9A8C9" stroke="#C95986" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M32 34 C48 14 60 20 56 36 C52 46 40 44 32 36 Z" fill="#F9A8C9" stroke="#C95986" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M29 37 L18 56 L26 52 L29 58 L32 38 Z" fill="#FBC4DC" stroke="#C95986" strokeWidth="2" strokeLinejoin="round" />
          <path d="M35 37 L46 56 L38 52 L35 58 L32 38 Z" fill="#FBC4DC" stroke="#C95986" strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="32" cy="34" rx="6" ry="5" fill="#F472A8" stroke="#C95986" strokeWidth="2.2" />
          <ellipse cx="19" cy="28" rx="4" ry="2.2" fill="#FFF" opacity="0.65" transform="rotate(-25 19 28)" />
          <ellipse cx="45" cy="28" rx="4" ry="2.2" fill="#FFF" opacity="0.65" transform="rotate(25 45 28)" />
        </>
      );
    case 'coquette-ribbon':
      return (
        <>
          <path d="M10 42 C18 14 34 12 32 34 C30 50 48 52 54 22" fill="none" stroke="#F48FB1" strokeWidth="7" strokeLinecap="round" />
          <path d="M10 42 C18 14 34 12 32 34 C30 50 48 52 54 22" fill="none" stroke="#FCE4EC" strokeWidth="2" strokeLinecap="round" strokeDasharray="3 4" />
          <circle cx="10" cy="42" r="3" fill="#EC407A" />
          <circle cx="54" cy="22" r="3" fill="#EC407A" />
        </>
      );
    case 'coquette-pearls':
      return (
        <>
          <path d="M12 18 Q32 58 52 18" fill="none" stroke="#E0C3CE" strokeWidth="2" />
          {[
            [12, 18], [15, 27], [20, 35], [26, 41], [32, 43],
            [38, 41], [44, 35], [49, 27], [52, 18],
          ].map(([cx, cy], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r={i === 4 ? 5.6 : 4.4} fill="#FFF9FB" stroke="#C8A8B6" strokeWidth="1.5" />
              <circle cx={cx - 1.5} cy={cy - 1.5} r="1.4" fill="#FFFFFF" />
            </g>
          ))}
        </>
      );
    case 'coquette-lace-heart':
      return (
        <>
          <path d="M32 54 C14 42 8 31 11 21 C14 12 25 11 32 20 C39 11 50 12 53 21 C56 31 50 42 32 54 Z" fill="#FFF0F5" stroke="#F48FB1" strokeWidth="4.5" strokeDasharray="3 3" strokeLinejoin="round" />
          <path d="M32 48 C18 39 13 30 15 22 C17 16 25 16 32 23 C39 16 47 16 49 22 C51 30 46 39 32 48 Z" fill="#F9A8C9" stroke="#C95986" strokeWidth="2" />
          <circle cx="23" cy="23" r="3" fill="#FFF" opacity="0.6" />
        </>
      );
    case 'coquette-ballet':
      return (
        <>
          <path d="M22 14 L26 28 M34 12 L30 28 M18 22 Q28 32 38 18" fill="none" stroke="#E87DA6" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M18 30 C12 42 16 54 32 54 C48 54 52 44 46 34 C41 28 34 26 26 26 Z" fill="#FBC4DC" stroke="#C95986" strokeWidth="2.2" />
          <path d="M24 30 Q32 36 40 31" fill="none" stroke="#FFF" strokeWidth="2" strokeLinecap="round" />
        </>
      );

    // ---- KAWAII ----
    case 'kawaii-teddy':
      return (
        <>
          <circle cx="18" cy="18" r="8" fill="#C48F65" stroke="#7A4E2D" strokeWidth="2.2" />
          <circle cx="46" cy="18" r="8" fill="#C48F65" stroke="#7A4E2D" strokeWidth="2.2" />
          <circle cx="18" cy="18" r="4" fill="#EAC1A0" />
          <circle cx="46" cy="18" r="4" fill="#EAC1A0" />
          <circle cx="32" cy="34" r="19" fill="#C48F65" stroke="#7A4E2D" strokeWidth="2.2" />
          <ellipse cx="32" cy="40" rx="9" ry="7" fill="#F0D0B6" />
          <circle cx="24" cy="31" r="2.6" fill="#4A2E1A" />
          <circle cx="40" cy="31" r="2.6" fill="#4A2E1A" />
          <circle cx="23" cy="30" r="0.9" fill="#FFF" />
          <circle cx="39" cy="30" r="0.9" fill="#FFF" />
          <ellipse cx="32" cy="37" rx="3" ry="2.2" fill="#5A3620" />
          <path d="M28 41 Q32 44 36 41" fill="none" stroke="#5A3620" strokeWidth="1.8" strokeLinecap="round" />
          <ellipse cx="19" cy="38" rx="3.4" ry="2" fill="#F69BB5" opacity="0.7" />
          <ellipse cx="45" cy="38" rx="3.4" ry="2" fill="#F69BB5" opacity="0.7" />
        </>
      );
    case 'kawaii-bunny':
      return (
        <>
          <ellipse cx="23" cy="20" rx="6.5" ry="14" fill="#FFF7FA" stroke="#B7899D" strokeWidth="2.2" transform="rotate(-8 23 20)" />
          <ellipse cx="41" cy="20" rx="6.5" ry="14" fill="#FFF7FA" stroke="#B7899D" strokeWidth="2.2" transform="rotate(8 41 20)" />
          <ellipse cx="23" cy="21" rx="3.2" ry="9" fill="#FBC4D8" transform="rotate(-8 23 21)" />
          <ellipse cx="41" cy="21" rx="3.2" ry="9" fill="#FBC4D8" transform="rotate(8 41 21)" />
          <ellipse cx="32" cy="40" rx="18" ry="15" fill="#FFF7FA" stroke="#B7899D" strokeWidth="2.2" />
          <circle cx="25" cy="38" r="2.4" fill="#543846" />
          <circle cx="39" cy="38" r="2.4" fill="#543846" />
          <ellipse cx="19" cy="43" rx="3.5" ry="2" fill="#FFA8C5" opacity="0.75" />
          <ellipse cx="45" cy="43" rx="3.5" ry="2" fill="#FFA8C5" opacity="0.75" />
          <path d="M29 42 L32 45 L35 42" fill="none" stroke="#E27A9E" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </>
      );
    case 'kawaii-cat':
      return (
        <>
          <path d="M14 28 L16 12 L28 21 Z" fill="#FFE6C9" stroke="#B27A48" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M50 28 L48 12 L36 21 Z" fill="#FFE6C9" stroke="#B27A48" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M17 24 L18 16 L24 21 Z" fill="#FBB6C8" />
          <path d="M47 24 L46 16 L40 21 Z" fill="#FBB6C8" />
          <ellipse cx="32" cy="37" rx="20" ry="16" fill="#FFE6C9" stroke="#B27A48" strokeWidth="2.2" />
          <circle cx="24" cy="35" r="2.5" fill="#4A3222" />
          <circle cx="40" cy="35" r="2.5" fill="#4A3222" />
          <path d="M28 40 Q30 43 32 40 Q34 43 36 40" fill="none" stroke="#6E4427" strokeWidth="1.8" strokeLinecap="round" />
          <ellipse cx="18" cy="41" rx="3.2" ry="1.9" fill="#FF9EB8" opacity="0.7" />
          <ellipse cx="46" cy="41" rx="3.2" ry="1.9" fill="#FF9EB8" opacity="0.7" />
          <path d="M10 38 H18 M10 43 H18 M46 38 H54 M46 43 H54" stroke="#B27A48" strokeWidth="1.6" strokeLinecap="round" />
        </>
      );
    case 'kawaii-strawberry':
      return (
        <>
          <path d="M32 54 C14 48 10 26 20 18 C25 14 39 14 44 18 C54 26 50 48 32 54 Z" fill="#FF7396" stroke="#C63C63" strokeWidth="2.2" />
          <path d="M19 20 C22 12 30 14 32 20 C34 14 42 12 45 20 C39 24 35 20 32 24 C29 20 25 24 19 20 Z" fill="#6BBF73" stroke="#3D8346" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="25" cy="35" r="2" fill="#511E2D" />
          <circle cx="39" cy="35" r="2" fill="#511E2D" />
          <path d="M29 38 Q32 41 35 38" fill="none" stroke="#511E2D" strokeWidth="1.7" strokeLinecap="round" />
          {[[22, 28], [42, 28], [22, 44], [42, 44], [32, 47]].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx="1.4" ry="2" fill="#FFE6A8" />
          ))}
        </>
      );
    case 'kawaii-cupcake':
      return (
        <>
          <path d="M16 34 L20 53 Q32 57 44 53 L48 34 Z" fill="#F2C69E" stroke="#AD784B" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M25 36 L27 52 M32 36 V54 M39 36 L37 52" stroke="#AD784B" strokeWidth="1.5" opacity="0.6" />
          <path d="M12 34 C10 24 19 19 24 22 C24 13 40 13 40 22 C45 19 54 24 52 34 C44 39 20 39 12 34 Z" fill="#FFB3D1" stroke="#C95986" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="32" cy="12" r="4.5" fill="#FF5C8A" stroke="#B63056" strokeWidth="1.8" />
          <circle cx="25" cy="27" r="1.5" fill="#FFF" />
          <circle cx="38" cy="29" r="1.5" fill="#FFE066" />
          <circle cx="31" cy="23" r="1.5" fill="#9DE7FF" />
        </>
      );

    // ---- COTTAGECORE ----
    case 'cottage-mushroom':
      return (
        <>
          <path d="M24 34 L22 52 Q32 56 42 52 L40 34 Z" fill="#F8EEDC" stroke="#9C8465" strokeWidth="2.2" />
          <path d="M10 35 C10 15 24 10 32 10 C40 10 54 15 54 35 Q32 41 10 35 Z" fill="#D95E54" stroke="#8F322B" strokeWidth="2.2" />
          <circle cx="22" cy="24" r="4" fill="#FFF7EC" />
          <circle cx="36" cy="19" r="3.5" fill="#FFF7EC" />
          <circle cx="44" cy="28" r="3.2" fill="#FFF7EC" />
          <circle cx="29" cy="30" r="2.2" fill="#FFF7EC" />
        </>
      );
    case 'cottage-wildflower':
      return (
        <>
          <path d="M32 32 V56" stroke="#5A8F5E" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M32 45 Q20 40 20 48 Q26 52 32 48" fill="#82B886" stroke="#4D7A50" strokeWidth="1.6" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse
              key={deg}
              cx="32"
              cy="17"
              rx="6"
              ry="10"
              fill="#FFFDF5"
              stroke="#C9B79C"
              strokeWidth="1.8"
              transform={`rotate(${deg} 32 26)`}
            />
          ))}
          <circle cx="32" cy="26" r="7" fill="#F6C85F" stroke="#B98A28" strokeWidth="2" />
        </>
      );
    case 'cottage-butterfly':
      return (
        <>
          <path d="M31 32 C16 10 4 16 10 30 C13 36 22 36 30 34 Z" fill="#B8D8BA" stroke="#4C7A52" strokeWidth="2" />
          <path d="M33 32 C48 10 60 16 54 30 C51 36 42 36 34 34 Z" fill="#B8D8BA" stroke="#4C7A52" strokeWidth="2" />
          <path d="M31 36 C16 36 10 48 18 52 C26 54 30 46 31 38 Z" fill="#F4C7A8" stroke="#9D623F" strokeWidth="2" />
          <path d="M33 36 C48 36 54 48 46 52 C38 54 34 46 33 38 Z" fill="#F4C7A8" stroke="#9D623F" strokeWidth="2" />
          <ellipse cx="32" cy="34" rx="2.6" ry="12" fill="#5B4636" />
          <path d="M30 22 Q24 14 20 14 M34 22 Q40 14 44 14" fill="none" stroke="#5B4636" strokeWidth="1.6" strokeLinecap="round" />
        </>
      );
    case 'cottage-plant':
      return (
        <>
          <path d="M20 36 L23 54 H41 L44 36 Z" fill="#C97F5D" stroke="#7E4831" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="18" y="33" width="28" height="6" rx="2.5" fill="#D99170" stroke="#7E4831" strokeWidth="2" />
          <path d="M32 33 Q20 22 18 14 Q28 16 32 30" fill="#77B27B" stroke="#3F6E42" strokeWidth="2" strokeLinejoin="round" />
          <path d="M32 33 Q44 22 46 14 Q36 16 32 30" fill="#8CC48F" stroke="#3F6E42" strokeWidth="2" strokeLinejoin="round" />
          <path d="M32 33 Q28 18 32 10 Q36 18 32 33" fill="#63A368" stroke="#3F6E42" strokeWidth="2" />
        </>
      );
    case 'cottage-books':
      return (
        <>
          <rect x="10" y="40" width="44" height="12" rx="3" fill="#7E8E6E" stroke="#46523B" strokeWidth="2.2" />
          <rect x="14" y="28" width="38" height="12" rx="3" fill="#C97F5D" stroke="#7A442D" strokeWidth="2.2" />
          <rect x="18" y="16" width="32" height="12" rx="3" fill="#D9B566" stroke="#8C6E29" strokeWidth="2.2" />
          <path d="M16 46 H48 M20 34 H46 M24 22 H44" stroke="#FFF7E8" strokeWidth="2" opacity="0.7" />
        </>
      );

    // ---- COZY ----
    case 'cozy-coffee':
      return (
        <>
          <path d="M24 14 Q21 10 24 6 M32 14 Q29 10 32 6 M40 14 Q37 10 40 6" fill="none" stroke="#B79A82" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M44 26 H50 C55 26 55 40 48 40 H43" fill="none" stroke="#8B5A3C" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M14 22 H46 L43 47 C42 52 18 52 17 47 Z" fill="#FFF7EB" stroke="#8B5A3C" strokeWidth="2.4" strokeLinejoin="round" />
          <ellipse cx="30" cy="22" rx="16" ry="4" fill="#A66E4A" stroke="#6E4226" strokeWidth="2" />
          <ellipse cx="30" cy="36" rx="8" ry="6" fill="#C99A73" opacity="0.45" />
        </>
      );
    case 'cozy-candle':
      return (
        <>
          <path d="M32 8 C38 15 39 21 32 23 C25 21 26 15 32 8 Z" fill="#FFC94D" stroke="#D97724" strokeWidth="2" />
          <ellipse cx="32" cy="18" rx="2.5" ry="3.5" fill="#FFF7CC" />
          <rect x="20" y="25" width="24" height="29" rx="5" fill="#FBE8D3" stroke="#A67E58" strokeWidth="2.2" />
          <path d="M20 30 Q26 35 32 30 Q38 35 44 30" fill="none" stroke="#E5C6A8" strokeWidth="3" strokeLinecap="round" />
          <rect x="16" y="51" width="32" height="5" rx="2.5" fill="#C9A079" stroke="#7A5638" strokeWidth="1.8" />
        </>
      );
    case 'cozy-blanket':
      return (
        <>
          <rect x="10" y="16" width="44" height="32" rx="7" fill="#F0C7B5" stroke="#9D6249" strokeWidth="2.2" />
          <path d="M10 26 H54 M10 38 H54 M24 16 V48 M40 16 V48" stroke="#FFF2E9" strokeWidth="4" />
          <path d="M15 48 V54 M25 48 V54 M39 48 V54 M49 48 V54" stroke="#9D6249" strokeWidth="2.4" strokeLinecap="round" />
        </>
      );
    case 'cozy-cookie':
      return (
        <>
          <circle cx="32" cy="32" r="21" fill="#D9A066" stroke="#8C592E" strokeWidth="2.4" />
          {[[24, 24], [38, 22], [22, 38], [34, 34], [43, 39], [30, 45]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 2 === 0 ? 3.2 : 2.5} fill="#5C361B" />
          ))}
        </>
      );
    case 'cozy-tea':
      return (
        <>
          <path d="M44 26 H49 C54 26 54 39 48 39 H43" fill="none" stroke="#5A8361" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M14 23 H45 L42 48 Q30 53 17 48 Z" fill="#E7F3E7" stroke="#5A8361" strokeWidth="2.3" />
          <path d="M36 23 V35" stroke="#8C5A3C" strokeWidth="1.8" />
          <rect x="31" y="34" width="10" height="9" rx="2" fill="#F9C9D5" stroke="#B65D75" strokeWidth="1.4" />
          <ellipse cx="29.5" cy="23" rx="15.5" ry="3.6" fill="#92C49A" stroke="#5A8361" strokeWidth="1.8" />
        </>
      );

    // ---- SELF-CARE ----
    case 'selfcare-heating-pad':
      return (
        <>
          <path d="M24 12 H40 L37 22 H27 Z" fill="#F29DB0" stroke="#B04560" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="14" y="21" width="36" height="33" rx="13" fill="#FF7F9E" stroke="#B04560" strokeWidth="2.4" />
          <path d="M23 33 Q28 28 32 33 Q36 28 41 33 Q37 42 32 45 Q27 42 23 33 Z" fill="#FFE6EC" />
          <path d="M22 25 C28 25 36 25 42 25" stroke="#FFE0E8" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
        </>
      );
    case 'selfcare-herbal-tea':
      return (
        <>
          <path d="M12 36 Q32 54 52 36 Z" fill="#D5EBDC" stroke="#4D8060" strokeWidth="2.2" />
          <ellipse cx="32" cy="36" rx="20" ry="4.5" fill="#7AB88F" stroke="#4D8060" strokeWidth="2" />
          <path d="M26 30 Q20 18 28 10 Q32 22 26 30" fill="#8CC99C" stroke="#4D8060" strokeWidth="1.8" />
          <path d="M36 30 Q44 20 40 12 Q32 20 36 30" fill="#A6D9B2" stroke="#4D8060" strokeWidth="1.8" />
          <ellipse cx="32" cy="49" rx="12" ry="3.5" fill="#4D8060" opacity="0.2" />
        </>
      );
    case 'selfcare-flower':
      return (
        <>
          <path d="M32 14 C40 24 40 38 32 46 C24 38 24 24 32 14 Z" fill="#F9B7D0" stroke="#C65C84" strokeWidth="2" />
          <path d="M18 22 C28 24 32 36 30 46 C20 44 16 34 18 22 Z" fill="#FDD1E2" stroke="#C65C84" strokeWidth="2" />
          <path d="M46 22 C36 24 32 36 34 46 C44 44 48 34 46 22 Z" fill="#FDD1E2" stroke="#C65C84" strokeWidth="2" />
          <path d="M10 34 C20 32 26 40 30 46 C20 50 12 44 10 34 Z" fill="#F59CC0" stroke="#C65C84" strokeWidth="2" />
          <path d="M54 34 C44 32 38 40 34 46 C44 50 52 44 54 34 Z" fill="#F59CC0" stroke="#C65C84" strokeWidth="2" />
          <circle cx="32" cy="40" r="3.5" fill="#FFE07A" />
        </>
      );
    case 'selfcare-heart':
      return (
        <>
          <path d="M32 54 C14 42 8 30 12 20 C16 10 27 12 32 20 C37 12 48 10 52 20 C56 30 50 42 32 54 Z" fill="#A8DFCE" stroke="#3D8A74" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M22 33 L28 39 L42 25" fill="none" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      );
    case 'selfcare-sleep-mask':
      return (
        <>
          <path d="M8 30 C12 18 24 22 32 24 C40 22 52 18 56 30 C56 44 42 46 36 39 Q32 35 28 39 C22 46 8 44 8 30 Z" fill="#C9B7F2" stroke="#7157AE" strokeWidth="2.4" />
          <path d="M18 31 Q23 36 27 31 M37 31 Q41 36 46 31" fill="none" stroke="#533B8A" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="32" cy="28" r="2" fill="#FFF" opacity="0.8" />
        </>
      );

    // ---- CELESTIAL ----
    case 'celestial-moon':
      return (
        <>
          <path d="M40 12 A21 21 0 1 0 50 44 A16 16 0 1 1 40 12 Z" fill="#FDE38A" stroke="#C9972C" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="46" cy="22" r="2.2" fill="#FFF5C2" />
          <path d="M48 12 L49 16 L53 17 L49 18 L48 22 L47 18 L43 17 L47 16 Z" fill="#FDE38A" />
        </>
      );
    case 'celestial-star':
      return (
        <>
          <path d="M32 8 L39 23 L56 25 L43 37 L46 54 L32 45 L18 54 L21 37 L8 25 L25 23 Z" fill="#FFD966" stroke="#C98A1B" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="28" cy="26" r="3.5" fill="#FFF7D6" opacity="0.7" />
        </>
      );
    case 'celestial-cloud':
      return (
        <>
          <path d="M16 44 H48 C56 44 57 32 48 31 C47 20 33 17 26 26 C18 23 11 30 12 36 C8 38 10 44 16 44 Z" fill="#E8F4FF" stroke="#6E96BD" strokeWidth="2.3" strokeLinejoin="round" />
          <ellipse cx="26" cy="30" rx="6" ry="3" fill="#FFF" opacity="0.7" />
        </>
      );
    case 'celestial-planet':
      return (
        <>
          <circle cx="32" cy="32" r="15" fill="#B59EF0" stroke="#654BA8" strokeWidth="2.2" />
          <ellipse cx="32" cy="32" rx="26" ry="7" fill="none" stroke="#F8D486" strokeWidth="4.5" transform="rotate(-20 32 32)" />
          <ellipse cx="32" cy="32" rx="26" ry="7" fill="none" stroke="#C99635" strokeWidth="1.6" transform="rotate(-20 32 32)" />
          <circle cx="26" cy="25" r="3" fill="#E4D9FF" opacity="0.7" />
        </>
      );
    case 'celestial-sparkles':
      return (
        <>
          <path d="M24 10 L28 24 L42 28 L28 32 L24 46 L20 32 L6 28 L20 24 Z" fill="#FFE280" stroke="#C99220" strokeWidth="2" strokeLinejoin="round" />
          <path d="M46 10 L48 16 L54 18 L48 20 L46 26 L44 20 L38 18 L44 16 Z" fill="#F9B7DC" stroke="#C15D94" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M44 38 L46 44 L52 46 L46 48 L44 54 L42 48 L36 46 L42 44 Z" fill="#A6E4FF" stroke="#4D8FB0" strokeWidth="1.5" strokeLinejoin="round" />
        </>
      );

    // ---- SCRAPBOOK ----
    case 'scrapbook-washi':
      return (
        <>
          <g transform="rotate(-10 32 32)">
            <path d="M8 22 H56 L53 27 L56 32 L53 37 L56 42 H8 L11 37 L8 32 L11 27 Z" fill="#FAD2E1" stroke="#D188A5" strokeWidth="2" />
            {[16, 26, 36, 46].map((x) => (
              <line key={x} x1={x} y1="22" x2={x - 5} y2="42" stroke="#FFFFFF" strokeWidth="3.5" opacity="0.7" />
            ))}
          </g>
        </>
      );
    case 'scrapbook-clip':
      return (
        <path
          d="M24 48 V20 A10 10 0 0 1 44 20 V45 A14 14 0 0 1 16 45 V24"
          fill="none"
          stroke="#C99F45"
          strokeWidth="5"
          strokeLinecap="round"
        />
      );
    case 'scrapbook-note':
      return (
        <>
          <path d="M12 12 H52 V44 L40 54 H12 Z" fill="#FFF3A3" stroke="#C8AE38" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M40 54 V44 H52 Z" fill="#F2DC6E" stroke="#C8AE38" strokeWidth="2" strokeLinejoin="round" />
          <path d="M19 24 H44 M19 32 H40 M19 40 H34" stroke="#B69F34" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'scrapbook-polaroid':
      return (
        <>
          <rect x="12" y="10" width="40" height="46" rx="3" fill="#FFFFFF" stroke="#B8A99A" strokeWidth="2.2" />
          <rect x="17" y="15" width="30" height="28" rx="1.5" fill="#DCECF8" stroke="#9BB6CE" strokeWidth="1.4" />
          <circle cx="38" cy="23" r="4" fill="#FFE082" />
          <path d="M17 40 L26 30 L34 38 L40 32 L47 40 V43 H17 Z" fill="#88BA94" />
        </>
      );
    case 'scrapbook-stamp':
      return (
        <>
          <rect x="12" y="10" width="40" height="44" rx="2" fill="#FFFBF2" stroke="#C16F6A" strokeWidth="4" strokeDasharray="3 3" />
          <rect x="17" y="15" width="30" height="34" fill="#F8E1DE" stroke="#C16F6A" strokeWidth="1.5" />
          <path d="M32 40 C24 34 21 29 23 24 C25 20 30 21 32 25 C34 21 39 20 41 24 C43 29 40 34 32 40 Z" fill="#D4666E" />
        </>
      );

    // ---- RETRO Y2K ----
    case 'y2k-pixel-heart':
      return (
        <>
          {[
            [2, 1], [3, 1], [5, 1], [6, 1],
            [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [7, 2],
            [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [6, 3], [7, 3],
            [2, 4], [3, 4], [4, 4], [5, 4], [6, 4],
            [3, 5], [4, 5], [5, 5],
            [4, 6],
          ].map(([cx, cy], i) => (
            <rect
              key={i}
              x={8 + cx * 5.2}
              y={10 + cy * 5.6}
              width="5.5"
              height="5.9"
              fill={cx === 2 && cy === 2 ? '#FFB5D8' : '#FF3E9D'}
            />
          ))}
        </>
      );
    case 'y2k-smiley':
      return (
        <>
          <circle cx="32" cy="32" r="21" fill="#FFE44D" stroke="#22223B" strokeWidth="2.8" />
          <ellipse cx="25" cy="26" rx="2.6" ry="4.5" fill="#22223B" />
          <ellipse cx="39" cy="26" rx="2.6" ry="4.5" fill="#22223B" />
          <path d="M21 36 Q32 47 43 36" fill="none" stroke="#22223B" strokeWidth="3" strokeLinecap="round" />
        </>
      );
    case 'y2k-computer':
      return (
        <>
          <rect x="10" y="12" width="44" height="32" rx="5" fill="#DCE7FF" stroke="#2E44A8" strokeWidth="2.5" />
          <rect x="16" y="18" width="32" height="20" rx="2" fill="#1C2959" />
          <path d="M22 28 L26 24 L30 28 M34 28 L38 24 L42 28 M24 33 Q32 37 40 33" fill="none" stroke="#00F0FF" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M24 44 L20 53 H44 L40 44 Z" fill="#C4D4FF" stroke="#2E44A8" strokeWidth="2.2" strokeLinejoin="round" />
        </>
      );
    case 'y2k-star':
      return (
        <>
          <defs>
            <linearGradient id="y2kStarGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#00E5FF" />
              <stop offset="50%" stopColor="#FF4DC4" />
              <stop offset="100%" stopColor="#FFE14D" />
            </linearGradient>
          </defs>
          <path d="M32 7 L38 25 L56 32 L38 39 L32 57 L26 39 L8 32 L26 25 Z" fill="url(#y2kStarGrad)" stroke="#1C2459" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="32" cy="32" r="4" fill="#FFFFFF" />
        </>
      );
    case 'y2k-cassette':
      return (
        <>
          <rect x="8" y="16" width="48" height="32" rx="4" fill="#70D6FF" stroke="#1E3B6E" strokeWidth="2.4" />
          <rect x="14" y="21" width="36" height="16" rx="2" fill="#FFF7FB" stroke="#1E3B6E" strokeWidth="1.6" />
          <circle cx="24" cy="29" r="4.5" fill="#1E3B6E" />
          <circle cx="40" cy="29" r="4.5" fill="#1E3B6E" />
          <circle cx="24" cy="29" r="1.6" fill="#FFF" />
          <circle cx="40" cy="29" r="1.6" fill="#FFF" />
          <path d="M18 48 L22 41 H42 L46 48 Z" fill="#FF70A6" stroke="#1E3B6E" strokeWidth="1.8" strokeLinejoin="round" />
        </>
      );
    case 'ach-hydration-star':
      return (
        <>
          <circle cx="32" cy="32" r="24" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" />
          <path d="M32 14 C32 14 20 29 20 38 C20 44.6 25.4 50 32 50 C38.6 50 44 44.6 44 38 C44 29 32 14 32 14 Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />
          <path d="M27 37 C27 40 29 43 32 44" stroke="#FFF" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </>
      );
    case 'ach-movement-explorer':
      return (
        <>
          <circle cx="32" cy="32" r="24" fill="#FFE4E6" stroke="#E11D48" strokeWidth="2.5" />
          <path d="M32 14 L37 25 L49 27 L40 35 L42 47 L32 41 L22 47 L24 35 L15 27 L27 25 Z" fill="#FB7185" stroke="#9F1239" strokeWidth="2" strokeLinejoin="round" />
        </>
      );
    case 'ach-bookworm':
      return (
        <>
          <circle cx="32" cy="32" r="24" fill="#E0E7FF" stroke="#4F46E5" strokeWidth="2.5" />
          <path d="M16 22 Q24 18 32 22 Q40 18 48 22 V44 Q40 40 32 44 Q24 40 16 44 Z" fill="#818CF8" stroke="#312E81" strokeWidth="2" strokeLinejoin="round" />
          <line x1="32" y1="22" x2="32" y2="44" stroke="#312E81" strokeWidth="2" />
        </>
      );
    case 'ach-journal-lover':
      return (
        <>
          <circle cx="32" cy="32" r="24" fill="#FCE7F3" stroke="#DB2777" strokeWidth="2.5" />
          <path d="M32 46 C20 38 16 30 16 24 C16 19 20 16 24 16 C28 16 31 19 32 21 C33 19 36 16 40 16 C44 16 48 19 48 24 C48 30 44 38 32 46 Z" fill="#F472B6" stroke="#9D174D" strokeWidth="2" />
        </>
      );
    case 'ach-savings-star':
      return (
        <>
          <circle cx="32" cy="32" r="24" fill="#D1FAE5" stroke="#059669" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="14" fill="#34D399" stroke="#065F46" strokeWidth="2" />
          <text x="32" y="38" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#065F46">★</text>
        </>
      );
    case 'ach-sleep-guardian':
      return (
        <>
          <circle cx="32" cy="32" r="24" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="2.5" />
          <path d="M38 16 C28 18 22 28 26 38 C29 45 38 48 45 45 C36 47 30 41 30 32 C30 24 34 19 38 16 Z" fill="#A78BFA" stroke="#4C1D95" strokeWidth="2" />
        </>
      );
    case 'ach-balanced-plate':
      return (
        <>
          <circle cx="32" cy="32" r="24" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="14" fill="#FFFBEB" stroke="#B45309" strokeWidth="2" />
          <circle cx="32" cy="32" r="7" fill="#FBBF24" />
        </>
      );
    case 'ach-habit-builder':
      return (
        <>
          <circle cx="32" cy="32" r="24" fill="#CCFBF1" stroke="#0D9488" strokeWidth="2.5" />
          <path d="M32 14 L36 28 L50 32 L36 36 L32 50 L28 36 L14 32 L28 28 Z" fill="#2DD4BF" stroke="#115E59" strokeWidth="2" strokeLinejoin="round" />
        </>
      );
    default:
      return <circle cx="32" cy="32" r="16" fill="#F9A8C9" stroke="#C95986" strokeWidth="2" />;
  }
}

/**
 * Renders a crisp transparent SVG sticker with white die-cut border and soft drop shadow.
 */
export function StickerArtwork({ stickerId, className = 'w-full h-full' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`sticker-diecut-svg select-none pointer-events-none ${className}`}
      role="img"
      aria-label={getAestheticStickerMeta(stickerId)?.name || 'Sticker'}
    >
      {renderStickerGlyph(stickerId)}
    </svg>
  );
}

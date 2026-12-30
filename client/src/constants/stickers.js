export const STICKER_CATALOG = [
  // Self-care & Cycle Comfort
  { id: 'heating-pad', label: 'Heating Pad', category: 'Self-Care', emoji: '🔥', color: '#E86A7A', bg: '#FFE6EA' },
  { id: 'tea-mug', label: 'Cozy Tea', category: 'Self-Care', emoji: '🍵', color: '#6E9B6E', bg: '#E7F3E7' },
  { id: 'bath', label: 'Warm Bath', category: 'Self-Care', emoji: '🛁', color: '#5A9EC4', bg: '#E5F4FC' },
  { id: 'nap', label: 'Rest & Nap', category: 'Self-Care', emoji: '😴', color: '#8A78C8', bg: '#EFEAFA' },
  { id: 'chocolate', label: 'Sweet Treat', category: 'Self-Care', emoji: '🍫', color: '#8D5A44', bg: '#F5EAE4' },
  { id: 'wellness', label: 'Wellness', category: 'Self-Care', emoji: '🧘', color: '#56A998', bg: '#E3F6F1' },
  { id: 'boba', label: 'Boba Break', category: 'Self-Care', emoji: '🧋', color: '#9B694B', bg: '#F6EBDD' },

  // Sparkles & Stars
  { id: 'sparkles', label: 'Sparkles', category: 'Vibes', emoji: '✨', color: '#D9A12B', bg: '#FFF7DF' },
  { id: 'star', label: 'Gold Star', category: 'Vibes', emoji: '⭐', color: '#E69F22', bg: '#FFF5DA' },
  { id: 'heart', label: 'Heart', category: 'Vibes', emoji: '💖', color: '#E0578A', bg: '#FFE5EF' },
  { id: 'rainbow', label: 'Rainbow', category: 'Vibes', emoji: '🌈', color: '#6B7FE8', bg: '#ECEFFF' },
  { id: 'clover', label: 'Lucky Day', category: 'Vibes', emoji: '🍀', color: '#4C9B65', bg: '#E7F5E9' },

  // Nature & Florals
  { id: 'flower', label: 'Flower', category: 'Nature', emoji: '🌸', color: '#E06E98', bg: '#FFE9F2' },
  { id: 'sunflower', label: 'Sunshine', category: 'Nature', emoji: '🌻', color: '#D99B1C', bg: '#FFF6DC' },
  { id: 'leaf', label: 'Sprout', category: 'Nature', emoji: '🌿', color: '#4E8C5E', bg: '#E6F4E9' },
  { id: 'moon', label: 'Moon', category: 'Nature', emoji: '🌙', color: '#6E74C4', bg: '#EBEDFA' },
  { id: 'cloud', label: 'Cloudy Day', category: 'Nature', emoji: '☁️', color: '#6E91AE', bg: '#EAF3F8' },
  { id: 'mushroom', label: 'Little Mushroom', category: 'Nature', emoji: '🍄', color: '#C65E56', bg: '#FBEAE7' },

  // Daily Rituals & Pets
  { id: 'coffee', label: 'Coffee', category: 'Daily', emoji: '☕', color: '#7D5438', bg: '#F4EAE2' },
  { id: 'book', label: 'Reading', category: 'Daily', emoji: '📚', color: '#4A73A8', bg: '#E8F0FA' },
  { id: 'music', label: 'Music', category: 'Daily', emoji: '🎧', color: '#9C5FC4', bg: '#F3E9FA' },
  { id: 'camera', label: 'Memory', category: 'Daily', emoji: '📸', color: '#597A9D', bg: '#E9F0F7' },
  { id: 'cat', label: 'Kitty', category: 'Pets', emoji: '🐱', color: '#D47F4C', bg: '#FCEEE3' },
  { id: 'dog', label: 'Puppy', category: 'Pets', emoji: '🐶', color: '#B07A48', bg: '#F7EDE3' },
  { id: 'bunny', label: 'Bunny', category: 'Pets', emoji: '🐰', color: '#B47C94', bg: '#F8EAF0' },
  { id: 'celebrate', label: 'Milestone', category: 'Vibes', emoji: '🎉', color: '#DB5E74', bg: '#FFE9ED' },
];

export function getStickerById(id) {
  return STICKER_CATALOG.find((s) => s.id === id) || null;
}

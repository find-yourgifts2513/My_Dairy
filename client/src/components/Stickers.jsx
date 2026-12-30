import React from 'react';
import { getStickerById } from '../constants/stickers';

const SIZE_CLASSES = {
  xs: 'w-5 h-5 text-[11px]',
  sm: 'w-7 h-7 text-sm',
  md: 'w-10 h-10 text-lg',
  lg: 'w-12 h-12 text-2xl',
};

export function StickerBadge({ id, style = 'vinyl', size = 'sm', className = '' }) {
  const sticker = getStickerById(id);
  if (!sticker) return null;

  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.sm;

  if (style === 'stamp') {
    return (
      <span
        title={sticker.label}
        className={`sticker-stamp ${sizeClass} ${className}`}
        style={{ color: sticker.color }}
      >
        <span className="leading-none grayscale-[35%] contrast-125">{sticker.emoji}</span>
      </span>
    );
  }

  if (style === 'pixel') {
    return (
      <span
        title={sticker.label}
        className={`sticker-pixel ${sizeClass} ${className}`}
        style={{ backgroundColor: sticker.bg }}
      >
        <span className="leading-none">{sticker.emoji}</span>
      </span>
    );
  }

  // Default: Cute Vinyl Sticker with crisp white die-cut border & drop shadow
  return (
    <span
      title={sticker.label}
      className={`sticker-vinyl ${sizeClass} ${className}`}
      style={{ backgroundColor: sticker.bg }}
    >
      <span className="leading-none">{sticker.emoji}</span>
    </span>
  );
}

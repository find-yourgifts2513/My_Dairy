import React from 'react';
import {
  ArrowUp,
  ArrowDown,
  RotateCcw,
  RotateCw,
  Copy,
  Trash2,
  Plus,
  Minus,
  X,
} from 'lucide-react';
import { getAestheticStickerMeta } from '../constants/stickerAssets';

export function StickerToolbar({
  sticker,
  onBringForward,
  onSendBackward,
  onRotate,
  onResetRotation,
  onScale,
  onDuplicate,
  onDelete,
  onClose,
  canDuplicate = true,
}) {
  if (!sticker) return null;
  const meta = getAestheticStickerMeta(sticker.stickerId);

  return (
    <div
      role="toolbar"
      aria-label={`Controls for ${meta?.name || 'selected sticker'}`}
      className="flex flex-wrap items-center justify-between gap-1.5 px-2.5 py-2 rounded-2xl bg-app-surface border border-app-border shadow-paper text-app-text"
    >
      <div className="flex items-center gap-1.5 min-w-0 pr-1">
        <span className="text-[11px] font-bold truncate max-w-[110px]">
          {meta?.name || 'Sticker'}
        </span>
        <span className="text-[10px] text-app-muted tabular-nums hidden sm:inline">
          {sticker.width}px · {sticker.rotation}°
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          onClick={onSendBackward}
          title="Send backward"
          aria-label="Send sticker backward"
          className="p-1.5 rounded-lg bg-app-surfaceAlt hover:bg-app-accentSoft hover:text-app-accent transition"
        >
          <ArrowDown className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onBringForward}
          title="Bring forward"
          aria-label="Bring sticker forward"
          className="p-1.5 rounded-lg bg-app-surfaceAlt hover:bg-app-accentSoft hover:text-app-accent transition"
        >
          <ArrowUp className="w-3.5 h-3.5" />
        </button>

        <span className="w-px h-4 bg-app-border mx-0.5" aria-hidden="true" />

        <button
          type="button"
          onClick={() => onScale(-12)}
          title="Shrink sticker"
          aria-label="Shrink sticker"
          className="p-1.5 rounded-lg bg-app-surfaceAlt hover:bg-app-accentSoft hover:text-app-accent transition"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onScale(12)}
          title="Enlarge sticker"
          aria-label="Enlarge sticker"
          className="p-1.5 rounded-lg bg-app-surfaceAlt hover:bg-app-accentSoft hover:text-app-accent transition"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>

        <span className="w-px h-4 bg-app-border mx-0.5" aria-hidden="true" />

        <button
          type="button"
          onClick={() => onRotate(-15)}
          title="Rotate left 15°"
          aria-label="Rotate sticker left"
          className="p-1.5 rounded-lg bg-app-surfaceAlt hover:bg-app-accentSoft hover:text-app-accent transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onRotate(15)}
          title="Rotate right 15°"
          aria-label="Rotate sticker right"
          className="p-1.5 rounded-lg bg-app-surfaceAlt hover:bg-app-accentSoft hover:text-app-accent transition"
        >
          <RotateCw className="w-3.5 h-3.5" />
        </button>
        {sticker.rotation !== 0 && (
          <button
            type="button"
            onClick={onResetRotation}
            title="Reset rotation to 0°"
            className="px-1.5 py-1 rounded-lg bg-app-surfaceAlt hover:bg-app-accentSoft text-[10px] font-bold transition"
          >
            0°
          </button>
        )}

        <span className="w-px h-4 bg-app-border mx-0.5" aria-hidden="true" />

        <button
          type="button"
          disabled={!canDuplicate}
          onClick={onDuplicate}
          title="Duplicate sticker"
          aria-label="Duplicate sticker"
          className="p-1.5 rounded-lg bg-app-surfaceAlt hover:bg-app-accentSoft hover:text-app-accent disabled:opacity-40 transition"
        >
          <Copy className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onDelete}
          title="Delete sticker (Delete key)"
          aria-label="Delete sticker"
          className="p-1.5 rounded-lg bg-red-500/10 text-app-danger hover:bg-red-500 hover:text-white transition"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onClose}
          title="Deselect sticker"
          aria-label="Deselect sticker"
          className="p-1.5 rounded-lg hover:bg-app-surfaceAlt text-app-muted transition"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

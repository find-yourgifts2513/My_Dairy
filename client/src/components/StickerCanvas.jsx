import React, { useRef, useState } from 'react';
import { RotateCw } from 'lucide-react';
import { StickerArtwork, getAestheticStickerMeta } from '../constants/stickerAssets';

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

function TemplateDecorations({ templateId }) {
  if (templateId === 'vintage-scrapbook') {
    return (
      <>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 left-6 w-20 h-5 bg-[#e6ccb2]/80 border border-[#c9a982]/50 -rotate-6 shadow-sm"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 right-6 w-20 h-5 bg-[#d4e0d2]/80 border border-[#a9bda5]/50 rotate-6 shadow-sm"
        />
      </>
    );
  }
  if (templateId === 'pink-blossom') {
    return (
      <>
        <span aria-hidden="true" className="pointer-events-none absolute top-2.5 right-3.5 text-base opacity-60 select-none">
          🎀
        </span>
        <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-3.5 text-base opacity-55 select-none">
          🌸
        </span>
      </>
    );
  }
  if (templateId === 'strawberry-milk') {
    return (
      <>
        <span aria-hidden="true" className="pointer-events-none absolute top-2.5 right-3.5 text-base opacity-65 select-none">
          🍓
        </span>
        <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-3.5 text-sm opacity-55 select-none">
          🤍
        </span>
      </>
    );
  }
  if (templateId === 'midnight-dreams') {
    return (
      <>
        <span aria-hidden="true" className="pointer-events-none absolute top-2.5 right-3.5 text-base opacity-80 select-none">
          🌙
        </span>
        <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-3.5 text-sm opacity-70 select-none">
          ✨
        </span>
      </>
    );
  }
  if (templateId === 'lavender-dreams') {
    return (
      <>
        <span aria-hidden="true" className="pointer-events-none absolute top-2.5 right-3.5 text-base opacity-65 select-none">
          🦋
        </span>
        <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-3.5 text-sm opacity-60 select-none">
          🪻
        </span>
      </>
    );
  }
  if (templateId === 'minimalist-sage') {
    return (
      <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-3.5 text-base opacity-50 select-none">
        🌿
      </span>
    );
  }
  if (templateId === 'cozy-coffee') {
    return (
      <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-3.5 text-base opacity-55 select-none">
        ☕
      </span>
    );
  }
  if (templateId === 'dark-academia') {
    return (
      <span aria-hidden="true" className="pointer-events-none absolute top-2.5 right-3.5 text-base opacity-60 select-none">
        📜
      </span>
    );
  }
  return null;
}

/**
 * Interactive scrapbook canvas supporting mouse, touch, and stylus via native Pointer Events.
 * Coordinates are stored as percentages (x%, y%) so layouts persist faithfully across desktop & mobile.
 */
export function StickerCanvas({
  template,
  backgroundColor,
  textColor,
  stickers = [],
  selectedId,
  onSelectSticker,
  onUpdateSticker,
  onDeleteSticker,
  readOnly = false,
  children,
}) {
  const canvasRef = useRef(null);
  const dragStateRef = useRef(null);
  const [isInteracting, setIsInteracting] = useState(false);

  function startInteraction(e, sticker, mode) {
    if (readOnly) return;
    e.stopPropagation();
    const canvasEl = canvasRef.current;
    if (!canvasEl) return;

    const rect = canvasEl.getBoundingClientRect();
    onSelectSticker(sticker.instanceId);

    const centerX = rect.left + (sticker.x / 100) * rect.width;
    const centerY = rect.top + (sticker.y / 100) * rect.height;

    dragStateRef.current = {
      mode,
      instanceId: sticker.instanceId,
      rect,
      startPointerX: e.clientX,
      startPointerY: e.clientY,
      startX: sticker.x,
      startY: sticker.y,
      startWidth: sticker.width,
      startHeight: sticker.height,
      startRotation: sticker.rotation,
      centerX,
      centerY,
      startAngle: Math.atan2(e.clientY - centerY, e.clientX - centerX),
    };

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture isn't supported
    }
    setIsInteracting(true);
  }

  function handlePointerMove(e) {
    const st = dragStateRef.current;
    if (!st) return;

    if (st.mode === 'drag') {
      const dxPct = ((e.clientX - st.startPointerX) / st.rect.width) * 100;
      const dyPct = ((e.clientY - st.startPointerY) / st.rect.height) * 100;
      onUpdateSticker(st.instanceId, {
        x: Number(clamp(st.startX + dxPct, 4, 96).toFixed(2)),
        y: Number(clamp(st.startY + dyPct, 4, 96).toFixed(2)),
      });
    } else if (st.mode === 'resize') {
      const dx = e.clientX - st.startPointerX;
      const dy = e.clientY - st.startPointerY;
      const delta = (dx + dy) * 0.85;
      const nextSize = Math.round(clamp(st.startWidth + delta, 32, 220));
      onUpdateSticker(st.instanceId, {
        width: nextSize,
        height: nextSize,
      });
    } else if (st.mode === 'rotate') {
      const angle = Math.atan2(e.clientY - st.centerY, e.clientX - st.centerX);
      const degDelta = ((angle - st.startAngle) * 180) / Math.PI;
      let nextRot = Math.round(st.startRotation + degDelta);
      while (nextRot > 180) nextRot -= 360;
      while (nextRot < -180) nextRot += 360;
      onUpdateSticker(st.instanceId, { rotation: nextRot });
    }
  }

  function endInteraction(e) {
    if (!dragStateRef.current) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    dragStateRef.current = null;
    setIsInteracting(false);
  }

  function handleKeyDown(e, sticker) {
    if (readOnly) return;
    const step = e.shiftKey ? 5 : 1.5;

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      onUpdateSticker(sticker.instanceId, { x: Number(clamp(sticker.x - step, 4, 96).toFixed(2)) });
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      onUpdateSticker(sticker.instanceId, { x: Number(clamp(sticker.x + step, 4, 96).toFixed(2)) });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      onUpdateSticker(sticker.instanceId, { y: Number(clamp(sticker.y - step, 4, 96).toFixed(2)) });
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      onUpdateSticker(sticker.instanceId, { y: Number(clamp(sticker.y + step, 4, 96).toFixed(2)) });
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      onDeleteSticker(sticker.instanceId);
    } else if (e.key === 'Escape') {
      onSelectSticker(null);
    }
  }

  const effectiveBg = backgroundColor || template?.defaultBg || '#FFFDF7';
  const effectiveText = textColor || template?.defaultText || '#3D3124';

  return (
    <div
      ref={canvasRef}
      onClick={() => onSelectSticker && onSelectSticker(null)}
      onPointerMove={handlePointerMove}
      onPointerUp={endInteraction}
      onPointerCancel={endInteraction}
      style={{
        backgroundColor: effectiveBg,
        color: effectiveText,
        borderColor: template?.border || 'var(--border)',
      }}
      className={`relative rounded-3xl border-2 p-4 sm:p-6 min-h-[380px] sm:min-h-[430px] overflow-hidden transition-colors duration-300 shadow-paper ${
        template?.className || ''
      } ${isInteracting ? 'select-none' : ''}`}
    >
      <TemplateDecorations templateId={template?.id} />

      {/* Diary Page Content (writing area, date & mood) */}
      <div className="relative z-[1]">{children}</div>

      {/* Placed Drag-and-Drop Stickers Layer */}
      {stickers.map((sticker) => {
        const isSelected = selectedId === sticker.instanceId;
        const meta = getAestheticStickerMeta(sticker.stickerId);

        return (
          <div
            key={sticker.instanceId}
            role="button"
            tabIndex={0}
            aria-label={`${meta?.name || 'Sticker'} — drag to move, use arrow keys to nudge, Delete to remove`}
            onClick={(e) => {
              e.stopPropagation();
              onSelectSticker && onSelectSticker(sticker.instanceId);
            }}
            onPointerDown={(e) => startInteraction(e, sticker, 'drag')}
            onKeyDown={(e) => handleKeyDown(e, sticker)}
            style={{
              left: `${sticker.x}%`,
              top: `${sticker.y}%`,
              width: `${sticker.width}px`,
              height: `${sticker.height}px`,
              zIndex: isSelected ? Math.max(sticker.zIndex + 20, 40) : sticker.zIndex + 5,
              transform: `translate(-50%, -50%) rotate(${sticker.rotation}deg)`,
              touchAction: 'none',
            }}
            className={`absolute cursor-grab active:cursor-grabbing focus:outline-none rounded-xl transition-shadow ${
              isSelected
                ? 'ring-2 ring-dashed ring-app-accent bg-white/15 shadow-lg'
                : 'hover:ring-1 hover:ring-dashed hover:ring-app-accent/60'
            }`}
          >
            <StickerArtwork stickerId={sticker.stickerId} className="w-full h-full" />

            {/* Resize & Rotate Handles (visible only when selected & editable) */}
            {isSelected && !readOnly && (
              <>
                {/* Top rotate handle */}
                <button
                  type="button"
                  aria-label="Rotate sticker"
                  title="Drag to rotate"
                  onPointerDown={(e) => startInteraction(e, sticker, 'rotate')}
                  onClick={(e) => e.stopPropagation()}
                  style={{ touchAction: 'none' }}
                  className="absolute -top-7 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-app-accent border-2 border-white shadow-md flex items-center justify-center cursor-grab active:cursor-grabbing"
                >
                  <RotateCw className="w-3 h-3" style={{ color: 'var(--accent-contrast)' }} />
                </button>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 w-px h-2 bg-app-accent"
                />

                {/* Bottom-right corner resize handle */}
                <button
                  type="button"
                  aria-label="Resize sticker"
                  title="Drag to resize"
                  onPointerDown={(e) => startInteraction(e, sticker, 'resize')}
                  onClick={(e) => e.stopPropagation()}
                  style={{ touchAction: 'none' }}
                  className="absolute -bottom-2.5 -right-2.5 w-5 h-5 rounded-full bg-white border-2 border-app-accent shadow-md cursor-nwse-resize flex items-center justify-center"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-app-accent" />
                </button>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}

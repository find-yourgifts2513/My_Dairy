import { MONTHS_2027, isValid2027Date, makeDateKey2027 } from '../constants/calendar2027';
import { getThemeMeta } from '../constants/themes';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Generates and downloads a crisp PNG snapshot of one or more public 2027 pixel grids.
 * Strictly renders only the trackers passed in `grids` (caller & backend already enforce privacy).
 * Daily private text notes are never drawn onto the PNG snapshot.
 */
export function downloadSnapshotPng({
  title = '2027 Year in Pixels',
  subtitle = '',
  themeId = 'cozy-cottagecore',
  paperTexture = 'dotted-grid',
  grids = [],
}) {
  if (!grids || grids.length === 0) return;

  const theme = getThemeMeta(themeId);
  const c = theme.canvas;

  const cols = grids.length === 1 ? 1 : 2;
  const rows = Math.ceil(grids.length / cols);

  const cellW = 28;
  const cellH = 19;
  const cellGap = 4;
  const labelW = 30;
  const headerH = 26;
  const gridW = labelW + 12 * (cellW + cellGap);
  const gridH = headerH + 31 * (cellH + cellGap);
  const legendH = 74;
  const cardPadX = 24;
  const cardPadY = 22;
  const cardW = gridW + cardPadX * 2;
  const cardH = 38 + gridH + legendH + cardPadY * 2;

  const outerPad = 42;
  const titleAreaH = 88;
  const footerH = 44;
  const gapBetweenCards = 28;

  const canvasW = outerPad * 2 + cols * cardW + (cols - 1) * gapBetweenCards;
  const canvasH = outerPad + titleAreaH + rows * cardH + (rows - 1) * gapBetweenCards + footerH + outerPad;

  // Optimized resolution keeps PNG snapshots crisp while compressing file size
  const scale = grids.length > 2 ? 1.25 : 1.5;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(canvasW * scale);
  canvas.height = Math.round(canvasH * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  // Background fill
  ctx.fillStyle = c.bg;
  ctx.fillRect(0, 0, canvasW, canvasH);

  // Subtle paper texture
  if (paperTexture === 'dotted-grid') {
    ctx.fillStyle = theme.dark ? 'rgba(255,255,255,0.08)' : 'rgba(100,90,70,0.12)';
    for (let x = 16; x < canvasW; x += 22) {
      for (let y = 16; y < canvasH; y += 22) {
        ctx.beginPath();
        ctx.arc(x, y, 1.15, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (paperTexture === 'lined-notebook') {
    ctx.strokeStyle = theme.dark ? 'rgba(255,255,255,0.06)' : 'rgba(100,90,70,0.10)';
    ctx.lineWidth = 1;
    for (let y = 28; y < canvasH; y += 26) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvasW, y);
      ctx.stroke();
    }
  }

  // Title header
  ctx.fillStyle = c.text;
  ctx.font = '700 32px Georgia, serif';
  ctx.textBaseline = 'top';
  ctx.fillText(title, outerPad, outerPad);

  if (subtitle) {
    ctx.fillStyle = c.muted;
    ctx.font = '500 15px system-ui, -apple-system, sans-serif';
    ctx.fillText(subtitle, outerPad, outerPad + 44);
  }

  // Right-side privacy pill
  const pillText = 'Snapshot • Private notes hidden';
  ctx.font = '600 12px system-ui, -apple-system, sans-serif';
  const pillW = ctx.measureText(pillText).width + 26;
  const pillX = canvasW - outerPad - pillW;
  const pillY = outerPad + 8;
  roundRect(ctx, pillX, pillY, pillW, 30, 15);
  ctx.fillStyle = c.surface;
  ctx.fill();
  ctx.strokeStyle = c.border;
  ctx.lineWidth = 1.25;
  ctx.stroke();
  ctx.fillStyle = c.muted;
  ctx.textBaseline = 'middle';
  ctx.fillText(pillText, pillX + 13, pillY + 15);

  // Render each tracker grid card
  grids.forEach((gridItem, idx) => {
    const colIdx = idx % cols;
    const rowIdx = Math.floor(idx / cols);
    const x0 = outerPad + colIdx * (cardW + gapBetweenCards);
    const y0 = outerPad + titleAreaH + rowIdx * (cardH + gapBetweenCards);

    // Card surface
    roundRect(ctx, x0, y0, cardW, cardH, 18);
    ctx.fillStyle = c.surface;
    ctx.fill();
    ctx.strokeStyle = c.border;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const tracker = gridItem.tracker;
    const entryMap = new Map();
    for (const e of gridItem.entries || []) {
      entryMap.set(e.dateKey || makeDateKey2027(e.month, e.day), e);
    }

    // Tracker title & logged count
    ctx.textBaseline = 'top';
    ctx.fillStyle = c.text;
    ctx.font = '700 18px system-ui, -apple-system, sans-serif';
    ctx.fillText(tracker.name, x0 + cardPadX, y0 + cardPadY);

    const countText = `${(gridItem.entries || []).length} / 365 days`;
    ctx.font = '600 12px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = c.muted;
    const cw = ctx.measureText(countText).width;
    ctx.fillText(countText, x0 + cardW - cardPadX - cw, y0 + cardPadY + 4);

    // Grid origin
    const gx = x0 + cardPadX;
    const gy = y0 + cardPadY + 38;

    // Month labels
    ctx.font = '700 11px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = c.muted;
    ctx.textAlign = 'center';
    MONTHS_2027.forEach((m, mi) => {
      const mx = gx + labelW + mi * (cellW + cellGap) + cellW / 2;
      ctx.fillText(m.short[0], mx, gy + 2);
      ctx.font = '600 9px system-ui, -apple-system, sans-serif';
      ctx.fillText(m.short.slice(1).toUpperCase(), mx, gy + 13);
      ctx.font = '700 11px system-ui, -apple-system, sans-serif';
    });

    // Day rows & cells
    for (let day = 1; day <= 31; day += 1) {
      const ry = gy + headerH + (day - 1) * (cellH + cellGap);

      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.font = '600 10px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = c.muted;
      ctx.fillText(String(day), gx + labelW - 8, ry + cellH / 2);

      for (let m = 1; m <= 12; m += 1) {
        const cx = gx + labelW + (m - 1) * (cellW + cellGap);
        const valid = isValid2027Date(m, day);
        roundRect(ctx, cx, ry, cellW, cellH, 4);

        if (!valid) {
          ctx.fillStyle = c.disabled;
          ctx.fill();
          // Subtle diagonal mark for invalid 2027 date
          ctx.strokeStyle = theme.dark ? 'rgba(255,255,255,0.08)' : 'rgba(90,80,70,0.16)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(cx + 5, ry + cellH - 4);
          ctx.lineTo(cx + cellW - 5, ry + 4);
          ctx.stroke();
        } else {
          const entry = entryMap.get(makeDateKey2027(m, day));
          ctx.fillStyle = entry ? entry.colorHex : c.empty;
          ctx.fill();
          ctx.strokeStyle = entry ? 'rgba(0,0,0,0.12)' : c.border;
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
      }
    }

    // Legend
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const lyStart = gy + headerH + 31 * (cellH + cellGap) + 14;
    let lx = gx;
    let ly = lyStart;
    ctx.font = '500 11px system-ui, -apple-system, sans-serif';

    for (const colorOpt of tracker.colorKey || []) {
      const labelWText = ctx.measureText(colorOpt.label).width;
      const itemW = 14 + 6 + labelWText + 16;
      if (lx + itemW > x0 + cardW - cardPadX) {
        lx = gx;
        ly += 22;
      }
      roundRect(ctx, lx, ly - 6, 12, 12, 3);
      ctx.fillStyle = colorOpt.hex;
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.15)';
      ctx.lineWidth = 0.7;
      ctx.stroke();
      ctx.fillStyle = c.text;
      ctx.fillText(colorOpt.label, lx + 18, ly);
      lx += itemW;
    }
  });

  // Footer
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = c.muted;
  ctx.font = '500 12px system-ui, -apple-system, sans-serif';
  ctx.fillText('2027 Year in Pixels • Digital Journal', canvasW / 2, canvasH - outerPad / 2 - 8);

  // Trigger download
  const safeName = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || '2027-year-in-pixels';
  const link = document.createElement('a');
  link.download = `${safeName}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

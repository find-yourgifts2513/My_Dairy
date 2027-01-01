import React, { useMemo, useState } from 'react';
import { Lock, Globe, Sparkles, MessageSquare } from 'lucide-react';
import { MONTHS_2027, DAYS_LIST, isValid2027Date, makeDateKey2027 } from '../constants/calendar2027';
import { getStickerById } from '../constants/stickers';

const RANGE_OPTIONS = [
  { id: 'all', label: 'Full Year', months: MONTHS_2027 },
  { id: 'h1', label: 'Jan–Jun', months: MONTHS_2027.slice(0, 6) },
  { id: 'h2', label: 'Jul–Dec', months: MONTHS_2027.slice(6, 12) },
];

export function PixelGrid2027({
  tracker,
  entries = [],
  onSelectDay,
  readOnly = false,
  hideNotes = false,
}) {
  const [rangeId, setRangeId] = useState('all');

  const entryMap = useMemo(() => {
    const map = new Map();
    for (const e of entries) {
      map.set(e.dateKey || makeDateKey2027(e.month, e.day), e);
    }
    return map;
  }, [entries]);

  if (!tracker) return null;

  const activeRange = RANGE_OPTIONS.find((r) => r.id === rangeId) || RANGE_OPTIONS[0];
  const visibleMonths = activeRange.months;
  const isSixCols = visibleMonths.length === 6;

  return (
    <div className="space-y-4 w-full max-w-full overflow-hidden">
      {/* Header & Color Key Legend */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-app-text break-words">
                {tracker.name}
              </h2>
              {tracker.isPrivate ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/25 shrink-0">
                  <Lock className="w-3 h-3" /> Private
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-app-accentSoft text-app-accent border border-app-border shrink-0">
                  <Globe className="w-3 h-3" /> Public to Circle
                </span>
              )}
            </div>
            {tracker.description && (
              <p className="text-xs sm:text-sm text-app-muted mt-0.5">{tracker.description}</p>
            )}
          </div>

          <div className="text-left sm:text-right shrink-0">
            <div className="font-display text-xl font-bold text-app-text">
              {entries.length} <span className="text-sm font-normal text-app-muted">/ 365</span>
            </div>
            <div className="text-[11px] font-medium text-app-muted">
              {Math.round((entries.length / 365) * 100)}% of 2027 logged
            </div>
          </div>
        </div>

        {/* Color Key */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pt-3 border-t border-app-border">
          <span className="text-[11px] font-bold uppercase tracking-wider text-app-muted mr-1">
            Colour Key:
          </span>
          {(tracker.colorKey || []).map((opt) => (
            <div
              key={opt.id}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-app-surfaceAlt border border-app-border text-[11px] sm:text-xs font-medium text-app-text"
            >
              <span
                className="w-3 h-3 rounded-[4px] border border-black/15 shrink-0"
                style={{ backgroundColor: opt.hex }}
              />
              <span>{opt.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Zero-Horizontal-Scroll 2027 Pixel Grid */}
      <div className="glass-panel rounded-2xl p-2 sm:p-5 w-full max-w-full overflow-hidden">
        {/* Mobile-friendly view toggle (Full Year vs 6-month zoom for larger tap targets) */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 px-0.5">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-app-surfaceAlt border border-app-border">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRangeId(opt.id)}
                className={`px-2.5 sm:px-3 py-1 rounded-lg text-[11px] font-semibold transition ${
                  rangeId === opt.id
                    ? 'bg-app-surface text-app-text shadow-sm'
                    : 'text-app-muted hover:text-app-text'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {!readOnly && (
            <span className="text-[11px] text-app-muted font-medium">
              Tap any valid day to log
            </span>
          )}
        </div>

        <div className="w-full">
          {/* Column Headers */}
          <div
            className="grid gap-[3px] sm:gap-1.5 mb-1.5 items-center"
            style={{
              gridTemplateColumns: isSixCols
                ? 'minmax(24px, 32px) repeat(6, minmax(0, 1fr))'
                : 'minmax(18px, 32px) repeat(12, minmax(0, 1fr))',
            }}
          >
            <div className="flex items-center justify-center text-[9px] sm:text-[10px] font-bold uppercase text-app-muted">
              <span className="hidden sm:inline">Day</span>
              <span className="sm:hidden">#</span>
            </div>
            {visibleMonths.map((m) => (
              <div
                key={m.index}
                className="text-center py-1 rounded-md sm:rounded-lg bg-app-surfaceAlt border border-app-border min-w-0"
                title={`${m.full} 2027 (${m.days} days)`}
              >
                <div className="text-[10px] sm:text-xs font-bold text-app-text leading-none">
                  {isSixCols ? (
                    <span>{m.short}</span>
                  ) : (
                    <>
                      <span className="sm:hidden">{m.short[0]}</span>
                      <span className="hidden sm:inline">{m.short}</span>
                    </>
                  )}
                </div>
                <div className="text-[9px] text-app-muted mt-0.5 hidden sm:block">
                  {m.days}d
                </div>
              </div>
            ))}
          </div>

          {/* 31 Day Rows — fits 100% width with ZERO horizontal overflow */}
          <div className="space-y-[3px] sm:space-y-1.5">
            {DAYS_LIST.map((day) => (
              <div
                key={day}
                className="grid gap-[3px] sm:gap-1.5 items-center"
                style={{
                  gridTemplateColumns: isSixCols
                    ? 'minmax(24px, 32px) repeat(6, minmax(0, 1fr))'
                    : 'minmax(18px, 32px) repeat(12, minmax(0, 1fr))',
                }}
              >
                <div className="text-right pr-1 sm:pr-2 text-[9px] sm:text-[11px] font-semibold text-app-muted tabular-nums leading-none">
                  {day}
                </div>

                {visibleMonths.map((m) => {
                  const valid = isValid2027Date(m.index, day);
                  if (!valid) {
                    return (
                      <div
                        key={m.index}
                        title={`${m.short} ${day} does not exist in 2027`}
                        aria-disabled="true"
                        className="h-5 sm:h-7 md:h-8 w-full min-w-0 rounded-[4px] sm:rounded-[6px] border border-app-border/40 invalid-date-cell"
                      />
                    );
                  }

                  const dateKey = makeDateKey2027(m.index, day);
                  const entry = entryMap.get(dateKey);
                  const firstSticker = entry?.stickers?.[0] ? getStickerById(entry.stickers[0]) : null;
                  const hasDiary =
                    !hideNotes &&
                    ((entry?.textContent && entry.textContent.replace(/<[^>]+>/g, '').trim().length > 0) ||
                      (Array.isArray(entry?.placedStickers) && entry.placedStickers.length > 0));
                  const hasNote = !hideNotes && ((entry?.note && entry.note.trim().length > 0) || hasDiary);

                  const tooltipParts = [`${m.short} ${day}, 2027`];
                  if (entry) {
                    tooltipParts.push(`• ${entry.colorLabel}`);
                    if (!hideNotes && entry.note) tooltipParts.push(`— "${entry.note}"`);
                    if (!hideNotes && entry.symptoms?.length) {
                      tooltipParts.push(`[${entry.symptoms.join(', ')}]`);
                    }
                  } else if (!readOnly) {
                    tooltipParts.push('• Tap to log this day');
                  }

                  return (
                    <button
                      key={m.index}
                      type="button"
                      disabled={readOnly}
                      onClick={() => onSelectDay && onSelectDay(m.index, day, entry || null)}
                      title={tooltipParts.join(' ')}
                      aria-label={tooltipParts.join(' ')}
                      style={
                        entry
                          ? { backgroundColor: entry.colorHex }
                          : { backgroundColor: 'var(--empty-cell)' }
                      }
                      className={`group relative h-5 sm:h-7 md:h-8 w-full min-w-0 rounded-[4px] sm:rounded-[6px] border transition-all duration-150 flex items-center justify-center ${
                        entry
                          ? 'border-black/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]'
                          : 'border-app-border/80'
                      } ${
                        readOnly
                          ? 'cursor-default'
                          : 'cursor-pointer hover:scale-105 hover:z-10 hover:shadow-md hover:border-app-text/60 active:scale-95'
                      }`}
                    >
                      {firstSticker && (
                        <span
                          className={`${
                            isSixCols ? 'text-[11px] sm:text-xs' : 'text-[8px] sm:text-xs'
                          } leading-none drop-shadow-[0_1px_1px_rgba(255,255,255,0.9)]`}
                        >
                          {firstSticker.emoji}
                        </span>
                      )}
                      {hasNote && (
                        <span
                          className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-white ring-1 ring-black/25 absolute top-[2px] right-[2px]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t border-app-border text-[11px] text-app-muted">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-[3px] invalid-date-cell border border-app-border/60 inline-block shrink-0" />
                Invalid 2027 date (Feb 29–31, Apr/Jun/Sep/Nov 31)
              </span>
              {!hideNotes && (
                <span className="inline-flex items-center gap-1">
                  <MessageSquare className="w-3 h-3 shrink-0" /> White dot = highlight note
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3 shrink-0" /> Charm shown on cell
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

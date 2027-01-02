import React, { useEffect, useState } from 'react';
import { BookHeart, Sparkles, Camera, Lock, Calendar } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatShortDate } from '../constants/calendar2027';
import {
  STICKER_CATEGORIES,
  AESTHETIC_STICKER_LIBRARY,
  StickerArtwork,
} from '../constants/stickerAssets';

export function DailyJournalView({ mode = 'journal', onOpenDay }) {
  const { showError } = useToast();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stickerCat, setStickerCat] = useState('all');

  useEffect(() => {
    if (mode === 'stickers') {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    api
      .getJournalEntries()
      .then((res) => {
        if (active) setEntries(res.entries || []);
      })
      .catch((err) => {
        if (active) showError(err.message || 'Could not load journal entries.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mode]);

  if (mode === 'stickers') {
    const filtered = AESTHETIC_STICKER_LIBRARY.filter(
      (s) => stickerCat === 'all' || s.category === stickerCat
    );
    return (
      <div className="space-y-6">
        <div className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-app-accentSoft text-app-accent flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-bold text-app-text">Sticker Studio</h1>
              <p className="text-xs sm:text-sm text-app-muted">
                Browse all {AESTHETIC_STICKER_LIBRARY.length} aesthetic stickers and achievement badges for your 2027 scrapbook pages.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setStickerCat('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
              stickerCat === 'all'
                ? 'bg-app-accent border-app-accent'
                : 'bg-app-surfaceAlt border-app-border text-app-text'
            }`}
            style={stickerCat === 'all' ? { color: 'var(--accent-contrast)' } : undefined}
          >
            All ({AESTHETIC_STICKER_LIBRARY.length})
          </button>
          {STICKER_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setStickerCat(c.id)}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border ${
                stickerCat === c.id
                  ? 'bg-app-accent border-app-accent'
                  : 'bg-app-surfaceAlt border-app-border text-app-text'
              }`}
              style={stickerCat === c.id ? { color: 'var(--accent-contrast)' } : undefined}
            >
              <span>{c.icon}</span>
              {c.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 gap-3">
          {filtered.map((s) => (
            <div
              key={s.id}
              className="glass-panel rounded-2xl p-3 flex flex-col items-center gap-2 text-center"
            >
              <div className="w-14 h-14">
                <StickerArtwork stickerId={s.id} />
              </div>
              <span className="text-xs font-semibold text-app-text leading-tight">{s.name}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const filteredEntries =
    mode === 'memories'
      ? entries.filter(
          (e) =>
            Boolean(e.note || e.textContent) ||
            (Array.isArray(e.placedStickers) && e.placedStickers.length > 0)
        )
      : entries;

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-app-accentSoft text-app-accent flex items-center justify-center">
            {mode === 'memories' ? (
              <Camera className="w-6 h-6" />
            ) : (
              <BookHeart className="w-6 h-6" />
            )}
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold text-app-text">
              {mode === 'memories' ? '2027 Memories' : 'Daily Journal'}
            </h1>
            <p className="text-xs sm:text-sm text-app-muted">
              {mode === 'memories'
                ? 'Your saved notes, scrapbook pages, and sticker-decorated moments.'
                : 'Your recent 2027 journal entries across all trackers.'}
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="glass-panel rounded-2xl p-10 text-center text-sm text-app-muted">
          Loading your journal...
        </div>
      ) : filteredEntries.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center text-sm text-app-muted">
          No entries yet. Tap any day on your 2027 Year in Pixels grid to write your first entry!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredEntries.map((entry) => (
            <div
              key={entry._id}
              className="glass-panel rounded-2xl p-5 space-y-2.5 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-4 h-4 rounded-md border border-black/15 shrink-0"
                      style={{ backgroundColor: entry.colorHex }}
                    />
                    <span className="text-xs font-bold text-app-text">
                      {formatShortDate(entry.dateKey)}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-app-surfaceAlt border border-app-border text-app-muted">
                      {entry.trackerName}
                    </span>
                  </div>
                  {entry.isPeriodTracker && <Lock className="w-3.5 h-3.5 text-rose-500" />}
                </div>

                <div className="text-xs font-semibold text-app-accent">{entry.colorLabel}</div>

                {(entry.note || entry.textContent) && (
                  <p className="text-xs sm:text-sm text-app-text/90 line-clamp-3">
                    {entry.note ||
                      String(entry.textContent || '')
                        .replace(/<[^>]+>/g, ' ')
                        .trim()}
                  </p>
                )}

                {Array.isArray(entry.placedStickers) && entry.placedStickers.length > 0 && (
                  <div className="flex items-center gap-1.5 pt-1">
                    {entry.placedStickers.slice(0, 5).map((ps) => (
                      <div key={ps.instanceId} className="w-7 h-7">
                        <StickerArtwork stickerId={ps.stickerId} />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {onOpenDay && (
                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => onOpenDay(entry)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-app-accent hover:underline"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    Open & Edit Page
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

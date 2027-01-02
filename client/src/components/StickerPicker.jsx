import React, { useState, useMemo, useEffect } from 'react';
import { Search, X, Sparkles, Lock } from 'lucide-react';
import {
  STICKER_CATEGORIES,
  AESTHETIC_STICKER_LIBRARY,
  StickerArtwork,
} from '../constants/stickerAssets';
import { THEME_DEFAULT_STICKER_CATEGORY } from '../constants/journalTemplates';
import { api } from '../api/client';

export function StickerPicker({ onAddSticker, userTheme = 'cozy-cottagecore', disabled = false, maxReached = false }) {
  const defaultCat = THEME_DEFAULT_STICKER_CATEGORY[userTheme] || 'all';
  const [activeCategory, setActiveCategory] = useState(defaultCat);
  const [search, setSearch] = useState('');
  const [unlockedAchievements, setUnlockedAchievements] = useState(new Set());

  useEffect(() => {
    let active = true;
    api
      .getAchievements()
      .then((res) => {
        if (!active) return;
        const unlocked = new Set(
          (res.achievements || []).filter((a) => a.unlocked).map((a) => a.id)
        );
        setUnlockedAchievements(unlocked);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return AESTHETIC_STICKER_LIBRARY.filter((s) => {
      if (q) {
        return (
          s.name.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q) ||
          s.tags.some((t) => t.includes(q))
        );
      }
      if (activeCategory === 'all') return true;
      return s.category === activeCategory;
    });
  }, [activeCategory, search]);

  return (
    <div className="space-y-3">
      {/* Search Bar */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-app-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search stickers (bow, cat, tea...)"
          aria-label="Search stickers"
          className="w-full pl-8 pr-8 py-2 rounded-xl bg-app-surfaceAlt border border-app-border text-xs text-app-text placeholder:text-app-muted/65 focus:outline-none focus:ring-2 focus:ring-app-accent/40"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-app-muted hover:text-app-text"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Category Chips */}
      {!search && (
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
              activeCategory === 'all'
                ? 'bg-app-accent border-app-accent shadow-sm'
                : 'bg-app-surfaceAlt border-app-border text-app-muted hover:text-app-text'
            }`}
            style={activeCategory === 'all' ? { color: 'var(--accent-contrast)' } : undefined}
          >
            All ({AESTHETIC_STICKER_LIBRARY.length})
          </button>
          {STICKER_CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            const isThemeMatch = cat.id === defaultCat;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                  active
                    ? 'bg-app-accent border-app-accent shadow-sm'
                    : 'bg-app-surfaceAlt border-app-border text-app-muted hover:text-app-text'
                }`}
                style={active ? { color: 'var(--accent-contrast)' } : undefined}
                title={isThemeMatch ? 'Recommended for your theme' : cat.label}
              >
                <span className="leading-none">{cat.icon}</span>
                <span>{cat.label}</span>
                {isThemeMatch && !active && (
                  <Sparkles className="w-2.5 h-2.5 text-app-accent" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Limit notice */}
      {maxReached && (
        <div className="px-3 py-2 rounded-xl bg-amber-500/12 border border-amber-500/30 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
          Maximum 30 stickers per diary page reached. Delete one to add more.
        </div>
      )}

      {/* Sticker Grid */}
      {filtered.length === 0 ? (
        <div className="py-8 text-center rounded-2xl bg-app-surfaceAlt border border-dashed border-app-border text-xs text-app-muted">
          No stickers match “{search}”.
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 gap-2 max-h-64 overflow-y-auto p-1.5 rounded-2xl bg-app-surfaceAlt/60 border border-app-border">
          {filtered.map((s) => {
            const isLocked = Boolean(s.achievementId) && !unlockedAchievements.has(s.achievementId);
            return (
              <button
                key={s.id}
                type="button"
                disabled={disabled || maxReached || isLocked}
                onClick={() => onAddSticker(s.id)}
                title={
                  isLocked
                    ? `Unlock the ${s.name} achievement to use this sticker`
                    : `Add ${s.name} to diary page`
                }
                className="relative group flex flex-col items-center gap-1 p-2 rounded-xl bg-app-surface border border-app-border/70 hover:border-app-accent hover:bg-app-accentSoft/40 hover:-translate-y-0.5 active:scale-95 disabled:opacity-45 disabled:pointer-events-none transition"
              >
                {isLocked && (
                  <span className="absolute top-1.5 right-1.5 text-app-muted">
                    <Lock className="w-3 h-3" />
                  </span>
                )}
                <div className="w-11 h-11 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <StickerArtwork stickerId={s.id} />
                </div>
                <span className="text-[10px] font-semibold text-app-text truncate w-full text-center leading-tight">
                  {s.name}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <p className="text-[10px] text-app-muted leading-snug">
        Tap a sticker to place it on your page, then drag, resize, or rotate it freely.
      </p>
    </div>
  );
}

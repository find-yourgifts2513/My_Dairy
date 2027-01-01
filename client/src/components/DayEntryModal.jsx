import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Trash2,
  Check,
  Sparkles,
  Lock,
  Calendar,
  BookHeart,
  SlidersHorizontal,
} from 'lucide-react';
import { formatDate2027 } from '../constants/calendar2027';
import { PERIOD_SYMPTOMS } from '../constants/trackers';
import { STICKER_CATALOG } from '../constants/stickers';
import { StickerBadge } from './Stickers';
import { JournalEditor } from './JournalEditor';
import { getJournalTemplate } from '../constants/journalTemplates';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';

export function DayEntryModal({
  isOpen,
  onClose,
  tracker,
  month,
  day,
  entry,
  stickerStyle = 'vinyl',
  userTheme = 'cozy-cottagecore',
  onSave,
  onDelete,
  onLayoutAutoSaved,
}) {
  const { showError } = useToast();
  const [activeTab, setActiveTab] = useState('quick'); // quick | scrapbook
  const [colorKeyId, setColorKeyId] = useState('');
  const [note, setNote] = useState('');
  const [symptoms, setSymptoms] = useState([]);
  const [stickers, setStickers] = useState([]);
  const [stickerFilter, setStickerFilter] = useState('All');

  // Rich Scrapbook Journal state (private)
  const [templateId, setTemplateId] = useState('');
  const [backgroundColor, setBackgroundColor] = useState('');
  const [fontFamily, setFontFamily] = useState('sans');
  const [textColor, setTextColor] = useState('');
  const [textContent, setTextContent] = useState('');
  const [placedStickers, setPlacedStickers] = useState([]);
  const [autoSaveState, setAutoSaveState] = useState('idle'); // idle | saving | saved | error

  const [confirmClear, setConfirmClear] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const autoSaveTimerRef = useRef(null);
  const didHydrateRef = useRef(false);

  useEffect(() => {
    if (!isOpen || !tracker) return;
    const defaultTpl = getJournalTemplate(entry?.templateId, userTheme);

    if (entry) {
      setColorKeyId(entry.colorKeyId || tracker.colorKey?.[0]?.id || '');
      setNote(entry.note || '');
      setSymptoms(Array.isArray(entry.symptoms) ? entry.symptoms : []);
      setStickers(Array.isArray(entry.stickers) ? entry.stickers : []);
      setTemplateId(entry.templateId || defaultTpl.id);
      setBackgroundColor(entry.backgroundColor || defaultTpl.defaultBg);
      setFontFamily(entry.fontFamily || defaultTpl.defaultFont);
      setTextColor(entry.textColor || defaultTpl.defaultText);
      setTextContent(entry.textContent || '');
      setPlacedStickers(Array.isArray(entry.placedStickers) ? entry.placedStickers : []);
    } else {
      setColorKeyId(tracker.colorKey?.[0]?.id || '');
      setNote('');
      setSymptoms([]);
      setStickers([]);
      setTemplateId(defaultTpl.id);
      setBackgroundColor(defaultTpl.defaultBg);
      setFontFamily(defaultTpl.defaultFont);
      setTextColor(defaultTpl.defaultText);
      setTextContent('');
      setPlacedStickers([]);
    }

    setActiveTab('quick');
    setAutoSaveState('idle');
    setConfirmClear(false);
    setError('');
    didHydrateRef.current = false;
    const markReady = setTimeout(() => {
      didHydrateRef.current = true;
    }, 80);

    return () => {
      clearTimeout(markReady);
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    };
  }, [isOpen, tracker, month, day, entry, userTheme]);

  // Debounced auto-save for sticker positions & template style when editing an existing saved entry
  useEffect(() => {
    if (!isOpen || !entry?._id || !didHydrateRef.current || activeTab !== 'scrapbook') {
      return undefined;
    }

    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    autoSaveTimerRef.current = setTimeout(async () => {
      setAutoSaveState('saving');
      try {
        const res = await api.patchEntryLayout(entry._id, {
          placedStickers,
          templateId,
          backgroundColor,
          fontFamily,
          textColor,
        });
        setAutoSaveState('saved');
        if (onLayoutAutoSaved && res.entry) {
          onLayoutAutoSaved(res.entry);
        }
      } catch {
        setAutoSaveState('error');
      }
    }, 900);

    return () => {
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placedStickers, templateId, backgroundColor, fontFamily, textColor, isOpen, activeTab, entry?._id]);

  // Close modal with Escape key
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape' && document.activeElement?.getAttribute?.('role') !== 'button') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !tracker) return null;

  const selectedColor = tracker.colorKey?.find((c) => c.id === colorKeyId) || tracker.colorKey?.[0];
  const categories = ['All', 'Self-Care', 'Vibes', 'Nature', 'Daily', 'Pets'];
  const visibleStickers =
    stickerFilter === 'All'
      ? STICKER_CATALOG
      : STICKER_CATALOG.filter((s) => s.category === stickerFilter);

  function toggleSymptom(symptom) {
    setSymptoms((prev) =>
      prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom]
    );
  }

  function toggleSticker(id) {
    setStickers((prev) => {
      if (prev.includes(id)) return prev.filter((s) => s !== id);
      if (prev.length >= 6) return prev;
      return [...prev, id];
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selectedColor) {
      setError('Please choose a pixel colour.');
      return;
    }
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    setSaving(true);
    setError('');
    try {
      await onSave({
        trackerId: tracker._id,
        month,
        day,
        colorKeyId: selectedColor.id,
        colorHex: selectedColor.hex,
        colorLabel: selectedColor.label,
        note: note.trim(),
        symptoms: tracker.isPeriodTracker ? symptoms : [],
        stickers,
        templateId,
        backgroundColor,
        fontFamily,
        textColor,
        textContent,
        placedStickers,
      });
      onClose();
    } catch (err) {
      const msg = err.message || 'Could not save entry.';
      setError(msg);
      showError(msg);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!entry?._id) return;
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    setSaving(true);
    setError('');
    try {
      await onDelete(entry._id);
      onClose();
    } catch (err) {
      const msg = err.message || 'Could not delete entry.';
      setError(msg);
      showError(msg);
    } finally {
      setSaving(false);
    }
  }

  const isScrapbook = activeTab === 'scrapbook';
  const hasDiaryContent =
    Boolean(textContent && textContent.replace(/<[^>]+>/g, '').trim()) ||
    placedStickers.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/55 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Journal entry for ${formatDate2027(month, day)}`}
        className={`w-full max-h-[92dvh] overflow-y-auto glass-panel rounded-3xl p-4 sm:p-6 shadow-paper animate-modal-pop transition-all duration-200 ${
          isScrapbook ? 'max-w-5xl' : 'max-w-xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5 border-b border-app-border">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-app-accent mb-1">
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{tracker.name}</span>
              {tracker.isPrivate && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-500 normal-case tracking-normal">
                  <Lock className="w-2.5 h-2.5" /> Private
                </span>
              )}
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-app-text leading-tight">
              {formatDate2027(month, day)}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-xl hover:bg-app-surfaceAlt text-app-muted hover:text-app-text transition shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher: Quick Pixel Log vs. Full Scrapbook Diary */}
        <div className="mt-4 grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-app-surfaceAlt border border-app-border">
          <button
            type="button"
            onClick={() => setActiveTab('quick')}
            className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold transition ${
              !isScrapbook
                ? 'bg-app-surface text-app-text shadow-sm'
                : 'text-app-muted hover:text-app-text'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Quick Log
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('scrapbook')}
            className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold transition ${
              isScrapbook
                ? 'bg-app-surface text-app-text shadow-sm'
                : 'text-app-muted hover:text-app-text'
            }`}
          >
            <BookHeart className="w-3.5 h-3.5 text-app-accent" />
            Scrapbook Diary
            {hasDiaryContent && (
              <span className="w-2 h-2 rounded-full bg-app-accent" aria-label="Has diary content" />
            )}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 pt-4">
          {error && (
            <div role="alert" className="px-3.5 py-2.5 rounded-xl text-sm font-medium bg-red-500/10 text-app-danger border border-red-500/25">
              {error}
            </div>
          )}

          {!isScrapbook ? (
            <>
              {/* Color Selection */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-app-muted mb-2.5">
                  Pick a Pixel Colour
                </label>
                <div className="grid sm:grid-cols-2 gap-2">
                  {(tracker.colorKey || []).map((opt) => {
                    const active = opt.id === colorKeyId;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setColorKeyId(opt.id)}
                        className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl border-2 text-left transition ${
                          active
                            ? 'border-app-text bg-app-surfaceAlt shadow-sm'
                            : 'border-app-border bg-app-surface hover:border-app-accent/60'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-6 h-6 rounded-md border border-black/15 shrink-0"
                            style={{ backgroundColor: opt.hex }}
                          />
                          <span className="text-sm font-semibold text-app-text truncate">
                            {opt.label}
                          </span>
                        </div>
                        {active && <Check className="w-4 h-4 text-app-text shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Conditional Quick-Tag Symptom Chips for Period & Cycle Tracker */}
              {tracker.isPeriodTracker && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-app-muted mb-2">
                    Quick-Tag Symptoms
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {PERIOD_SYMPTOMS.map((symptom) => {
                      const active = symptoms.includes(symptom);
                      return (
                        <button
                          key={symptom}
                          type="button"
                          onClick={() => toggleSymptom(symptom)}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                            active
                              ? 'bg-rose-500 text-white border-rose-500 shadow-sm'
                              : 'bg-app-surfaceAlt text-app-text border-app-border hover:border-rose-400'
                          }`}
                        >
                          {active ? '✓ ' : '+ '}
                          {symptom}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* One-Line Highlight */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-app-muted">
                    One-Line Highlight
                  </label>
                  <span className="text-[11px] text-app-muted flex items-center gap-1">
                    <Lock className="w-3 h-3" /> Hidden on shared links by default
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={220}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={
                    tracker.isPeriodTracker
                      ? 'Write a private self-care note for today'
                      : 'Write a one-line highlight for today'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-app-surfaceAlt border border-app-border text-sm text-app-text placeholder:text-app-muted/60 focus:outline-none focus:ring-2 focus:ring-app-accent/40"
                />
                <div className="text-right text-[10px] text-app-muted mt-1">{note.length} / 220</div>
              </div>

              {/* Quick Grid Charms */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-app-muted flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-app-accent" />
                    Quick Grid Charms ({stickers.length}/6)
                  </label>
                  <span className="text-[11px] text-app-muted capitalize">Style: {stickerStyle}</span>
                </div>

                {stickers.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2.5 p-3 mb-3 rounded-2xl bg-app-surfaceAlt border border-dashed border-app-border">
                    {stickers.map((id) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => toggleSticker(id)}
                        title="Click to remove charm"
                        className="group relative"
                      >
                        <StickerBadge id={id} style={stickerStyle} size="md" />
                        <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-app-text text-app-surface text-[10px] font-bold flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                          ×
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5 mb-2.5">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setStickerFilter(cat)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition ${
                        stickerFilter === cat
                          ? 'bg-app-accent'
                          : 'bg-app-surfaceAlt text-app-muted hover:text-app-text'
                      }`}
                      style={stickerFilter === cat ? { color: 'var(--accent-contrast)' } : undefined}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-40 overflow-y-auto p-2 rounded-2xl bg-app-surface border border-app-border">
                  {visibleStickers.map((s) => {
                    const picked = stickers.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => toggleSticker(s.id)}
                        className={`flex flex-col items-center gap-1 p-1.5 rounded-xl transition ${
                          picked
                            ? 'bg-app-accentSoft ring-2 ring-app-accent'
                            : 'hover:bg-app-surfaceAlt'
                        }`}
                      >
                        <StickerBadge id={s.id} style={stickerStyle} size="sm" />
                        <span className="text-[10px] font-medium text-app-muted truncate w-full text-center">
                          {s.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Shortcut banner to Scrapbook Diary */}
              <button
                type="button"
                onClick={() => setActiveTab('scrapbook')}
                className="w-full p-3 rounded-2xl border border-dashed border-app-accent/45 bg-app-accentSoft/60 hover:bg-app-accentSoft text-xs font-semibold text-app-text flex items-center justify-between gap-2 transition"
              >
                <span className="flex items-center gap-2">
                  <BookHeart className="w-4 h-4 text-app-accent shrink-0" />
                  Want drag-and-drop stickers, templates & rich diary text?
                </span>
                <span className="text-app-accent font-bold shrink-0">Open →</span>
              </button>
            </>
          ) : (
            <JournalEditor
              dateLabel={formatDate2027(month, day)}
              trackerName={tracker.name}
              isPrivate={Boolean(tracker.isPrivate)}
              selectedColor={selectedColor}
              userTheme={userTheme}
              templateId={templateId}
              backgroundColor={backgroundColor}
              fontFamily={fontFamily}
              textColor={textColor}
              textContent={textContent}
              placedStickers={placedStickers}
              onChangeTemplate={setTemplateId}
              onChangeBackgroundColor={setBackgroundColor}
              onChangeFontFamily={setFontFamily}
              onChangeTextColor={setTextColor}
              onChangeTextContent={setTextContent}
              onChangePlacedStickers={setPlacedStickers}
              autoSaveState={autoSaveState}
            />
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-4 border-t border-app-border">
            {entry?._id ? (
              <button
                type="button"
                disabled={saving}
                onClick={handleDelete}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition ${
                  confirmClear
                    ? 'bg-red-500 text-white hover:bg-red-600'
                    : 'text-app-danger hover:bg-red-500/10'
                }`}
              >
                <Trash2 className="w-4 h-4" />
                {confirmClear ? 'Confirm Clear' : 'Clear Day'}
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold border border-app-border bg-app-surface hover:bg-app-surfaceAlt text-app-text transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-app-accent hover:bg-app-accentHover disabled:opacity-60 transition"
                style={{ color: 'var(--accent-contrast)' }}
              >
                {saving ? 'Saving...' : isScrapbook ? 'Save Diary & Pixel' : 'Save Pixel'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

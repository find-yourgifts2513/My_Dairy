import React, { useState, useEffect } from 'react';
import { X, Trash2, Check, Sparkles, Lock, Calendar } from 'lucide-react';
import { formatDate2027 } from '../constants/calendar2027';
import { PERIOD_SYMPTOMS } from '../constants/trackers';
import { STICKER_CATALOG } from '../constants/stickers';
import { StickerBadge } from './Stickers';
import { useToast } from '../context/ToastContext';

export function DayEntryModal({
  isOpen,
  onClose,
  tracker,
  month,
  day,
  entry,
  stickerStyle = 'vinyl',
  onSave,
  onDelete,
}) {
  const { showError } = useToast();
  const [colorKeyId, setColorKeyId] = useState('');
  const [note, setNote] = useState('');
  const [symptoms, setSymptoms] = useState([]);
  const [stickers, setStickers] = useState([]);
  const [stickerFilter, setStickerFilter] = useState('All');
  const [confirmClear, setConfirmClear] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen || !tracker) return;
    if (entry) {
      setColorKeyId(entry.colorKeyId || tracker.colorKey?.[0]?.id || '');
      setNote(entry.note || '');
      setSymptoms(Array.isArray(entry.symptoms) ? entry.symptoms : []);
      setStickers(Array.isArray(entry.stickers) ? entry.stickers : []);
    } else {
      setColorKeyId(tracker.colorKey?.[0]?.id || '');
      setNote('');
      setSymptoms([]);
      setStickers([]);
    }
    setConfirmClear(false);
    setError('');
  }, [isOpen, tracker, month, day, entry]);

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
      if (prev.length >= 6) return prev; // cap at 6 charms per day
      return [...prev, id];
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selectedColor) {
      setError('Please choose a pixel colour.');
      return;
    }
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90dvh] overflow-y-auto glass-panel rounded-3xl p-4 sm:p-7 shadow-paper animate-modal-pop"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-app-border">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-app-accent mb-1">
              <Calendar className="w-3.5 h-3.5" />
              {tracker.name}
              {tracker.isPrivate && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-500 normal-case tracking-normal">
                  <Lock className="w-2.5 h-2.5" /> Private
                </span>
              )}
            </div>
            <h2 className="font-display text-2xl font-bold text-app-text">
              {formatDate2027(month, day)}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-xl hover:bg-app-surfaceAlt text-app-muted hover:text-app-text transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 pt-5">
          {error && (
            <div className="px-3.5 py-2.5 rounded-xl text-sm font-medium bg-red-500/10 text-app-danger border border-red-500/25">
              {error}
            </div>
          )}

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
            <div className="flex items-center justify-between mb-1.5">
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

          {/* Attached Stickers Preview + Picker */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-app-muted flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-app-accent" />
                Digital Stickers & Charms ({stickers.length}/6)
              </label>
              <span className="text-[11px] text-app-muted capitalize">Style: {stickerStyle}</span>
            </div>

            {/* Active Stickers Tray */}
            {stickers.length > 0 && (
              <div className="flex flex-wrap items-center gap-2.5 p-3 mb-3 rounded-2xl bg-app-surfaceAlt border border-dashed border-app-border">
                {stickers.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleSticker(id)}
                    title="Click to remove sticker"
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

            {/* Filter Pills */}
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setStickerFilter(cat)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition ${
                    stickerFilter === cat
                      ? 'bg-app-accent text-white'
                      : 'bg-app-surfaceAlt text-app-muted hover:text-app-text'
                  }`}
                  style={stickerFilter === cat ? { color: 'var(--accent-contrast)' } : undefined}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Sticker Grid */}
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
                {saving ? 'Saving...' : 'Save Pixel'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

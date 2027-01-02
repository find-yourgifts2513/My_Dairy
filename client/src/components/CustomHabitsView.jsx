import React, { useEffect, useMemo, useState } from 'react';
import {
  Sparkles,
  Plus,
  Pencil,
  Archive,
  Trash2,
  Lock,
  Globe,
  Check,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { PixelGrid2027 } from './PixelGrid2027';
import {
  getToday2027LocalDateKey,
  makeDateKey2027,
  parseDateKey2027,
  formatShortDate,
} from '../constants/calendar2027';

const PRESET_HABITS = [
  { name: 'Practice coding', icon: '💻', color: '#6366F1', trackingType: 'duration', target: 45, unit: 'min' },
  { name: 'Learn Korean', icon: '🇰🇷', color: '#EC4899', trackingType: 'duration', target: 20, unit: 'min' },
  { name: 'Read books', icon: '📚', color: '#10B981', trackingType: 'yesno', target: 1, unit: '' },
  { name: 'Meditate', icon: '🧘', color: '#8B5CF6', trackingType: 'duration', target: 10, unit: 'min' },
  { name: 'Practice drawing', icon: '🎨', color: '#F59E0B', trackingType: 'yesno', target: 1, unit: '' },
];

const COLOR_SWATCHES = ['#6B8E6E', '#38BDF8', '#EC4899', '#8B5CF6', '#F59E0B', '#EF4444', '#14B8A6'];

export function CustomHabitsView() {
  const { showSuccess, showError } = useToast();

  const [habits, setHabits] = useState([]);
  const [selectedHabitId, setSelectedHabitId] = useState('');
  const [entries, setEntries] = useState([]);
  const [showArchived, setShowArchived] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  // Create/Edit Habit Form
  const [formOpen, setFormOpen] = useState(false);
  const [editingHabitId, setEditingHabitId] = useState(null);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('✨');
  const [color, setColor] = useState('#6B8E6E');
  const [trackingType, setTrackingType] = useState('yesno');
  const [target, setTarget] = useState('1');
  const [unit, setUnit] = useState('');
  const [isPrivate, setIsPrivate] = useState(true);
  const [startDate, setStartDate] = useState('2027-01-01');

  // Daily entry logger
  const [selectedDate, setSelectedDate] = useState(() => getToday2027LocalDateKey());
  const [entryValue, setEntryValue] = useState('1');
  const [entryNotes, setEntryNotes] = useState('');

  async function loadHabits(keepSelected = true) {
    setLoading(true);
    try {
      const data = await api.getHabits(showArchived);
      const list = data.habits || [];
      setHabits(list);
      if (!keepSelected || !list.some((h) => h._id === selectedHabitId)) {
        setSelectedHabitId(list[0]?._id || '');
      }
    } catch (err) {
      showError(err.message || 'Could not load custom habits.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHabits(false);
  }, [showArchived]);

  const activeHabit = useMemo(
    () => habits.find((h) => h._id === selectedHabitId) || null,
    [habits, selectedHabitId]
  );

  async function loadEntries(habitId) {
    if (!habitId) {
      setEntries([]);
      return;
    }
    try {
      const data = await api.getHabitEntries(habitId);
      setEntries(data.entries || []);
    } catch (err) {
      showError(err.message || 'Could not load habit entries.');
    }
  }

  useEffect(() => {
    loadEntries(selectedHabitId);
  }, [selectedHabitId]);

  useEffect(() => {
    const existing = entries.find((e) => e.date === selectedDate);
    if (existing) {
      setEntryValue(String(existing.value));
      setEntryNotes(existing.notes || '');
    } else {
      setEntryValue(activeHabit?.trackingType === 'yesno' ? '1' : String(activeHabit?.target || 1));
      setEntryNotes('');
    }
  }, [selectedDate, entries, activeHabit]);

  function openNewForm(preset = null) {
    setEditingHabitId(null);
    setName(preset?.name || '');
    setIcon(preset?.icon || '✨');
    setColor(preset?.color || '#6B8E6E');
    setTrackingType(preset?.trackingType || 'yesno');
    setTarget(String(preset?.target ?? 1));
    setUnit(preset?.unit || '');
    setIsPrivate(true);
    setStartDate(getToday2027LocalDateKey());
    setFormOpen(true);
  }

  function openEditForm(habit) {
    setEditingHabitId(habit._id);
    setName(habit.name);
    setIcon(habit.icon || '✨');
    setColor(habit.color || '#6B8E6E');
    setTrackingType(habit.trackingType || 'yesno');
    setTarget(String(habit.target ?? 1));
    setUnit(habit.unit || '');
    setIsPrivate(Boolean(habit.isPrivate));
    setStartDate(habit.startDate || '2027-01-01');
    setFormOpen(true);
  }

  async function handleSaveHabit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        name,
        icon,
        color,
        trackingType,
        target: trackingType === 'yesno' ? 1 : Number(target) || 1,
        unit,
        isPrivate,
        startDate,
      };
      if (editingHabitId) {
        await api.updateHabit(editingHabitId, payload);
        showSuccess('Habit updated!');
      } else {
        const res = await api.createHabit(payload);
        setSelectedHabitId(res.habit._id);
        showSuccess(`Created "${res.habit.name}"!`);
      }
      setFormOpen(false);
      await loadHabits(true);
    } catch (err) {
      showError(err.message || 'Could not save habit.');
    } finally {
      setBusy(false);
    }
  }

  async function handleArchiveToggle(habit) {
    setBusy(true);
    try {
      await api.updateHabit(habit._id, { isArchived: !habit.isArchived });
      showSuccess(habit.isArchived ? 'Habit restored.' : 'Habit archived.');
      await loadHabits(false);
    } catch (err) {
      showError(err.message || 'Could not update habit.');
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteHabit(habit) {
    if (!window.confirm(`Delete "${habit.name}" and all its 2027 entries?`)) return;
    setBusy(true);
    try {
      await api.deleteHabit(habit._id);
      showSuccess('Habit deleted.');
      await loadHabits(false);
    } catch (err) {
      showError(err.message || 'Could not delete habit.');
    } finally {
      setBusy(false);
    }
  }

  async function handleLogDay(e) {
    e.preventDefault();
    if (!activeHabit) return;
    setBusy(true);
    try {
      const res = await api.upsertHabitEntry(activeHabit._id, {
        date: selectedDate,
        value: Number(entryValue) || 0,
        notes: entryNotes,
      });
      await loadEntries(activeHabit._id);
      await loadHabits(true);
      showSuccess(`Logged "${activeHabit.name}" for ${formatShortDate(selectedDate)}.`);
      if (Array.isArray(res.newlyUnlocked) && res.newlyUnlocked.length > 0) {
        res.newlyUnlocked.forEach((a) => showSuccess(`Achievement Unlocked: ${a.title}!`));
      }
    } catch (err) {
      showError(err.message || 'Could not log habit.');
    } finally {
      setBusy(false);
    }
  }

  const pixelGridTracker = useMemo(() => {
    if (!activeHabit) return null;
    const baseHex = activeHabit.color || '#6B8E6E';
    return {
      _id: activeHabit._id,
      name: `${activeHabit.icon} ${activeHabit.name} — 2027`,
      description:
        activeHabit.trackingType === 'yesno'
          ? 'Daily Yes/No check-in grid'
          : `Target: ${activeHabit.target} ${activeHabit.unit}`,
      isPrivate: activeHabit.isPrivate,
      colorKey: [
        { id: 'met', label: 'Goal Met / Done', hex: baseHex },
        { id: 'partial', label: 'Partial Progress', hex: '#CBD5E1' },
      ],
    };
  }, [activeHabit]);

  const pixelGridEntries = useMemo(() => {
    if (!activeHabit) return [];
    const targetVal = activeHabit.trackingType === 'yesno' ? 1 : Math.max(1, activeHabit.target || 1);
    return entries
      .filter((e) => e.value > 0)
      .map((e) => {
        const { month, day } = parseDateKey2027(e.date);
        const met = e.value >= targetVal;
        return {
          dateKey: e.date,
          month,
          day,
          colorKeyId: met ? 'met' : 'partial',
          colorHex: met ? activeHabit.color : '#CBD5E1',
          colorLabel:
            activeHabit.trackingType === 'yesno'
              ? 'Completed'
              : `${e.value} ${activeHabit.unit}`,
        };
      });
  }, [entries, activeHabit]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-app-accentSoft text-app-accent flex items-center justify-center shrink-0">
            <Sparkles className="w-6 h-6" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold text-app-text">Custom Habits</h1>
            <p className="text-xs sm:text-sm text-app-muted">
              Build your own 2027 Year in Pixels grids for coding, reading, languages, or any personal goal.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowArchived((v) => !v)}
            className="px-3 py-2 rounded-xl border border-app-border bg-app-surfaceAlt text-xs font-semibold text-app-text"
          >
            {showArchived ? 'Hide Archived' : 'Show Archived'}
          </button>
          <button
            type="button"
            onClick={() => openNewForm()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-app-accent hover:bg-app-accentHover transition"
            style={{ color: 'var(--accent-contrast)' }}
          >
            <Plus className="w-4 h-4" />
            Create Habit
          </button>
        </div>
      </div>

      {/* Quick Idea Presets */}
      {habits.length === 0 && !loading && !formOpen && (
        <div className="glass-panel rounded-2xl p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-app-text">Quick Start Ideas</h2>
          <p className="text-xs text-app-muted">Click an idea to customize and create your first custom habit grid:</p>
          <div className="flex flex-wrap gap-2">
            {PRESET_HABITS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => openNewForm(p)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-app-border bg-app-surfaceAlt hover:border-app-accent text-xs font-semibold text-app-text transition"
              >
                <span>{p.icon}</span>
                {p.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Create/Edit Modal-like Inline Panel */}
      {formOpen && (
        <form onSubmit={handleSaveHabit} className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-app-text">
              {editingHabitId ? 'Edit Custom Habit' : 'New Custom Habit'}
            </h2>
            <button type="button" onClick={() => setFormOpen(false)} className="text-app-muted">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              maxLength={50}
              placeholder="Habit name (e.g. Learn Korean)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-app-border bg-app-surface text-sm text-app-text"
            />
            <input
              type="text"
              maxLength={12}
              placeholder="Emoji or icon (e.g. 📚)"
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-app-border bg-app-surface text-sm text-app-text"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-app-muted mb-1">Tracking Type</label>
              <select
                value={trackingType}
                onChange={(e) => setTrackingType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-app-border bg-app-surface text-sm text-app-text"
              >
                <option value="yesno">Yes / No</option>
                <option value="count">Count</option>
                <option value="duration">Duration</option>
                <option value="quantity">Quantity</option>
              </select>
            </div>
            {trackingType !== 'yesno' && (
              <>
                <div>
                  <label className="block text-[11px] font-semibold text-app-muted mb-1">Daily Target</label>
                  <input
                    type="number"
                    min={1}
                    max={100000}
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-app-border bg-app-surface text-sm text-app-text"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-app-muted mb-1">Unit</label>
                  <input
                    type="text"
                    maxLength={24}
                    placeholder="min, pages, cups"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-app-border bg-app-surface text-sm text-app-text"
                  />
                </div>
              </>
            )}
            <div>
              <label className="block text-[11px] font-semibold text-app-muted mb-1">Start Date</label>
              <input
                type="date"
                min="2027-01-01"
                max="2027-12-31"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-app-border bg-app-surface text-sm text-app-text"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-app-muted">Pixel Color:</span>
              {COLOR_SWATCHES.map((sw) => (
                <button
                  key={sw}
                  type="button"
                  onClick={() => setColor(sw)}
                  className={`w-6 h-6 rounded-full border-2 ${
                    color === sw ? 'border-app-text scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: sw }}
                />
              ))}
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-7 h-7 rounded cursor-pointer bg-transparent"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-app-text cursor-pointer">
              <input
                type="checkbox"
                checked={isPrivate}
                onChange={(e) => setIsPrivate(e.target.checked)}
                className="rounded"
              />
              Private by default
            </label>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-app-accent"
            style={{ color: 'var(--accent-contrast)' }}
          >
            {editingHabitId ? 'Save Changes' : 'Create Habit'}
          </button>
        </form>
      )}

      {/* Habit Selector Pills */}
      {habits.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {habits.map((h) => {
            const active = h._id === selectedHabitId;
            return (
              <button
                key={h._id}
                type="button"
                onClick={() => setSelectedHabitId(h._id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-semibold border transition ${
                  active
                    ? 'bg-app-accent border-app-accent shadow-sm'
                    : 'bg-app-surface border-app-border text-app-text hover:border-app-accent/60'
                }`}
                style={active ? { color: 'var(--accent-contrast)' } : undefined}
              >
                <span>{h.icon}</span>
                <span>{h.name}</span>
                <span className="opacity-75">({h.completedCount || 0}d)</span>
                {h.isPrivate ? <Lock className="w-3 h-3" /> : <Globe className="w-3 h-3" />}
              </button>
            );
          })}
        </div>
      )}

      {/* Active Habit Logger + Actions + Pixel Grid */}
      {activeHabit && (
        <>
          <div className="glass-panel rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-lg"
                  style={{ backgroundColor: `${activeHabit.color}22` }}
                >
                  {activeHabit.icon}
                </span>
                <div>
                  <h2 className="font-display text-lg font-bold text-app-text">{activeHabit.name}</h2>
                  <p className="text-xs text-app-muted">
                    {activeHabit.completedCount || 0} days logged • Started {formatShortDate(activeHabit.startDate)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEditForm(activeHabit)}
                  className="p-2 rounded-xl border border-app-border text-app-muted hover:text-app-text"
                  title="Edit habit"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleArchiveToggle(activeHabit)}
                  className="p-2 rounded-xl border border-app-border text-app-muted hover:text-app-text"
                  title={activeHabit.isArchived ? 'Restore habit' : 'Archive habit'}
                >
                  <Archive className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteHabit(activeHabit)}
                  className="p-2 rounded-xl border border-app-border text-app-muted hover:text-app-danger"
                  title="Delete habit"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <form onSubmit={handleLogDay} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 pt-2 border-t border-app-border">
              <input
                type="date"
                min="2027-01-01"
                max="2027-12-31"
                value={selectedDate}
                onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                className="px-3 py-2 rounded-xl border border-app-border bg-app-surface text-xs font-semibold text-app-text"
              />
              {activeHabit.trackingType === 'yesno' ? (
                <select
                  value={entryValue}
                  onChange={(e) => setEntryValue(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-app-border bg-app-surface text-xs font-semibold text-app-text"
                >
                  <option value="1">Done ✓</option>
                  <option value="0">Not done</option>
                </select>
              ) : (
                <input
                  type="number"
                  min={0}
                  max={100000}
                  value={entryValue}
                  onChange={(e) => setEntryValue(e.target.value)}
                  placeholder={`Value (${activeHabit.unit || activeHabit.trackingType})`}
                  className="px-3 py-2 rounded-xl border border-app-border bg-app-surface text-xs text-app-text"
                />
              )}
              <input
                type="text"
                maxLength={300}
                placeholder="Optional note..."
                value={entryNotes}
                onChange={(e) => setEntryNotes(e.target.value)}
                className="px-3 py-2 rounded-xl border border-app-border bg-app-surface text-xs text-app-text"
              />
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-app-accent"
                style={{ color: 'var(--accent-contrast)' }}
              >
                <Check className="w-3.5 h-3.5" />
                Save Day
              </button>
            </form>
          </div>

          <PixelGrid2027
            tracker={pixelGridTracker}
            entries={pixelGridEntries}
            onSelectDay={(month, day) => setSelectedDate(makeDateKey2027(month, day))}
          />
        </>
      )}
    </div>
  );
}

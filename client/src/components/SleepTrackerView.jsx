import React, { useEffect, useMemo, useState } from 'react';
import {
  Moon,
  Sun,
  Star,
  Plus,
  Trash2,
  Calendar,
  Sparkles,
  Check,
  TrendingUp,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PixelGrid2027 } from './PixelGrid2027';
import {
  getToday2027LocalDateKey,
  getRecent7Days2027,
  makeDateKey2027,
  parseDateKey2027,
  formatShortDate,
  MONTHS_2027,
} from '../constants/calendar2027';

const SLEEP_COLOR_KEY = [
  { id: 'great', label: 'Rested (8h+)', hex: '#6366F1' },
  { id: 'good', label: 'Good (7–8h)', hex: '#818CF8' },
  { id: 'fair', label: 'Okay (6–7h)', hex: '#A78BFA' },
  { id: 'short', label: 'Short (5–6h)', hex: '#F59E0B' },
  { id: 'poor', label: 'Restless (<5h)', hex: '#F43F5E' },
];

function computeDurationMinutes(bedtime, wakeTime) {
  const b = /^(\d{2}):(\d{2})$/.exec(bedtime || '');
  const w = /^(\d{2}):(\d{2})$/.exec(wakeTime || '');
  if (!b || !w) return 0;
  let diff = Number(w[1]) * 60 + Number(w[2]) - (Number(b[1]) * 60 + Number(b[2]));
  if (diff <= 0) diff += 24 * 60;
  return diff;
}

function formatDuration(mins) {
  if (mins == null) return '—';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${m}m`;
}

function getSleepBucket(durationMinutes) {
  if (durationMinutes >= 480) return SLEEP_COLOR_KEY[0];
  if (durationMinutes >= 420) return SLEEP_COLOR_KEY[1];
  if (durationMinutes >= 360) return SLEEP_COLOR_KEY[2];
  if (durationMinutes >= 300) return SLEEP_COLOR_KEY[3];
  return SLEEP_COLOR_KEY[4];
}

export function SleepTrackerView() {
  const { user, setUser } = useAuth();
  const { showSuccess, showError } = useToast();

  const [selectedDate, setSelectedDate] = useState(() => getToday2027LocalDateKey());
  const [allLogs, setAllLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [bedtime, setBedtime] = useState('23:00');
  const [wakeTime, setWakeTime] = useState('07:00');
  const [quality, setQuality] = useState(4);
  const [selfCareCompleted, setSelfCareCompleted] = useState([]);
  const [notes, setNotes] = useState('');
  const [newSelfCareLabel, setNewSelfCareLabel] = useState('');

  const checklist = user?.selfCareChecklist || [];

  async function loadSleep() {
    setLoading(true);
    try {
      const data = await api.getSleep();
      setAllLogs(data.allLogs || data.logs || []);
    } catch (err) {
      showError(err.message || 'Could not load sleep logs.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSleep();
  }, []);

  // Hydrate form when selectedDate or allLogs changes
  useEffect(() => {
    const existing = allLogs.find((l) => l.date === selectedDate);
    if (existing) {
      setBedtime(existing.bedtime);
      setWakeTime(existing.wakeTime);
      setQuality(existing.quality);
      setSelfCareCompleted(existing.selfCareCompleted || []);
      setNotes(existing.notes || '');
    } else {
      setBedtime('23:00');
      setWakeTime('07:00');
      setQuality(4);
      setSelfCareCompleted([]);
      setNotes('');
    }
  }, [selectedDate, allLogs]);

  const previewDuration = useMemo(
    () => computeDurationMinutes(bedtime, wakeTime),
    [bedtime, wakeTime]
  );

  const weeklyChart = useMemo(() => {
    const days = getRecent7Days2027(selectedDate);
    const byDate = new Map(allLogs.map((l) => [l.date, l]));
    const bars = days.map((d) => {
      const log = byDate.get(d);
      return {
        date: d,
        mins: log ? log.durationMinutes : 0,
        quality: log ? log.quality : 0,
      };
    });
    const logged = bars.filter((b) => b.mins > 0);
    const avgMins = logged.length
      ? Math.round(logged.reduce((s, b) => s + b.mins, 0) / logged.length)
      : null;
    return { bars, avgMins };
  }, [allLogs, selectedDate]);

  const monthlyStats = useMemo(() => {
    const { month } = parseDateKey2027(selectedDate);
    const prefix = `2027-${String(month).padStart(2, '0')}-`;
    const mLogs = allLogs.filter((l) => l.date.startsWith(prefix));
    const avgMins = mLogs.length
      ? Math.round(mLogs.reduce((s, l) => s + l.durationMinutes, 0) / mLogs.length)
      : null;
    const avgQuality = mLogs.length
      ? (mLogs.reduce((s, l) => s + l.quality, 0) / mLogs.length).toFixed(1)
      : null;
    const monthMeta = MONTHS_2027.find((m) => m.index === month);
    return {
      monthName: monthMeta?.full || 'Month',
      nights: mLogs.length,
      avgMins,
      avgQuality,
    };
  }, [allLogs, selectedDate]);

  const pixelGridTracker = useMemo(
    () => ({
      _id: 'sleep-2027',
      name: '2027 Sleep in Pixels',
      description: 'Restorative sleep duration and gentle self-care habits.',
      isPrivate: user?.lifeTrackerPrivacy?.sleep !== false,
      colorKey: SLEEP_COLOR_KEY,
    }),
    [user?.lifeTrackerPrivacy?.sleep]
  );

  const pixelGridEntries = useMemo(
    () =>
      allLogs.map((l) => {
        const { month, day } = parseDateKey2027(l.date);
        const bucket = getSleepBucket(l.durationMinutes);
        return {
          dateKey: l.date,
          month,
          day,
          colorKeyId: bucket.id,
          colorHex: bucket.hex,
          colorLabel: `${formatDuration(l.durationMinutes)} • Quality ${l.quality}/5`,
        };
      }),
    [allLogs]
  );

  function toggleSelfCare(id) {
    setSelfCareCompleted((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleSave(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.upsertSleep({
        date: selectedDate,
        bedtime,
        wakeTime,
        quality,
        selfCareCompleted,
        notes,
      });
      await loadSleep();
      showSuccess(`Sleep log saved for ${formatShortDate(selectedDate)} (${formatDuration(res.log.durationMinutes)}).`);
      if (Array.isArray(res.newlyUnlocked) && res.newlyUnlocked.length > 0) {
        res.newlyUnlocked.forEach((a) => showSuccess(`Achievement Unlocked: ${a.title}!`));
      }
    } catch (err) {
      showError(err.message || 'Could not save sleep log.');
    } finally {
      setBusy(false);
    }
  }

  async function handleAddSelfCareItem(e) {
    e.preventDefault();
    const label = newSelfCareLabel.trim();
    if (!label) return;
    const id = `custom-${Date.now().toString(36)}`;
    const nextList = [...checklist, { id, label, icon: 'sparkles' }];
    setBusy(true);
    try {
      const res = await api.updatePreferences({ selfCareChecklist: nextList });
      setUser(res.user);
      setNewSelfCareLabel('');
      showSuccess(`Added "${label}" to your self-care checklist.`);
    } catch (err) {
      showError(err.message || 'Could not update checklist.');
    } finally {
      setBusy(false);
    }
  }

  async function handleRemoveSelfCareItem(id) {
    const nextList = checklist.filter((item) => item.id !== id);
    setBusy(true);
    try {
      const res = await api.updatePreferences({ selfCareChecklist: nextList });
      setUser(res.user);
      setSelfCareCompleted((prev) => prev.filter((x) => x !== id));
    } catch (err) {
      showError(err.message || 'Could not remove item.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-indigo-500/15 text-indigo-500 flex items-center justify-center shrink-0">
            <Moon className="w-6 h-6" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold text-app-text">Sleep & Self-Care</h1>
            <p className="text-xs sm:text-sm text-app-muted">
              Track overnight rest, sleep quality, and your personal self-care rituals.
            </p>
          </div>
        </div>

        <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-app-surfaceAlt border border-app-border text-xs font-semibold text-app-text">
          <Calendar className="w-3.5 h-3.5 text-app-accent" />
          <input
            type="date"
            min="2027-01-01"
            max="2027-12-31"
            value={selectedDate}
            onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
            className="bg-transparent focus:outline-none text-xs font-semibold"
          />
        </label>
      </div>

      {/* Form & Weekly Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <form onSubmit={handleSave} className="glass-panel rounded-2xl p-5 space-y-4 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-app-text">
              Sleep Log — {formatShortDate(selectedDate)}
            </h2>
            <span className="px-3 py-1 rounded-full bg-indigo-500/15 text-indigo-500 text-xs font-bold">
              Duration: {formatDuration(previewDuration)}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-app-muted mb-1">
                Bedtime
              </label>
              <div className="relative">
                <Moon className="w-4 h-4 text-app-muted absolute left-3 top-2.5" />
                <input
                  type="time"
                  value={bedtime}
                  onChange={(e) => setBedtime(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-app-border bg-app-surface text-sm text-app-text"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-app-muted mb-1">
                Wake-up time
              </label>
              <div className="relative">
                <Sun className="w-4 h-4 text-app-muted absolute left-3 top-2.5" />
                <input
                  type="time"
                  value={wakeTime}
                  onChange={(e) => setWakeTime(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-app-border bg-app-surface text-sm text-app-text"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-app-muted mb-1">
                Sleep Quality ({quality}/5)
              </label>
              <div className="flex items-center gap-1 py-2">
                {[1, 2, 3, 4, 5].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setQuality(q)}
                    className="p-1 transition hover:scale-110"
                    aria-label={`Rate sleep ${q} of 5`}
                  >
                    <Star
                      className={`w-5 h-5 ${
                        q <= quality ? 'text-amber-400 fill-amber-400' : 'text-app-border'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Self-care Checklist */}
          <div className="pt-2 border-t border-app-border space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-app-muted flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-app-accent" />
                Self-Care Checklist (Optional)
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {checklist.map((item) => {
                const checked = selfCareCompleted.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className={`inline-flex items-center gap-1.5 pl-3 pr-2 py-1.5 rounded-xl text-xs font-semibold border transition ${
                      checked
                        ? 'bg-app-accent border-app-accent'
                        : 'bg-app-surfaceAlt border-app-border text-app-text'
                    }`}
                    style={checked ? { color: 'var(--accent-contrast)' } : undefined}
                  >
                    <button
                      type="button"
                      onClick={() => toggleSelfCare(item.id)}
                      className="inline-flex items-center gap-1.5"
                    >
                      {checked && <Check className="w-3 h-3" />}
                      {item.label}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveSelfCareItem(item.id)}
                      className="opacity-60 hover:opacity-100 ml-1"
                      title="Remove from checklist"
                    >
                      ×
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <input
            type="text"
            maxLength={300}
            placeholder="Sleep notes (e.g. vivid dreams, quiet evening)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-app-border bg-app-surface text-sm text-app-text"
          />

          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold bg-app-accent hover:bg-app-accentHover transition"
            style={{ color: 'var(--accent-contrast)' }}
          >
            <Check className="w-4 h-4" />
            Save Sleep & Self-Care
          </button>
        </form>

        {/* Weekly Chart + Monthly Summary + Custom Checklist Adder */}
        <div className="space-y-4">
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-app-text flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-indigo-500" />
                Weekly Sleep
              </h3>
              <span className="text-xs font-semibold text-app-muted">
                Avg: {formatDuration(weeklyChart.avgMins)}
              </span>
            </div>
            <div className="flex items-end gap-2 h-24 pt-2">
              {weeklyChart.bars.map((b) => (
                <div key={b.date} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                  <div
                    title={`${formatShortDate(b.date)}: ${b.mins ? formatDuration(b.mins) : 'No log'}`}
                    className="w-full rounded-t-lg bg-indigo-500/80 transition-all"
                    style={{
                      height: b.mins > 0 ? `${Math.min(100, Math.max(12, Math.round((b.mins / 600) * 100)))}%` : '6%',
                    }}
                  />
                  <span className="text-[10px] text-app-muted">{b.date.slice(8)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5">
            <h3 className="font-display text-base font-bold text-app-text mb-3">
              {monthlyStats.monthName} Sleep Summary
            </h3>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2 rounded-xl bg-app-surfaceAlt border border-app-border">
                <div className="font-display text-lg font-bold text-app-text">{monthlyStats.nights}</div>
                <div className="text-[10px] text-app-muted">Nights</div>
              </div>
              <div className="p-2 rounded-xl bg-app-surfaceAlt border border-app-border">
                <div className="font-display text-lg font-bold text-indigo-500">
                  {formatDuration(monthlyStats.avgMins)}
                </div>
                <div className="text-[10px] text-app-muted">Avg Sleep</div>
              </div>
              <div className="p-2 rounded-xl bg-app-surfaceAlt border border-app-border">
                <div className="font-display text-lg font-bold text-amber-500">
                  {monthlyStats.avgQuality ? `${monthlyStats.avgQuality}/5` : '—'}
                </div>
                <div className="text-[10px] text-app-muted">Avg Quality</div>
              </div>
            </div>
          </div>

          <form onSubmit={handleAddSelfCareItem} className="glass-panel rounded-2xl p-4 flex gap-2">
            <input
              type="text"
              maxLength={40}
              placeholder="Add custom self-care activity..."
              value={newSelfCareLabel}
              onChange={(e) => setNewSelfCareLabel(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl border border-app-border bg-app-surface text-xs text-app-text"
            />
            <button
              type="submit"
              disabled={busy || !newSelfCareLabel.trim()}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-app-accent"
              style={{ color: 'var(--accent-contrast)' }}
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* 2027 Sleep in Pixels */}
      {loading ? (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm text-app-muted">
          Loading sleep pixels...
        </div>
      ) : (
        <PixelGrid2027
          tracker={pixelGridTracker}
          entries={pixelGridEntries}
          onSelectDay={(month, day) => setSelectedDate(makeDateKey2027(month, day))}
        />
      )}
    </div>
  );
}

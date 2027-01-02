import React, { useEffect, useMemo, useState } from 'react';
import {
  Droplets,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Calendar,
  TrendingUp,
  Award,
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

const WATER_COLOR_KEY = [
  { id: 'goal', label: 'Goal Met (100%+)', hex: '#0284C7' },
  { id: 'high', label: 'Almost There (75–99%)', hex: '#38BDF8' },
  { id: 'mid', label: 'Halfway (50–74%)', hex: '#7DD3FC' },
  { id: 'low', label: 'Getting Started (25–49%)', hex: '#BAE6FD' },
  { id: 'tiny', label: 'Sip Logged (<25%)', hex: '#E0F2FE' },
];

function getWaterColorBucket(totalMl, goalMl) {
  const pct = (totalMl / Math.max(1, goalMl)) * 100;
  if (pct >= 100) return WATER_COLOR_KEY[0];
  if (pct >= 75) return WATER_COLOR_KEY[1];
  if (pct >= 50) return WATER_COLOR_KEY[2];
  if (pct >= 25) return WATER_COLOR_KEY[3];
  return WATER_COLOR_KEY[4];
}

export function WaterTrackerView() {
  const { user, setUser } = useAuth();
  const { showSuccess, showError } = useToast();

  const [selectedDate, setSelectedDate] = useState(() => getToday2027LocalDateKey());
  const [logs, setLogs] = useState([]);
  const [dailyTotals, setDailyTotals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [customAmount, setCustomAmount] = useState('');
  const [customNote, setCustomNote] = useState('');

  const [editingGoal, setEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(String(user?.waterGoalMl || 2000));

  const [editingId, setEditingId] = useState(null);
  const [editAmount, setEditAmount] = useState('');
  const [editNote, setEditNote] = useState('');

  const goalMl = Number(user?.waterGoalMl) || 2000;

  async function loadHydration() {
    setLoading(true);
    try {
      const data = await api.getHydration({ limit: 300 });
      setLogs(data.logs || []);
      setDailyTotals(data.dailyTotals || []);
    } catch (err) {
      showError(err.message || 'Could not load hydration data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHydration();
  }, []);

  const todayLogs = useMemo(
    () => logs.filter((l) => l.date === selectedDate),
    [logs, selectedDate]
  );

  const todayTotalMl = useMemo(
    () => todayLogs.reduce((sum, l) => sum + l.amountMl, 0),
    [todayLogs]
  );

  const progressPct = Math.min(100, Math.round((todayTotalMl / Math.max(1, goalMl)) * 100));

  const dailyMap = useMemo(() => {
    const map = new Map();
    for (const d of dailyTotals) {
      map.set(d.date, d);
    }
    return map;
  }, [dailyTotals]);

  const weeklyStats = useMemo(() => {
    const days = getRecent7Days2027(selectedDate);
    let total = 0;
    let goalDays = 0;
    const bars = days.map((d) => {
      const info = dailyMap.get(d);
      const ml = info?.totalMl || 0;
      total += ml;
      if (ml >= goalMl) goalDays += 1;
      return { date: d, ml, pct: Math.min(100, Math.round((ml / goalMl) * 100)) };
    });
    return {
      bars,
      avgMl: days.length ? Math.round(total / days.length) : 0,
      goalDays,
    };
  }, [selectedDate, dailyMap, goalMl]);

  const monthlyStats = useMemo(() => {
    const { month } = parseDateKey2027(selectedDate);
    const prefix = `2027-${String(month).padStart(2, '0')}-`;
    const monthDays = dailyTotals.filter((d) => d.date.startsWith(prefix));
    const totalMl = monthDays.reduce((s, d) => s + d.totalMl, 0);
    const goalDays = monthDays.filter((d) => d.totalMl >= goalMl).length;
    const monthMeta = MONTHS_2027.find((m) => m.index === month);
    return {
      monthName: monthMeta?.full || 'Month',
      loggedDays: monthDays.length,
      goalDays,
      avgMl: monthDays.length ? Math.round(totalMl / monthDays.length) : 0,
    };
  }, [selectedDate, dailyTotals, goalMl]);

  const pixelGridTracker = useMemo(
    () => ({
      _id: 'water-2027',
      name: '2027 Water in Pixels',
      description: `Daily hydration progress relative to your ${goalMl} ml personal goal.`,
      isPrivate: user?.lifeTrackerPrivacy?.water !== false,
      colorKey: WATER_COLOR_KEY,
    }),
    [goalMl, user?.lifeTrackerPrivacy?.water]
  );

  const pixelGridEntries = useMemo(
    () =>
      dailyTotals.map((d) => {
        const { month, day } = parseDateKey2027(d.date);
        const bucket = getWaterColorBucket(d.totalMl, goalMl);
        return {
          dateKey: d.date,
          month,
          day,
          colorKeyId: bucket.id,
          colorHex: bucket.hex,
          colorLabel: `${d.totalMl} ml (${d.percent}%)`,
        };
      }),
    [dailyTotals, goalMl]
  );

  async function handleQuickAdd(amountMl) {
    if (!amountMl || amountMl <= 0) return;
    setBusy(true);
    try {
      const res = await api.addHydration({
        date: selectedDate,
        amountMl,
        note: customNote.trim(),
      });
      setCustomAmount('');
      setCustomNote('');
      await loadHydration();
      showSuccess(`Logged +${amountMl} ml for ${formatShortDate(selectedDate)}`);
      if (Array.isArray(res.newlyUnlocked) && res.newlyUnlocked.length > 0) {
        res.newlyUnlocked.forEach((a) => showSuccess(`Achievement Unlocked: ${a.title}!`));
      }
    } catch (err) {
      showError(err.message || 'Could not log water.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveGoal(e) {
    e.preventDefault();
    const val = Number(goalInput);
    if (!Number.isFinite(val) || val < 250 || val > 10000) {
      showError('Please enter a goal between 250 ml and 10,000 ml.');
      return;
    }
    setBusy(true);
    try {
      const res = await api.updatePreferences({ waterGoalMl: Math.round(val) });
      setUser(res.user);
      setEditingGoal(false);
      showSuccess(`Daily hydration goal updated to ${Math.round(val)} ml.`);
    } catch (err) {
      showError(err.message || 'Could not update goal.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveEdit(id) {
    const val = Number(editAmount);
    if (!Number.isFinite(val) || val < 1 || val > 10000) {
      showError('Amount must be between 1 ml and 10,000 ml.');
      return;
    }
    setBusy(true);
    try {
      await api.updateHydration(id, { amountMl: Math.round(val), note: editNote.trim() });
      setEditingId(null);
      await loadHydration();
      showSuccess('Hydration entry updated.');
    } catch (err) {
      showError(err.message || 'Could not update entry.');
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id) {
    setBusy(true);
    try {
      await api.deleteHydration(id);
      await loadHydration();
      showSuccess('Hydration entry removed.');
    } catch (err) {
      showError(err.message || 'Could not delete entry.');
    } finally {
      setBusy(false);
    }
  }

  const glassFillHeight = Math.max(0, Math.min(100, progressPct));

  return (
    <div className="space-y-6">
      {/* Top Header & Goal */}
      <div className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-sky-500/15 text-sky-500 flex items-center justify-center shrink-0">
            <Droplets className="w-6 h-6" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold text-app-text">Water Intake Tracker</h1>
            <p className="text-xs sm:text-sm text-app-muted">
              Track your daily hydration at your own pace. Personal goals are customizable anytime.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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

          {!editingGoal ? (
            <button
              type="button"
              onClick={() => {
                setGoalInput(String(goalMl));
                setEditingGoal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-app-border bg-app-surfaceAlt hover:border-app-accent text-xs font-semibold text-app-text transition"
            >
              Goal: {goalMl} ml
              <Pencil className="w-3 h-3 text-app-muted" />
            </button>
          ) : (
            <form onSubmit={handleSaveGoal} className="inline-flex items-center gap-1.5">
              <input
                type="number"
                min={250}
                max={10000}
                step={50}
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                className="w-24 px-2.5 py-1.5 rounded-xl border border-app-border bg-app-surface text-xs text-app-text"
              />
              <button
                type="submit"
                disabled={busy}
                className="p-1.5 rounded-lg bg-app-accent text-white"
                style={{ color: 'var(--accent-contrast)' }}
              >
                <Check className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setEditingGoal(false)}
                className="p-1.5 rounded-lg border border-app-border text-app-muted"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Main Glass + Quick Add + Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Animated Water Glass Card */}
        <div className="glass-panel rounded-2xl p-6 flex flex-col items-center justify-center text-center space-y-4">
          <div className="relative w-32 h-44 flex items-center justify-center">
            <svg viewBox="0 0 120 160" className="w-full h-full drop-shadow-sm">
              <defs>
                <clipPath id="waterGlassClip">
                  <path d="M22,16 L98,16 L88,144 C87,149 82,152 77,152 L43,152 C38,152 33,149 32,144 Z" />
                </clipPath>
              </defs>
              {/* Glass background */}
              <path
                d="M22,16 L98,16 L88,144 C87,149 82,152 77,152 L43,152 C38,152 33,149 32,144 Z"
                fill="var(--surface-alt)"
                stroke="var(--border)"
                strokeWidth="3"
              />
              {/* Animated water fill */}
              <g clipPath="url(#waterGlassClip)">
                <rect
                  x="15"
                  y={152 - (136 * glassFillHeight) / 100}
                  width="90"
                  height={(136 * glassFillHeight) / 100 + 10}
                  fill="#38BDF8"
                  fillOpacity="0.85"
                  className="transition-all duration-700 ease-out"
                />
                {glassFillHeight > 0 && (
                  <path
                    d={`M15,${152 - (136 * glassFillHeight) / 100} Q40,${
                      147 - (136 * glassFillHeight) / 100
                    } 60,${152 - (136 * glassFillHeight) / 100} T105,${
                      152 - (136 * glassFillHeight) / 100
                    } L105,160 L15,160 Z`}
                    fill="#0284C7"
                    fillOpacity="0.45"
                    className="transition-all duration-700 ease-out"
                  />
                )}
              </g>
              {/* Glass highlight */}
              <path
                d="M32,26 L38,136"
                stroke="white"
                strokeOpacity="0.45"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div>
            <div className="font-display text-3xl font-bold text-app-text">
              {todayTotalMl} <span className="text-base font-normal text-app-muted">/ {goalMl} ml</span>
            </div>
            <div className="text-xs font-semibold text-sky-500 mt-1">
              {progressPct}% of personal goal for {formatShortDate(selectedDate)}
            </div>
          </div>

          <div className="w-full h-2.5 rounded-full bg-app-surfaceAlt overflow-hidden border border-app-border">
            <div
              className="h-full rounded-full bg-sky-500 transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Quick-add & Custom Input */}
        <div className="glass-panel rounded-2xl p-5 space-y-4 lg:col-span-2">
          <h2 className="font-display text-lg font-bold text-app-text">Quick Log Hydration</h2>

          <div className="grid grid-cols-3 gap-3">
            {[100, 250, 500].map((amt) => (
              <button
                key={amt}
                type="button"
                disabled={busy}
                onClick={() => handleQuickAdd(amt)}
                className="flex flex-col items-center justify-center gap-1 py-3.5 px-3 rounded-2xl border border-app-border bg-app-surfaceAlt hover:border-sky-400 hover:bg-sky-500/10 transition group"
              >
                <span className="inline-flex items-center gap-1 text-sm sm:text-base font-bold text-app-text group-hover:text-sky-500">
                  <Plus className="w-4 h-4" />
                  {amt} ml
                </span>
                <span className="text-[11px] text-app-muted">
                  {amt === 100 ? 'Small sip' : amt === 250 ? '1 glass' : '1 bottle'}
                </span>
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleQuickAdd(Number(customAmount));
            }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2"
          >
            <input
              type="number"
              min={1}
              max={10000}
              placeholder="Custom ml (e.g. 350)"
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-app-border bg-app-surface text-sm text-app-text focus:outline-none focus:border-app-accent"
            />
            <input
              type="text"
              maxLength={140}
              placeholder="Optional note (e.g. herbal tea)"
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-app-border bg-app-surface text-sm text-app-text focus:outline-none focus:border-app-accent"
            />
            <button
              type="submit"
              disabled={busy || !customAmount}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-app-accent hover:bg-app-accentHover transition disabled:opacity-50"
              style={{ color: 'var(--accent-contrast)' }}
            >
              Add Custom
            </button>
          </form>

          {/* Weekly & Monthly Mini Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-app-border">
            <div className="p-3.5 rounded-xl bg-app-surfaceAlt border border-app-border">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-app-muted mb-2">
                <TrendingUp className="w-3.5 h-3.5 text-sky-500" />
                Last 7 Days (Avg {weeklyStats.avgMl} ml/day)
              </div>
              <div className="flex items-end gap-1.5 h-14">
                {weeklyStats.bars.map((b) => (
                  <div key={b.date} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                    <div
                      title={`${formatShortDate(b.date)}: ${b.ml} ml`}
                      className="w-full rounded-t-md bg-sky-500/80 transition-all"
                      style={{ height: `${Math.max(6, b.pct)}%` }}
                    />
                    <span className="text-[9px] text-app-muted">{b.date.slice(8)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-app-surfaceAlt border border-app-border flex flex-col justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-app-muted">
                <Award className="w-3.5 h-3.5 text-app-accent" />
                {monthlyStats.monthName} Summary
              </div>
              <div className="grid grid-cols-3 gap-2 mt-2 text-center">
                <div>
                  <div className="font-display text-lg font-bold text-app-text">
                    {monthlyStats.loggedDays}
                  </div>
                  <div className="text-[10px] text-app-muted">Logged days</div>
                </div>
                <div>
                  <div className="font-display text-lg font-bold text-sky-500">
                    {monthlyStats.goalDays}
                  </div>
                  <div className="text-[10px] text-app-muted">Goal met</div>
                </div>
                <div>
                  <div className="font-display text-lg font-bold text-app-text">
                    {monthlyStats.avgMl}
                  </div>
                  <div className="text-[10px] text-app-muted">Avg ml</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Selected Day History */}
      <div className="glass-panel rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-app-text">
            Hydration History — {formatShortDate(selectedDate)}
          </h2>
          <span className="text-xs text-app-muted">{todayLogs.length} entries</span>
        </div>

        {loading ? (
          <div className="text-sm text-app-muted py-4">Loading hydration logs...</div>
        ) : todayLogs.length === 0 ? (
          <div className="text-sm text-app-muted py-4">
            No water logged on {formatShortDate(selectedDate)} yet. Use the quick-add buttons above!
          </div>
        ) : (
          <div className="divide-y divide-app-border">
            {todayLogs.map((item) => (
              <div key={item._id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                {editingId === item._id ? (
                  <div className="flex flex-wrap items-center gap-2 flex-1">
                    <input
                      type="number"
                      min={1}
                      max={10000}
                      value={editAmount}
                      onChange={(e) => setEditAmount(e.target.value)}
                      className="w-24 px-2.5 py-1.5 rounded-lg border border-app-border bg-app-surface text-xs"
                    />
                    <input
                      type="text"
                      value={editNote}
                      onChange={(e) => setEditNote(e.target.value)}
                      placeholder="Note"
                      className="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-lg border border-app-border bg-app-surface text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveEdit(item._id)}
                      className="p-1.5 rounded-lg bg-app-accent text-white"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="p-1.5 rounded-lg border border-app-border text-app-muted"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-3">
                      <span className="px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-400 text-xs font-bold">
                        +{item.amountMl} ml
                      </span>
                      <span className="text-xs text-app-muted">
                        {item.note || 'Water intake'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(item._id);
                          setEditAmount(String(item.amountMl));
                          setEditNote(item.note || '');
                        }}
                        className="p-1.5 rounded-lg border border-app-border text-app-muted hover:text-app-text"
                        aria-label="Edit entry"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item._id)}
                        className="p-1.5 rounded-lg border border-app-border text-app-muted hover:text-app-danger"
                        aria-label="Delete entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2027 Water in Pixels Grid */}
      <PixelGrid2027
        tracker={pixelGridTracker}
        entries={pixelGridEntries}
        onSelectDay={(month, day) => setSelectedDate(makeDateKey2027(month, day))}
      />
    </div>
  );
}

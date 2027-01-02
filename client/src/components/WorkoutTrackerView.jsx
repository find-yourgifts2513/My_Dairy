import React, { useEffect, useMemo, useState } from 'react';
import {
  Dumbbell,
  Plus,
  Pencil,
  Trash2,
  Calendar,
  Clock,
  Footprints,
  Check,
  X,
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

const WORKOUT_CATEGORIES = [
  'Walking',
  'Running',
  'Gym',
  'Yoga',
  'Dancing',
  'Cycling',
  'Stretching',
  'Sports',
  'Rest Day',
  'Custom Workout',
];

const WORKOUT_COLOR_KEY = [
  { id: 'vigorous', label: 'Vigorous Session', hex: '#E11D48' },
  { id: 'moderate', label: 'Moderate Movement', hex: '#F97316' },
  { id: 'light', label: 'Light / Mindful', hex: '#10B981' },
  { id: 'rest', label: 'Rest & Recovery Day', hex: '#94A3B8' },
];

export function WorkoutTrackerView() {
  const { user, setUser } = useAuth();
  const { showSuccess, showError } = useToast();

  const [selectedDate, setSelectedDate] = useState(() => getToday2027LocalDateKey());
  const [allLogs, setAllLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  // Form state
  const [workoutType, setWorkoutType] = useState('Walking');
  const [customTitle, setCustomTitle] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('30');
  const [steps, setSteps] = useState('');
  const [intensity, setIntensity] = useState('moderate');
  const [notes, setNotes] = useState('');
  const [editingId, setEditingId] = useState(null);

  // Goal edit
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalSessions, setGoalSessions] = useState(String(user?.fitnessGoal?.weeklySessions || 3));
  const [goalMinutes, setGoalMinutes] = useState(String(user?.fitnessGoal?.weeklyMinutes || 150));

  async function loadWorkouts() {
    setLoading(true);
    try {
      const data = await api.getWorkouts({ limit: 300 });
      setAllLogs(data.allLogs || data.logs || []);
    } catch (err) {
      showError(err.message || 'Could not load workout logs.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadWorkouts();
  }, []);

  const weeklySummary = useMemo(() => {
    const days = getRecent7Days2027(selectedDate);
    const daySet = new Set(days);
    const weekLogs = allLogs.filter((l) => daySet.has(l.date));
    const active = weekLogs.filter((l) => l.workoutType !== 'Rest Day');
    const restCount = weekLogs.filter((l) => l.workoutType === 'Rest Day').length;
    const totalMinutes = active.reduce((s, l) => s + (l.durationMinutes || 0), 0);

    const bars = days.map((d) => {
      const mins = allLogs
        .filter((l) => l.date === d && l.workoutType !== 'Rest Day')
        .reduce((s, l) => s + (l.durationMinutes || 0), 0);
      const isRest = allLogs.some((l) => l.date === d && l.workoutType === 'Rest Day');
      return { date: d, mins, isRest };
    });

    return {
      sessions: active.length,
      totalMinutes,
      restCount,
      bars,
    };
  }, [allLogs, selectedDate]);

  const monthlyStats = useMemo(() => {
    const { month } = parseDateKey2027(selectedDate);
    const prefix = `2027-${String(month).padStart(2, '0')}-`;
    const mLogs = allLogs.filter((l) => l.date.startsWith(prefix));
    const active = mLogs.filter((l) => l.workoutType !== 'Rest Day');
    const restDays = mLogs.filter((l) => l.workoutType === 'Rest Day').length;
    const totalMinutes = active.reduce((s, l) => s + (l.durationMinutes || 0), 0);
    const totalSteps = mLogs.reduce((s, l) => s + (l.steps || 0), 0);
    const monthMeta = MONTHS_2027.find((m) => m.index === month);
    return {
      monthName: monthMeta?.full || 'Month',
      sessions: active.length,
      restDays,
      totalMinutes,
      totalSteps,
    };
  }, [allLogs, selectedDate]);

  const pixelGridTracker = useMemo(
    () => ({
      _id: 'workout-2027',
      name: '2027 Workout in Pixels',
      description: 'Every movement session and restorative rest day counts.',
      isPrivate: user?.lifeTrackerPrivacy?.workout !== false,
      colorKey: WORKOUT_COLOR_KEY,
    }),
    [user?.lifeTrackerPrivacy?.workout]
  );

  const pixelGridEntries = useMemo(() => {
    const byDate = new Map();
    for (const log of allLogs) {
      const existing = byDate.get(log.date);
      if (!existing || log.workoutType !== 'Rest Day') {
        byDate.set(log.date, log);
      }
    }
    return Array.from(byDate.values()).map((log) => {
      const { month, day } = parseDateKey2027(log.date);
      const bucketId =
        log.workoutType === 'Rest Day'
          ? 'rest'
          : ['vigorous', 'moderate', 'light'].includes(log.intensity)
          ? log.intensity
          : 'moderate';
      const color = WORKOUT_COLOR_KEY.find((c) => c.id === bucketId) || WORKOUT_COLOR_KEY[1];
      return {
        dateKey: log.date,
        month,
        day,
        colorKeyId: color.id,
        colorHex: color.hex,
        colorLabel:
          log.workoutType === 'Rest Day'
            ? 'Rest & Recovery Day'
            : `${log.customTitle || log.workoutType} (${log.durationMinutes}m)`,
      };
    });
  }, [allLogs]);

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        date: selectedDate,
        workoutType,
        customTitle: workoutType === 'Custom Workout' ? customTitle : '',
        durationMinutes: workoutType === 'Rest Day' ? 0 : Number(durationMinutes || 0),
        steps: steps ? Number(steps) : null,
        intensity: workoutType === 'Rest Day' ? 'rest' : intensity,
        notes,
      };

      if (editingId) {
        await api.updateWorkout(editingId, payload);
        showSuccess('Workout updated!');
      } else {
        const res = await api.addWorkout(payload);
        showSuccess(
          workoutType === 'Rest Day'
            ? 'Rest day logged — recovery matters!'
            : `${workoutType} logged!`
        );
        if (Array.isArray(res.newlyUnlocked) && res.newlyUnlocked.length > 0) {
          res.newlyUnlocked.forEach((a) => showSuccess(`Achievement Unlocked: ${a.title}!`));
        }
      }

      setEditingId(null);
      setCustomTitle('');
      setNotes('');
      setSteps('');
      await loadWorkouts();
    } catch (err) {
      showError(err.message || 'Could not save workout.');
    } finally {
      setBusy(false);
    }
  }

  function startEdit(log) {
    setEditingId(log._id);
    setSelectedDate(log.date);
    setWorkoutType(log.workoutType);
    setCustomTitle(log.customTitle || '');
    setDurationMinutes(String(log.durationMinutes || 0));
    setSteps(log.steps != null ? String(log.steps) : '');
    setIntensity(log.intensity || 'moderate');
    setNotes(log.notes || '');
  }

  async function handleDelete(id) {
    setBusy(true);
    try {
      await api.deleteWorkout(id);
      await loadWorkouts();
      showSuccess('Workout removed.');
    } catch (err) {
      showError(err.message || 'Could not delete workout.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveGoal(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.updatePreferences({
        fitnessGoal: {
          weeklySessions: Number(goalSessions) || 3,
          weeklyMinutes: Number(goalMinutes) || 150,
        },
      });
      setUser(res.user);
      setEditingGoal(false);
      showSuccess('Fitness goals updated!');
    } catch (err) {
      showError(err.message || 'Could not update fitness goals.');
    } finally {
      setBusy(false);
    }
  }

  const targetSessions = user?.fitnessGoal?.weeklySessions || 3;
  const targetMinutes = user?.fitnessGoal?.weeklyMinutes || 150;
  const maxBarMins = Math.max(60, ...weeklySummary.bars.map((b) => b.mins));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0">
            <Dumbbell className="w-6 h-6" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold text-app-text">Workout & Fitness</h1>
            <p className="text-xs sm:text-sm text-app-muted">
              Celebrate movement, walks, sports, and restorative rest days equally.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!editingGoal ? (
            <button
              type="button"
              onClick={() => setEditingGoal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-app-border bg-app-surfaceAlt text-xs font-semibold text-app-text"
            >
              Weekly Goal: {targetSessions}x / {targetMinutes}m
              <Pencil className="w-3 h-3 text-app-muted" />
            </button>
          ) : (
            <form onSubmit={handleSaveGoal} className="inline-flex items-center gap-1.5">
              <input
                type="number"
                min={1}
                max={14}
                value={goalSessions}
                onChange={(e) => setGoalSessions(e.target.value)}
                className="w-14 px-2 py-1 rounded-lg border border-app-border bg-app-surface text-xs"
                title="Weekly sessions"
              />
              <span className="text-xs text-app-muted">x /</span>
              <input
                type="number"
                min={10}
                max={2000}
                value={goalMinutes}
                onChange={(e) => setGoalMinutes(e.target.value)}
                className="w-16 px-2 py-1 rounded-lg border border-app-border bg-app-surface text-xs"
                title="Weekly minutes"
              />
              <button type="submit" className="p-1.5 rounded-lg bg-app-accent text-white">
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

      {/* Log Form + Summaries */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-5 space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-app-text">
              {editingId ? 'Edit Workout' : 'Log Movement or Rest Day'}
            </h2>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-app-surfaceAlt border border-app-border text-xs font-semibold">
              <Calendar className="w-3.5 h-3.5 text-app-accent" />
              <input
                type="date"
                min="2027-01-01"
                max="2027-12-31"
                value={selectedDate}
                onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                className="bg-transparent focus:outline-none text-xs"
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {WORKOUT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setWorkoutType(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                  workoutType === cat
                    ? 'bg-app-accent border-app-accent'
                    : 'bg-app-surfaceAlt border-app-border text-app-text hover:border-app-accent/60'
                }`}
                style={workoutType === cat ? { color: 'var(--accent-contrast)' } : undefined}
              >
                {cat}
              </button>
            ))}
          </div>

          {workoutType === 'Custom Workout' && (
            <input
              type="text"
              maxLength={60}
              required
              placeholder="Custom workout name (e.g. Pilates, Rock Climbing)"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-app-border bg-app-surface text-sm text-app-text"
            />
          )}

          {workoutType !== 'Rest Day' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-app-muted mb-1">
                  Duration (minutes)
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 text-app-muted absolute left-3 top-2.5" />
                  <input
                    type="number"
                    min={1}
                    max={1440}
                    required
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-app-border bg-app-surface text-sm text-app-text"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-app-muted mb-1">
                  Steps (optional)
                </label>
                <div className="relative">
                  <Footprints className="w-4 h-4 text-app-muted absolute left-3 top-2.5" />
                  <input
                    type="number"
                    min={0}
                    max={250000}
                    placeholder="e.g. 6500"
                    value={steps}
                    onChange={(e) => setSteps(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-app-border bg-app-surface text-sm text-app-text"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-app-muted mb-1">
                  Intensity
                </label>
                <select
                  value={intensity}
                  onChange={(e) => setIntensity(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-app-border bg-app-surface text-sm text-app-text"
                >
                  <option value="light">Light</option>
                  <option value="moderate">Moderate</option>
                  <option value="vigorous">Vigorous</option>
                </select>
              </div>
            </div>
          )}

          <input
            type="text"
            maxLength={300}
            placeholder="Personal notes (how did you feel?)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-app-border bg-app-surface text-sm text-app-text"
          />

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold bg-app-accent hover:bg-app-accentHover transition"
              style={{ color: 'var(--accent-contrast)' }}
            >
              <Plus className="w-4 h-4" />
              {editingId ? 'Save Changes' : workoutType === 'Rest Day' ? 'Log Rest Day' : 'Log Workout'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setNotes('');
                }}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold border border-app-border text-app-muted"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Weekly Consistency & Monthly Stats */}
        <div className="space-y-4">
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-app-text flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-rose-500" />
                Weekly Consistency
              </h3>
              <span className="text-xs font-semibold text-app-muted">
                {weeklySummary.sessions}/{targetSessions} sessions
              </span>
            </div>

            <div className="flex items-end gap-2 h-24 pt-2">
              {weeklySummary.bars.map((b) => (
                <div key={b.date} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                  <div
                    title={`${formatShortDate(b.date)}: ${b.isRest ? 'Rest Day' : `${b.mins} min`}`}
                    className={`w-full rounded-t-lg transition-all ${
                      b.isRest && b.mins === 0 ? 'bg-slate-400/50' : 'bg-rose-500/85'
                    }`}
                    style={{
                      height: b.mins > 0 ? `${Math.max(12, Math.round((b.mins / maxBarMins) * 100))}%` : b.isRest ? '22%' : '6%',
                    }}
                  />
                  <span className="text-[10px] text-app-muted">{b.date.slice(8)}</span>
                </div>
              ))}
            </div>
            <div className="text-xs text-app-muted flex justify-between">
              <span>{weeklySummary.totalMinutes} / {targetMinutes} min</span>
              <span>{weeklySummary.restCount} rest day(s)</span>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5">
            <h3 className="font-display text-base font-bold text-app-text mb-3">
              {monthlyStats.monthName} Activity
            </h3>
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-2.5 rounded-xl bg-app-surfaceAlt border border-app-border">
                <div className="font-display text-xl font-bold text-app-text">{monthlyStats.sessions}</div>
                <div className="text-[11px] text-app-muted">Sessions</div>
              </div>
              <div className="p-2.5 rounded-xl bg-app-surfaceAlt border border-app-border">
                <div className="font-display text-xl font-bold text-rose-500">{monthlyStats.totalMinutes}m</div>
                <div className="text-[11px] text-app-muted">Active Mins</div>
              </div>
              <div className="p-2.5 rounded-xl bg-app-surfaceAlt border border-app-border">
                <div className="font-display text-xl font-bold text-app-text">{monthlyStats.restDays}</div>
                <div className="text-[11px] text-app-muted">Rest Days</div>
              </div>
              <div className="p-2.5 rounded-xl bg-app-surfaceAlt border border-app-border">
                <div className="font-display text-xl font-bold text-app-text">
                  {monthlyStats.totalSteps.toLocaleString()}
                </div>
                <div className="text-[11px] text-app-muted">Total Steps</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* History */}
      <div className="glass-panel rounded-2xl p-5 space-y-3">
        <h2 className="font-display text-lg font-bold text-app-text">Workout History</h2>
        {loading ? (
          <div className="text-sm text-app-muted">Loading workouts...</div>
        ) : allLogs.length === 0 ? (
          <div className="text-sm text-app-muted">No workouts logged yet.</div>
        ) : (
          <div className="divide-y divide-app-border">
            {[...allLogs].reverse().slice(0, 20).map((log) => (
              <div key={log._id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs font-semibold text-app-muted w-24">
                    {formatShortDate(log.date)}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400 text-xs font-bold">
                    {log.customTitle || log.workoutType}
                  </span>
                  {log.workoutType !== 'Rest Day' && (
                    <span className="text-xs text-app-text font-medium">
                      {log.durationMinutes} min
                      {log.steps ? ` • ${log.steps.toLocaleString()} steps` : ''}
                    </span>
                  )}
                  {log.notes && <span className="text-xs text-app-muted italic">“{log.notes}”</span>}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => startEdit(log)}
                    className="p-1.5 rounded-lg border border-app-border text-app-muted hover:text-app-text"
                    aria-label="Edit workout"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(log._id)}
                    className="p-1.5 rounded-lg border border-app-border text-app-muted hover:text-app-danger"
                    aria-label="Delete workout"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2027 Workout in Pixels */}
      <PixelGrid2027
        tracker={pixelGridTracker}
        entries={pixelGridEntries}
        onSelectDay={(month, day) => setSelectedDate(makeDateKey2027(month, day))}
      />
    </div>
  );
}

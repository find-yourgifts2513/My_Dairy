import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Heart,
  Droplets,
  Dumbbell,
  Utensils,
  Moon,
  BookOpen,
  Sparkles,
  BookHeart,
  SlidersHorizontal,
  Plus,
  Check,
  ArrowRight,
  Calendar,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  getToday2027LocalDateKey,
  formatDate2027,
  parseDateKey2027,
} from '../constants/calendar2027';

const CARD_OPTIONS = [
  { id: 'mood', label: 'Daily Mood' },
  { id: 'water', label: 'Water Progress' },
  { id: 'workout', label: 'Workout Status' },
  { id: 'food', label: 'Food Summary' },
  { id: 'sleep', label: 'Sleep Duration' },
  { id: 'study', label: 'Study Progress' },
  { id: 'habits', label: 'Custom Habits' },
  { id: 'journal', label: 'Daily Journal' },
];

function ProgressRing({ percent = 0, size = 56, stroke = 5, color = 'var(--accent)' }) {
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const offset = circ - (clamped / 100) * circ;
  return (
    <svg width={size} height={size} className="-rotate-90 shrink-0">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="var(--border)"
        strokeWidth={stroke}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeDasharray={circ}
        strokeDashoffset={offset}
        strokeLinecap="round"
        className="transition-all duration-500"
      />
    </svg>
  );
}

export function DailyDashboardView({ onNavigate }) {
  const { user, setUser } = useAuth();
  const { showSuccess, showError } = useToast();

  const [selectedDate, setSelectedDate] = useState(() => getToday2027LocalDateKey());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [customizing, setCustomizing] = useState(false);

  const visibleCards = user?.dashboardLayout?.visibleCards || CARD_OPTIONS.map((c) => c.id);

  async function loadDashboard() {
    setLoading(true);
    try {
      const res = await api.getLifeDashboard(selectedDate);
      setData(res);
    } catch (err) {
      showError(err.message || 'Could not load daily dashboard.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, [selectedDate]);

  async function toggleCard(cardId) {
    const next = visibleCards.includes(cardId)
      ? visibleCards.filter((c) => c !== cardId)
      : [...visibleCards, cardId];
    try {
      const res = await api.updatePreferences({
        dashboardLayout: { visibleCards: next },
      });
      setUser(res.user);
    } catch (err) {
      showError(err.message || 'Could not update dashboard layout.');
    }
  }

  async function quickAddWater(amountMl) {
    setBusy(true);
    try {
      const res = await api.addHydration({ date: selectedDate, amountMl });
      await loadDashboard();
      showSuccess(`+${amountMl} ml logged!`);
      if (res.newlyUnlocked?.length) {
        res.newlyUnlocked.forEach((a) => showSuccess(`Achievement Unlocked: ${a.title}!`));
      }
    } catch (err) {
      showError(err.message || 'Could not log water.');
    } finally {
      setBusy(false);
    }
  }

  async function quickLogWorkout(workoutType, durationMinutes) {
    setBusy(true);
    try {
      const res = await api.addWorkout({
        date: selectedDate,
        workoutType,
        durationMinutes,
        intensity: workoutType === 'Rest Day' ? 'rest' : 'moderate',
      });
      await loadDashboard();
      showSuccess(`${workoutType} logged!`);
      if (res.newlyUnlocked?.length) {
        res.newlyUnlocked.forEach((a) => showSuccess(`Achievement Unlocked: ${a.title}!`));
      }
    } catch (err) {
      showError(err.message || 'Could not log workout.');
    } finally {
      setBusy(false);
    }
  }

  async function quickToggleHabit(habit) {
    setBusy(true);
    try {
      const currentVal = habit.todayEntry?.value || 0;
      const nextVal = currentVal > 0 ? 0 : habit.trackingType === 'yesno' ? 1 : habit.target || 1;
      const res = await api.upsertHabitEntry(habit._id, {
        date: selectedDate,
        value: nextVal,
      });
      await loadDashboard();
      if (res.newlyUnlocked?.length) {
        res.newlyUnlocked.forEach((a) => showSuccess(`Achievement Unlocked: ${a.title}!`));
      }
    } catch (err) {
      showError(err.message || 'Could not update habit.');
    } finally {
      setBusy(false);
    }
  }

  const { month, day } = parseDateKey2027(selectedDate);
  const show = (id) => visibleCards.includes(id);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-app-accentSoft text-app-accent flex items-center justify-center shrink-0">
            <LayoutDashboard className="w-6 h-6" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold text-app-text">Daily Life Dashboard</h1>
            <p className="text-xs sm:text-sm text-app-muted">{formatDate2027(month, day)}</p>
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
          <button
            type="button"
            onClick={() => setCustomizing((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-app-border bg-app-surfaceAlt hover:border-app-accent text-xs font-semibold text-app-text transition"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Customize Cards
          </button>
        </div>
      </div>

      {/* Customize Cards Panel */}
      {customizing && (
        <div className="glass-panel rounded-2xl p-4 space-y-2.5 animate-modal-pop">
          <div className="text-xs font-bold uppercase tracking-wider text-app-muted">
            Choose Dashboard Cards
          </div>
          <div className="flex flex-wrap gap-2">
            {CARD_OPTIONS.map((c) => {
              const active = visibleCards.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggleCard(c.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                    active
                      ? 'bg-app-accent border-app-accent'
                      : 'bg-app-surfaceAlt border-app-border text-app-muted'
                  }`}
                  style={active ? { color: 'var(--accent-contrast)' } : undefined}
                >
                  {active && <Check className="w-3 h-3" />}
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {loading || !data ? (
        <div className="glass-panel rounded-2xl p-10 text-center text-sm text-app-muted">
          Loading your daily overview...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {/* Water Card */}
          {show('water') && (
            <div className="glass-panel rounded-2xl p-5 shadow-paper flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-500">
                    <Droplets className="w-4 h-4" /> Water
                  </div>
                  <div className="font-display text-2xl font-bold text-app-text mt-1">
                    {data.water.totalMl} <span className="text-sm font-normal text-app-muted">/ {data.water.goalMl} ml</span>
                  </div>
                </div>
                <ProgressRing percent={data.water.percent} color="#0EA5E9" />
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => quickAddWater(250)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 text-xs font-bold hover:bg-sky-500/25 transition"
                  >
                    <Plus className="w-3 h-3" /> 250ml
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => quickAddWater(500)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 text-xs font-bold hover:bg-sky-500/25 transition"
                  >
                    <Plus className="w-3 h-3" /> 500ml
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/water')}
                  className="text-xs font-semibold text-app-accent inline-flex items-center gap-1 hover:underline"
                >
                  Open <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}

          {/* Workout Card */}
          {show('workout') && (
            <div className="glass-panel rounded-2xl p-5 shadow-paper flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-500">
                    <Dumbbell className="w-4 h-4" /> Workout
                  </div>
                  <div className="font-display text-xl font-bold text-app-text mt-1">
                    {data.workouts.sessionsCount > 0
                      ? `${data.workouts.sessionsCount} session (${data.workouts.totalMinutes}m)`
                      : data.workouts.hasRestDay
                      ? 'Rest & Recovery Day'
                      : 'Not logged yet'}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => quickLogWorkout('Walking', 30)}
                    className="px-2.5 py-1.5 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 text-xs font-bold hover:bg-rose-500/25 transition"
                  >
                    +30m Walk
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => quickLogWorkout('Rest Day', 0)}
                    className="px-2.5 py-1.5 rounded-xl bg-app-surfaceAlt border border-app-border text-xs font-semibold text-app-text"
                  >
                    Rest Day
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/fitness')}
                  className="text-xs font-semibold text-app-accent inline-flex items-center gap-1 hover:underline"
                >
                  Open <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}

          {/* Sleep Card */}
          {show('sleep') && (
            <div className="glass-panel rounded-2xl p-5 shadow-paper flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-500">
                  <Moon className="w-4 h-4" /> Sleep & Self-Care
                </div>
                <div className="font-display text-2xl font-bold text-app-text mt-1">
                  {data.sleep
                    ? `${Math.floor(data.sleep.durationMinutes / 60)}h ${data.sleep.durationMinutes % 60}m`
                    : 'Not logged'}
                </div>
                {data.sleep && (
                  <p className="text-xs text-app-muted mt-0.5">
                    {data.sleep.bedtime} → {data.sleep.wakeTime} • Quality {data.sleep.quality}/5
                  </p>
                )}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => onNavigate('/sleep')}
                  className="text-xs font-semibold text-app-accent inline-flex items-center gap-1 hover:underline"
                >
                  Log Sleep <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}

          {/* Food Card */}
          {show('food') && (
            <div className="glass-panel rounded-2xl p-5 shadow-paper flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-500">
                  <Utensils className="w-4 h-4" /> Food & Nutrition
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {data.food.categories.length > 0 ? (
                    data.food.categories.map((c) => (
                      <span
                        key={c}
                        className="px-2 py-0.5 rounded-full bg-app-surfaceAlt border border-app-border text-[11px] font-semibold text-app-text"
                      >
                        {c}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-app-muted">No meals logged today</span>
                  )}
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => onNavigate('/nutrition')}
                  className="text-xs font-semibold text-app-accent inline-flex items-center gap-1 hover:underline"
                >
                  Log Food <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}

          {/* Daily Mood Card */}
          {show('mood') && (
            <div className="glass-panel rounded-2xl p-5 shadow-paper flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-pink-500">
                  <Heart className="w-4 h-4" /> Daily Mood
                </div>
                {data.mood ? (
                  <div className="flex items-center gap-2.5 mt-2">
                    <span
                      className="w-6 h-6 rounded-lg border border-black/10 shrink-0"
                      style={{ backgroundColor: data.mood.colorHex }}
                    />
                    <span className="font-display text-lg font-bold text-app-text">
                      {data.mood.colorLabel}
                    </span>
                  </div>
                ) : (
                  <p className="text-sm text-app-muted mt-2">No mood pixel logged yet.</p>
                )}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => onNavigate('/journal')}
                  className="text-xs font-semibold text-app-accent inline-flex items-center gap-1 hover:underline"
                >
                  Open Grid <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}

          {/* Study Progress Card */}
          {show('study') && (
            <div className="glass-panel rounded-2xl p-5 shadow-paper flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-500">
                  <BookOpen className="w-4 h-4" /> Study / Focus
                </div>
                {data.study ? (
                  <div className="flex items-center gap-2.5 mt-2">
                    <span
                      className="w-6 h-6 rounded-lg border border-black/10 shrink-0"
                      style={{ backgroundColor: data.study.colorHex }}
                    />
                    <span className="font-display text-lg font-bold text-app-text">
                      {data.study.colorLabel}
                    </span>
                  </div>
                ) : (
                  <p className="text-sm text-app-muted mt-2">No study pixel logged yet.</p>
                )}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => onNavigate('/journal')}
                  className="text-xs font-semibold text-app-accent inline-flex items-center gap-1 hover:underline"
                >
                  Open Grid <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}

          {/* Custom Habits Card */}
          {show('habits') && (
            <div className="glass-panel rounded-2xl p-5 shadow-paper flex flex-col justify-between gap-4 md:col-span-2 xl:col-span-2">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-app-accent">
                    <Sparkles className="w-4 h-4" /> Custom Habits
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('/habits')}
                    className="text-xs font-semibold text-app-accent inline-flex items-center gap-1 hover:underline"
                  >
                    Manage <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                {data.habits.length === 0 ? (
                  <p className="text-sm text-app-muted">
                    No custom habits yet. Create one to track coding, reading, or any 2027 goal!
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {data.habits.map((h) => {
                      const done = (h.todayEntry?.value || 0) > 0;
                      return (
                        <button
                          key={h._id}
                          type="button"
                          disabled={busy}
                          onClick={() => quickToggleHabit(h)}
                          className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                            done
                              ? 'bg-app-accent border-app-accent shadow-sm'
                              : 'bg-app-surfaceAlt border-app-border text-app-text hover:border-app-accent'
                          }`}
                          style={done ? { color: 'var(--accent-contrast)' } : undefined}
                        >
                          <span>{h.icon}</span>
                          <span>{h.name}</span>
                          {done && <Check className="w-3.5 h-3.5" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Daily Journal Shortcut */}
          {show('journal') && (
            <div className="glass-panel rounded-2xl p-5 shadow-paper flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-app-accent">
                  <BookHeart className="w-4 h-4" /> Daily Journal
                </div>
                <p className="text-xs sm:text-sm text-app-muted mt-2">
                  {data.journal
                    ? `“${data.journal.excerpt}”`
                    : 'Capture a memory, mood, or decorated scrapbook page for today.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/daily-journal')}
                className="w-full py-2.5 rounded-xl text-xs font-semibold bg-app-accent hover:bg-app-accentHover transition text-center"
                style={{ color: 'var(--accent-contrast)' }}
              >
                Open Daily Journal
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

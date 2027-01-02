import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  Download,
  Share2,
  Droplets,
  Dumbbell,
  Utensils,
  Moon,
  BookOpen,
  Wallet,
  BookHeart,
  Heart,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { MONTHS_2027 } from '../constants/calendar2027';
import { getThemeMeta } from '../constants/themes';

const EXPORT_STAT_OPTIONS = [
  { id: 'mood', label: 'Top Mood' },
  { id: 'hydration', label: 'Hydration Goal Days' },
  { id: 'workout', label: 'Workout Sessions & Minutes' },
  { id: 'food', label: 'Homemade & Fast-Food Days' },
  { id: 'sleep', label: 'Average Sleep' },
  { id: 'study', label: 'Study Hours' },
  { id: 'nospend', label: 'No-Spend Days' },
  { id: 'journal', label: 'Journal Entries' },
];

function formatSleep(mins) {
  if (mins == null) return 'No data logged';
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

export function MonthlyWrappedView() {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();

  const [month, setMonth] = useState(1);
  const [wrapped, setWrapped] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedStats, setSelectedStats] = useState(() =>
    EXPORT_STAT_OPTIONS.map((s) => s.id)
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getMonthlyWrapped(month)
      .then((res) => {
        if (active) setWrapped(res);
      })
      .catch((err) => {
        if (active) showError(err.message || 'Could not load Monthly Wrapped.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [month]);

  function toggleExportStat(id) {
    setSelectedStats((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function buildShareableCards(m) {
    const cards = [];
    if (selectedStats.includes('mood')) {
      cards.push({
        label: 'Top Mood',
        value: m.mostFrequentMood ? m.mostFrequentMood.label : 'No data logged',
      });
    }
    if (selectedStats.includes('hydration')) {
      cards.push({
        label: 'Hydration Goal Met',
        value:
          m.daysMeetingHydrationGoal != null
            ? `${m.daysMeetingHydrationGoal} / ${m.hydrationLoggedDays} days`
            : 'No data logged',
      });
    }
    if (selectedStats.includes('workout')) {
      cards.push({
        label: 'Workouts',
        value:
          m.workoutSessions != null
            ? `${m.workoutSessions} sessions (${m.totalWorkoutMinutes}m)`
            : 'No data logged',
      });
    }
    if (selectedStats.includes('food')) {
      cards.push({
        label: 'Meal Patterns',
        value:
          m.foodLoggedDays > 0
            ? `${m.homemadeMealDays} homemade • ${m.fastFoodDays} fast-food`
            : 'No data logged',
      });
    }
    if (selectedStats.includes('sleep')) {
      cards.push({
        label: 'Avg Sleep',
        value: formatSleep(m.averageSleepMinutes),
      });
    }
    if (selectedStats.includes('study')) {
      cards.push({
        label: 'Study Hours',
        value: m.studyHours != null ? `${m.studyHours} hrs` : 'No data logged',
      });
    }
    if (selectedStats.includes('nospend')) {
      cards.push({
        label: 'No-Spend Days',
        value: m.noSpendDays != null ? `${m.noSpendDays} days` : 'No data logged',
      });
    }
    if (selectedStats.includes('journal')) {
      cards.push({
        label: 'Journal Entries',
        value: `${m.journalEntriesCompleted} days`,
      });
    }
    return cards;
  }

  function handleDownloadPng() {
    if (!wrapped) return;
    const theme = getThemeMeta(user?.theme || 'cozy-cottagecore');
    const c = theme.canvas;
    const cards = buildShareableCards(wrapped.metrics);

    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1280;
    const ctx = canvas.getContext('2d');

    // Background
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Header banner
    ctx.fillStyle = c.accent;
    ctx.fillRect(60, 60, 960, 140);
    ctx.fillStyle = c.surface;
    ctx.font = 'bold 44px sans-serif';
    ctx.fillText(`${wrapped.monthName} 2027 • Life Wrapped`, 96, 128);
    ctx.font = '24px sans-serif';
    ctx.fillText(`${wrapped.displayName}'s Mindful Recap`, 96, 170);

    // Stat cards (2 columns)
    const startY = 240;
    const cardW = 460;
    const cardH = 165;
    const gap = 40;

    cards.forEach((item, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 60 + col * (cardW + gap);
      const y = startY + row * (cardH + 28);

      ctx.fillStyle = c.surface;
      ctx.strokeStyle = c.border;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(x, y, cardW, cardH, 24);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = c.muted;
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText(item.label.toUpperCase(), x + 28, y + 54);

      ctx.fillStyle = c.text;
      ctx.font = 'bold 32px sans-serif';
      ctx.fillText(String(item.value).slice(0, 26), x + 28, y + 114);
    });

    // Footer
    ctx.fillStyle = c.muted;
    ctx.font = '20px sans-serif';
    ctx.fillText('2027 Life in Pixels • Private notes & health data excluded', 60, 1220);

    const link = document.createElement('a');
    link.download = `2027-${wrapped.monthName.toLowerCase()}-wrapped.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    showSuccess('Monthly Wrapped PNG downloaded!');
  }

  async function handleCopySummary() {
    if (!wrapped) return;
    const cards = buildShareableCards(wrapped.metrics);
    const lines = [
      `✨ ${wrapped.monthName} 2027 Life Wrapped`,
      ...cards.map((c) => `• ${c.label}: ${c.value}`),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      showSuccess('Selected Wrapped stats copied to clipboard!');
    } catch {
      showError('Could not copy to clipboard.');
    }
  }

  const m = wrapped?.metrics;

  return (
    <div className="space-y-6">
      {/* Header & Month Selector */}
      <div className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-app-accentSoft text-app-accent flex items-center justify-center shrink-0">
            <Sparkles className="w-6 h-6" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold text-app-text">Monthly Life Wrapped</h1>
            <p className="text-xs sm:text-sm text-app-muted">
              Calculated strictly from your stored 2027 logs. Missing days are never treated as zero.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="px-3.5 py-2 rounded-xl border border-app-border bg-app-surface text-sm font-semibold text-app-text"
          >
            {MONTHS_2027.map((mo) => (
              <option key={mo.index} value={mo.index}>
                {mo.full} 2027
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleCopySummary}
            disabled={!wrapped}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-app-border bg-app-surfaceAlt text-xs font-semibold text-app-text hover:border-app-accent transition"
          >
            <Share2 className="w-3.5 h-3.5" />
            Copy Stats
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={!wrapped}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-app-accent hover:bg-app-accentHover transition"
            style={{ color: 'var(--accent-contrast)' }}
          >
            <Download className="w-3.5 h-3.5" />
            Download PNG
          </button>
        </div>
      </div>

      {/* Privacy Notice */}
      <div className="px-4 py-3 rounded-2xl bg-app-surfaceAlt border border-app-border flex items-center gap-2.5 text-xs text-app-muted">
        <ShieldCheck className="w-4 h-4 text-app-accent shrink-0" />
        <span>
          Privacy-first recap: private journal notes, period/cycle data, symptoms, and sensitive health records are automatically excluded from Wrapped exports.
        </span>
      </div>

      {loading || !m ? (
        <div className="glass-panel rounded-2xl p-12 text-center text-sm text-app-muted">
          Generating your {MONTHS_2027[month - 1]?.full} recap...
        </div>
      ) : (
        <>
          {/* Recap Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="glass-panel rounded-2xl p-5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-pink-500">
                <Heart className="w-4 h-4" /> Top Mood
              </div>
              {m.mostFrequentMood ? (
                <div className="flex items-center gap-2 pt-1">
                  <span
                    className="w-5 h-5 rounded-md border border-black/15"
                    style={{ backgroundColor: m.mostFrequentMood.hex }}
                  />
                  <span className="font-display text-xl font-bold text-app-text">
                    {m.mostFrequentMood.label}
                  </span>
                  <span className="text-xs text-app-muted">({m.mostFrequentMood.count}d)</span>
                </div>
              ) : (
                <div className="text-sm text-app-muted pt-1">No mood data logged</div>
              )}
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-sky-500">
                <Droplets className="w-4 h-4" /> Hydration Goal Days
              </div>
              <div className="font-display text-2xl font-bold text-app-text">
                {m.daysMeetingHydrationGoal != null
                  ? `${m.daysMeetingHydrationGoal} days`
                  : 'No data logged'}
              </div>
              {m.hydrationLoggedDays > 0 && (
                <div className="text-xs text-app-muted">
                  Out of {m.hydrationLoggedDays} logged hydration days
                </div>
              )}
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-rose-500">
                <Dumbbell className="w-4 h-4" /> Workouts & Movement
              </div>
              <div className="font-display text-2xl font-bold text-app-text">
                {m.workoutSessions != null
                  ? `${m.workoutSessions} sessions`
                  : 'No data logged'}
              </div>
              {m.workoutLoggedDays > 0 && (
                <div className="text-xs text-app-muted">
                  {m.totalWorkoutMinutes} active mins • {m.restDays} rest day(s)
                </div>
              )}
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-amber-500">
                <Utensils className="w-4 h-4" /> Food & Meals
              </div>
              <div className="font-display text-xl font-bold text-app-text">
                {m.foodLoggedDays > 0
                  ? `${m.homemadeMealDays} homemade • ${m.fastFoodDays} fast-food`
                  : 'No data logged'}
              </div>
              {m.foodLoggedDays > 0 && (
                <div className="text-xs text-app-muted">
                  {m.fruitVegDays} fruit/veg days across {m.foodLoggedDays} logged days
                </div>
              )}
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-indigo-500">
                <Moon className="w-4 h-4" /> Average Sleep
              </div>
              <div className="font-display text-2xl font-bold text-app-text">
                {formatSleep(m.averageSleepMinutes)}
              </div>
              {m.sleepLoggedDays > 0 && (
                <div className="text-xs text-app-muted">Based on {m.sleepLoggedDays} logged nights</div>
              )}
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-emerald-500">
                <BookOpen className="w-4 h-4" /> Study Hours
              </div>
              <div className="font-display text-2xl font-bold text-app-text">
                {m.studyHours != null ? `${m.studyHours} hrs` : 'No data logged'}
              </div>
              {m.studyLoggedDays > 0 && (
                <div className="text-xs text-app-muted">Across {m.studyLoggedDays} study days</div>
              )}
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-teal-500">
                <Wallet className="w-4 h-4" /> No-Spend Days
              </div>
              <div className="font-display text-2xl font-bold text-app-text">
                {m.noSpendDays != null ? `${m.noSpendDays} days` : 'No data logged'}
              </div>
              {m.noSpendLoggedDays > 0 && (
                <div className="text-xs text-app-muted">Out of {m.noSpendLoggedDays} logged days</div>
              )}
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-app-accent">
                <BookHeart className="w-4 h-4" /> Journal Entries
              </div>
              <div className="font-display text-2xl font-bold text-app-text">
                {m.journalEntriesCompleted} days
              </div>
              <div className="text-xs text-app-muted">Completed in {wrapped.monthName}</div>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-app-accent">
                <Sparkles className="w-4 h-4" /> Custom Habits
              </div>
              {m.customHabitProgress.length === 0 ? (
                <div className="text-sm text-app-muted">No custom habits created</div>
              ) : (
                <div className="space-y-1">
                  {m.customHabitProgress.slice(0, 4).map((h) => (
                    <div key={h.habitId} className="flex justify-between text-xs">
                      <span className="text-app-text font-medium truncate">
                        {h.icon} {h.name}
                      </span>
                      <span className="font-bold text-app-accent">{h.loggedDays}d</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Export Stat Allowlist Picker */}
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-app-muted">
              Choose Statistics to Include in PNG Export / Share
            </div>
            <div className="flex flex-wrap gap-2">
              {EXPORT_STAT_OPTIONS.map((opt) => {
                const active = selectedStats.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleExportStat(opt.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                      active
                        ? 'bg-app-accent border-app-accent'
                        : 'bg-app-surfaceAlt border-app-border text-app-muted'
                    }`}
                    style={active ? { color: 'var(--accent-contrast)' } : undefined}
                  >
                    {active && <Check className="w-3 h-3" />}
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

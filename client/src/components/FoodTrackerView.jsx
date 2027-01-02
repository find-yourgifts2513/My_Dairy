import React, { useEffect, useMemo, useState } from 'react';
import {
  Utensils,
  Plus,
  Pencil,
  Trash2,
  Calendar,
  Sparkles,
  Check,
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

const FOOD_CATEGORIES = [
  'Balanced meals',
  'Homemade meals',
  'Restaurant meals',
  'Fast food',
  'Fruits',
  'Vegetables',
  'Sweets',
  'Sugary drinks',
];

const FOOD_COLOR_KEY = [
  { id: 'homemade', label: 'Homemade / Balanced', hex: '#4ADE80' },
  { id: 'produce', label: 'Fruits & Veggies Focus', hex: '#A3E635' },
  { id: 'dining', label: 'Restaurant / Social', hex: '#FBBF24' },
  { id: 'fastfood', label: 'Fast Food / Convenience', hex: '#FB923C' },
  { id: 'treats', label: 'Sweets / Drinks', hex: '#F472B6' },
];

function getFoodDayBucket(categoriesSet) {
  if (categoriesSet.has('Homemade meals') || categoriesSet.has('Balanced meals')) {
    return FOOD_COLOR_KEY[0];
  }
  if (categoriesSet.has('Fruits') || categoriesSet.has('Vegetables')) {
    return FOOD_COLOR_KEY[1];
  }
  if (categoriesSet.has('Restaurant meals')) return FOOD_COLOR_KEY[2];
  if (categoriesSet.has('Fast food')) return FOOD_COLOR_KEY[3];
  return FOOD_COLOR_KEY[4];
}

export function FoodTrackerView() {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();

  const [selectedDate, setSelectedDate] = useState(() => getToday2027LocalDateKey());
  const [allLogs, setAllLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [selectedCategories, setSelectedCategories] = useState(['Homemade meals']);
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');
  const [editingId, setEditingId] = useState(null);

  async function loadFood() {
    setLoading(true);
    try {
      const data = await api.getFood({ limit: 300 });
      setAllLogs(data.allLogs || data.logs || []);
    } catch (err) {
      showError(err.message || 'Could not load nutrition logs.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFood();
  }, []);

  function toggleCategory(cat) {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  const monthlyStats = useMemo(() => {
    const { month } = parseDateKey2027(selectedDate);
    const prefix = `2027-${String(month).padStart(2, '0')}-`;
    const mLogs = allLogs.filter((l) => l.date.startsWith(prefix));
    const byDate = new Map();
    for (const l of mLogs) {
      if (!byDate.has(l.date)) byDate.set(l.date, new Set());
      for (const c of l.categories || []) byDate.get(l.date).add(c);
    }

    let fastFoodDays = 0;
    let homemadeDays = 0;
    let fruitVegDays = 0;
    for (const cats of byDate.values()) {
      if (cats.has('Fast food')) fastFoodDays += 1;
      if (cats.has('Homemade meals')) homemadeDays += 1;
      if (cats.has('Fruits') || cats.has('Vegetables')) fruitVegDays += 1;
    }

    const monthMeta = MONTHS_2027.find((m) => m.index === month);
    return {
      monthName: monthMeta?.full || 'Month',
      loggedDays: byDate.size,
      fastFoodDays,
      homemadeDays,
      fruitVegDays,
    };
  }, [allLogs, selectedDate]);

  const weeklyInsights = useMemo(() => {
    const days = new Set(getRecent7Days2027(selectedDate));
    const counts = {};
    for (const cat of FOOD_CATEGORIES) counts[cat] = 0;
    for (const l of allLogs) {
      if (!days.has(l.date)) continue;
      for (const c of l.categories || []) {
        counts[c] = (counts[c] || 0) + 1;
      }
    }
    return Object.entries(counts)
      .filter(([, count]) => count > 0)
      .sort((a, b) => b[1] - a[1]);
  }, [allLogs, selectedDate]);

  const pixelGridTracker = useMemo(
    () => ({
      _id: 'food-2027',
      name: '2027 Food in Pixels',
      description: 'Mindful awareness of your daily meals, produce, and treats — zero guilt.',
      isPrivate: user?.lifeTrackerPrivacy?.nutrition !== false,
      colorKey: FOOD_COLOR_KEY,
    }),
    [user?.lifeTrackerPrivacy?.nutrition]
  );

  const pixelGridEntries = useMemo(() => {
    const byDate = new Map();
    for (const l of allLogs) {
      if (!byDate.has(l.date)) byDate.set(l.date, new Set());
      for (const c of l.categories || []) byDate.get(l.date).add(c);
    }
    return Array.from(byDate.entries()).map(([dateKey, cats]) => {
      const { month, day } = parseDateKey2027(dateKey);
      const bucket = getFoodDayBucket(cats);
      return {
        dateKey,
        month,
        day,
        colorKeyId: bucket.id,
        colorHex: bucket.hex,
        colorLabel: Array.from(cats).join(', '),
      };
    });
  }, [allLogs]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (selectedCategories.length === 0) {
      showError('Select at least one food category.');
      return;
    }
    setBusy(true);
    try {
      const payload = {
        date: selectedDate,
        categories: selectedCategories,
        description,
        notes,
      };
      if (editingId) {
        await api.updateFood(editingId, payload);
        showSuccess('Food entry updated.');
      } else {
        const res = await api.addFood(payload);
        showSuccess(`Food log saved for ${formatShortDate(selectedDate)}.`);
        if (Array.isArray(res.newlyUnlocked) && res.newlyUnlocked.length > 0) {
          res.newlyUnlocked.forEach((a) => showSuccess(`Achievement Unlocked: ${a.title}!`));
        }
      }
      setEditingId(null);
      setDescription('');
      setNotes('');
      await loadFood();
    } catch (err) {
      showError(err.message || 'Could not save food log.');
    } finally {
      setBusy(false);
    }
  }

  function startEdit(log) {
    setEditingId(log._id);
    setSelectedDate(log.date);
    setSelectedCategories(log.categories || []);
    setDescription(log.description || '');
    setNotes(log.notes || '');
  }

  async function handleDelete(id) {
    setBusy(true);
    try {
      await api.deleteFood(id);
      await loadFood();
      showSuccess('Food entry removed.');
    } catch (err) {
      showError(err.message || 'Could not delete entry.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
            <Utensils className="w-6 h-6" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold text-app-text">Food & Nutrition</h1>
            <p className="text-xs sm:text-sm text-app-muted">
              A gentle, judgment-free space to notice your eating patterns and nourish your body.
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

      {/* Form + Counters */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-5 space-y-4 lg:col-span-2">
          <h2 className="font-display text-lg font-bold text-app-text">
            {editingId ? 'Edit Meal / Food Log' : 'Log Food Categories'}
          </h2>
          <p className="text-xs text-app-muted">
            Choose all categories that apply to your meal or day:
          </p>

          <div className="flex flex-wrap gap-2">
            {FOOD_CATEGORIES.map((cat) => {
              const active = selectedCategories.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleCategory(cat)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                    active
                      ? 'bg-app-accent border-app-accent'
                      : 'bg-app-surfaceAlt border-app-border text-app-text hover:border-app-accent/60'
                  }`}
                  style={active ? { color: 'var(--accent-contrast)' } : undefined}
                >
                  {active && <Check className="w-3 h-3" />}
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              maxLength={160}
              placeholder="Meal description (optional, e.g. Veggie stir fry)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-app-border bg-app-surface text-sm text-app-text"
            />
            <input
              type="text"
              maxLength={300}
              placeholder="Notes (optional, e.g. felt energized)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-app-border bg-app-surface text-sm text-app-text"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold bg-app-accent hover:bg-app-accentHover transition"
              style={{ color: 'var(--accent-contrast)' }}
            >
              <Plus className="w-4 h-4" />
              {editingId ? 'Save Changes' : 'Save Food Log'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setDescription('');
                  setNotes('');
                }}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold border border-app-border text-app-muted"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Monthly Counters & Weekly Insights */}
        <div className="space-y-4">
          <div className="glass-panel rounded-2xl p-5">
            <h3 className="font-display text-base font-bold text-app-text mb-3">
              {monthlyStats.monthName} Summary
            </h3>
            <div className="grid grid-cols-2 gap-2.5 text-center">
              <div className="p-2.5 rounded-xl bg-app-surfaceAlt border border-app-border">
                <div className="font-display text-xl font-bold text-emerald-500">
                  {monthlyStats.homemadeDays}
                </div>
                <div className="text-[11px] text-app-muted">Homemade meal days</div>
              </div>
              <div className="p-2.5 rounded-xl bg-app-surfaceAlt border border-app-border">
                <div className="font-display text-xl font-bold text-lime-500">
                  {monthlyStats.fruitVegDays}
                </div>
                <div className="text-[11px] text-app-muted">Fruit & Veg days</div>
              </div>
              <div className="p-2.5 rounded-xl bg-app-surfaceAlt border border-app-border">
                <div className="font-display text-xl font-bold text-amber-500">
                  {monthlyStats.fastFoodDays}
                </div>
                <div className="text-[11px] text-app-muted">Fast-food days</div>
              </div>
              <div className="p-2.5 rounded-xl bg-app-surfaceAlt border border-app-border">
                <div className="font-display text-xl font-bold text-app-text">
                  {monthlyStats.loggedDays}
                </div>
                <div className="text-[11px] text-app-muted">Total logged days</div>
              </div>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5 space-y-2.5">
            <h3 className="font-display text-base font-bold text-app-text flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              7-Day Pattern Insights
            </h3>
            {weeklyInsights.length === 0 ? (
              <p className="text-xs text-app-muted">Log meals this week to see your eating patterns.</p>
            ) : (
              <div className="space-y-1.5">
                {weeklyInsights.slice(0, 5).map(([cat, count]) => (
                  <div key={cat} className="flex items-center justify-between text-xs">
                    <span className="text-app-text font-medium">{cat}</span>
                    <span className="px-2 py-0.5 rounded-full bg-app-surfaceAlt border border-app-border font-semibold text-app-muted">
                      {count}x
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* History */}
      <div className="glass-panel rounded-2xl p-5 space-y-3">
        <h2 className="font-display text-lg font-bold text-app-text">Recent Food Logs</h2>
        {loading ? (
          <div className="text-sm text-app-muted">Loading food logs...</div>
        ) : allLogs.length === 0 ? (
          <div className="text-sm text-app-muted">No food logs recorded yet.</div>
        ) : (
          <div className="divide-y divide-app-border">
            {[...allLogs].reverse().slice(0, 20).map((log) => (
              <div key={log._id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-app-muted">
                      {formatShortDate(log.date)}
                    </span>
                    {(log.categories || []).map((c) => (
                      <span
                        key={c}
                        className="px-2 py-0.5 rounded-full bg-app-surfaceAlt border border-app-border text-[11px] font-semibold text-app-text"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                  {(log.description || log.notes) && (
                    <div className="text-xs text-app-muted">
                      {log.description}
                      {log.description && log.notes ? ' — ' : ''}
                      {log.notes}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => startEdit(log)}
                    className="p-1.5 rounded-lg border border-app-border text-app-muted hover:text-app-text"
                    aria-label="Edit food log"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(log._id)}
                    className="p-1.5 rounded-lg border border-app-border text-app-muted hover:text-app-danger"
                    aria-label="Delete food log"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2027 Food in Pixels */}
      <PixelGrid2027
        tracker={pixelGridTracker}
        entries={pixelGridEntries}
        onSelectDay={(month, day) => setSelectedDate(makeDateKey2027(month, day))}
      />
    </div>
  );
}

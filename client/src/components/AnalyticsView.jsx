import React, { useEffect, useState } from 'react';
import { Flame, Trophy, CalendarCheck, Sparkles, MessageSquare, BarChart3 } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';

export function AnalyticsView({ trackers = [], initialTrackerId = '' }) {
  const { showError } = useToast();
  const enabledTrackers = trackers.filter((t) => t.isEnabled);
  const [selectedId, setSelectedId] = useState(initialTrackerId || enabledTrackers[0]?._id || '');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!selectedId && enabledTrackers[0]?._id) {
      setSelectedId(enabledTrackers[0]._id);
    }
  }, [enabledTrackers, selectedId]);

  useEffect(() => {
    if (!selectedId) return;
    let active = true;
    setLoading(true);
    setError('');
    api
      .getAnalytics(selectedId)
      .then((data) => {
        if (active) setStats(data);
      })
      .catch((err) => {
        if (active) {
          const msg = err.message || 'Could not load analytics.';
          setError(msg);
          showError(msg);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedId]);

  const activeTracker = enabledTrackers.find((t) => t._id === selectedId);

  return (
    <div className="space-y-5">
      {/* Tracker Switcher */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="w-10 h-10 rounded-xl bg-app-accentSoft text-app-accent flex items-center justify-center">
            <BarChart3 className="w-5 h-5" />
          </span>
          <div>
            <h2 className="font-display text-2xl font-bold text-app-text">2027 Analytics</h2>
            <p className="text-xs sm:text-sm text-app-muted">
              Live streaks, colour breakdowns, and monthly logging progress.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {enabledTrackers.map((t) => (
            <button
              key={t._id}
              type="button"
              onClick={() => setSelectedId(t._id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                selectedId === t._id
                  ? 'bg-app-accent border-app-accent'
                  : 'bg-app-surfaceAlt border-app-border text-app-text hover:border-app-accent/60'
              }`}
              style={selectedId === t._id ? { color: 'var(--accent-contrast)' } : undefined}
            >
              {t.name}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-xl text-sm font-medium bg-red-500/10 text-app-danger border border-red-500/25">
          {error}
        </div>
      )}

      {loading && (
        <div className="glass-panel rounded-2xl p-10 text-center text-sm text-app-muted">
          Crunching your 2027 pixels...
        </div>
      )}

      {!loading && stats && (
        <>
          {/* Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="glass-panel rounded-2xl p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-app-muted mb-1">
                <CalendarCheck className="w-4 h-4 text-app-accent" />
                Days Logged
              </div>
              <div className="font-display text-3xl font-bold text-app-text">
                {stats.totalLogged}
                <span className="text-sm font-normal text-app-muted"> / 365</span>
              </div>
              <div className="text-xs text-app-muted mt-1">{stats.completionPercent}% of 2027</div>
            </div>

            <div className="glass-panel rounded-2xl p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-app-muted mb-1">
                <Flame className="w-4 h-4 text-amber-500" />
                Current Streak
              </div>
              <div className="font-display text-3xl font-bold text-app-text">
                {stats.currentStreak}
                <span className="text-sm font-normal text-app-muted"> days</span>
              </div>
              <div className="text-xs text-app-muted mt-1">Consecutive pixels logged</div>
            </div>

            <div className="glass-panel rounded-2xl p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-app-muted mb-1">
                <Trophy className="w-4 h-4 text-app-secondary" />
                Longest Streak
              </div>
              <div className="font-display text-3xl font-bold text-app-text">
                {stats.longestStreak}
                <span className="text-sm font-normal text-app-muted"> days</span>
              </div>
              <div className="text-xs text-app-muted mt-1">Best run in 2027</div>
            </div>

            <div className="glass-panel rounded-2xl p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-app-muted mb-1">
                <Sparkles className="w-4 h-4 text-app-accent" />
                Charms & Notes
              </div>
              <div className="font-display text-3xl font-bold text-app-text">
                {stats.stickerCount}
                <span className="text-sm font-normal text-app-muted"> charms</span>
              </div>
              <div className="text-xs text-app-muted mt-1 flex items-center gap-1">
                <MessageSquare className="w-3 h-3" /> {stats.noteCount} highlights written
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-5">
            {/* Colour Breakdown */}
            <div className="glass-panel rounded-2xl p-5 space-y-4">
              <h3 className="font-display text-xl font-bold text-app-text">
                Colour Breakdown {activeTracker ? `— ${activeTracker.name}` : ''}
              </h3>
              <div className="space-y-3">
                {(stats.colorBreakdown || []).map((item) => {
                  const pct = stats.totalLogged > 0 ? Math.round((item.count / stats.totalLogged) * 100) : 0;
                  return (
                    <div key={item.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-3.5 h-3.5 rounded-[4px] border border-black/15"
                            style={{ backgroundColor: item.hex }}
                          />
                          <span className="text-app-text">{item.label}</span>
                        </div>
                        <span className="text-app-muted tabular-nums">
                          {item.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-app-surfaceAlt overflow-hidden border border-app-border/60">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${pct}%`, backgroundColor: item.hex }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Monthly Completion Bar Chart */}
            <div className="glass-panel rounded-2xl p-5">
              <h3 className="font-display text-xl font-bold text-app-text mb-4">
                Monthly Activity (2027)
              </h3>
              <div className="grid grid-cols-12 gap-1 sm:gap-2 items-end h-52 pt-4">
                {(stats.monthly || []).map((m) => (
                  <div key={m.month} className="flex flex-col items-center gap-1.5 h-full justify-end min-w-0">
                    <span className="text-[9px] sm:text-[10px] font-bold text-app-muted tabular-nums">
                      {m.logged > 0 ? m.logged : ''}
                    </span>
                    <div className="w-full flex-1 flex items-end bg-app-surfaceAlt rounded-t-md sm:rounded-t-lg overflow-hidden border border-app-border/60">
                      <div
                        className="w-full bg-app-accent rounded-t-sm sm:rounded-t-md transition-all duration-500"
                        style={{ height: `${Math.max(m.percent, m.logged > 0 ? 8 : 0)}%` }}
                        title={`${m.name}: ${m.logged}/${m.capacity} days (${m.percent}%)`}
                      />
                    </div>
                    <span className="text-[9px] sm:text-[10px] font-bold text-app-muted">
                      <span className="sm:hidden">{m.name[0]}</span>
                      <span className="hidden sm:inline">{m.name}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

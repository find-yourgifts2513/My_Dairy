import React, { useMemo } from 'react';
import { Lock, Droplets, CalendarClock, Activity, HeartHandshake } from 'lucide-react';
import { computeClientCycleSummary } from '../utils/analytics';
import { formatShortDate } from '../constants/calendar2027';

export function CycleSummaryCard({ tracker, entries = [] }) {
  const summary = useMemo(() => computeClientCycleSummary(entries), [entries]);
  const topSymptoms = Object.entries(summary.symptomCounts || {}).sort((a, b) => b[1] - a[1]);

  if (!tracker?.isPeriodTracker) return null;

  return (
    <div className="glass-panel rounded-2xl p-4 sm:p-5 border-rose-500/25">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-rose-500/15 text-rose-500 flex items-center justify-center">
            <Droplets className="w-4 h-4" />
          </span>
          <div>
            <h3 className="font-display text-lg font-bold text-app-text">
              2027 Cycle Summary
            </h3>
            <p className="text-xs text-app-muted">
              Calculated automatically from your logged flow days.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-rose-500/12 text-rose-600 dark:text-rose-400 border border-rose-500/25">
          <Lock className="w-3 h-3" />
          {tracker.isPrivate ? 'Locked Private (Hidden from Friends & Shares)' : 'Privacy Unlocked Manually'}
        </span>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-app-surfaceAlt border border-app-border">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-app-muted mb-1">
            <Activity className="w-3.5 h-3.5 text-rose-500" />
            Average Cycle Length
          </div>
          <div className="font-display text-2xl font-bold text-app-text">
            {summary.averageCycleLength ? `${summary.averageCycleLength} days` : '—'}
          </div>
          <div className="text-[11px] text-app-muted mt-0.5">
            {summary.cyclesDetected < 2
              ? 'Log 2+ cycles to calculate'
              : `From ${summary.cyclesDetected} logged cycles`}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-app-surfaceAlt border border-app-border">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-app-muted mb-1">
            <CalendarClock className="w-3.5 h-3.5 text-rose-500" />
            Last Period Start
          </div>
          <div className="font-display text-2xl font-bold text-app-text">
            {summary.lastPeriodStartDate ? formatShortDate(summary.lastPeriodStartDate) : '—'}
          </div>
          <div className="text-[11px] text-app-muted mt-0.5">
            {summary.estimatedNextStartDate
              ? `Est. next: ${formatShortDate(summary.estimatedNextStartDate)}`
              : 'Estimated once avg is ready'}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-app-surfaceAlt border border-app-border">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-app-muted mb-1">
            <Droplets className="w-3.5 h-3.5 text-rose-500" />
            Flow Days Logged
          </div>
          <div className="font-display text-2xl font-bold text-app-text">
            {summary.totalFlowDays}
          </div>
          <div className="text-[11px] text-app-muted mt-0.5">
            Heavy, Medium & Light/Spotting
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-app-surfaceAlt border border-app-border">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-app-muted mb-1">
            <HeartHandshake className="w-3.5 h-3.5 text-rose-500" />
            Top Symptoms
          </div>
          {topSymptoms.length === 0 ? (
            <div className="text-xs text-app-muted mt-1">
              Tag symptoms inside any day modal.
            </div>
          ) : (
            <div className="flex flex-wrap gap-1 mt-1">
              {topSymptoms.slice(0, 4).map(([name, count]) => (
                <span
                  key={name}
                  className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/15 text-rose-600 dark:text-rose-400"
                >
                  {name} · {count}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

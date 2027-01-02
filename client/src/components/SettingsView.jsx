import React, { useState } from 'react';
import {
  Settings,
  Palette,
  FileText,
  Sparkles,
  Droplets,
  Lock,
  Unlock,
  RotateCcw,
  Check,
  ShieldCheck,
  Mail,
} from 'lucide-react';
import { THEMES, PAPER_TEXTURES, STICKER_STYLES, GENDER_OPTIONS } from '../constants/themes';
import { CORE_TRACKER_OPTIONS } from '../constants/trackers';
import { StickerBadge } from './Stickers';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { SUPPORT_EMAIL } from './Footer';

const LIFE_TRACKER_OPTIONS = [
  { key: 'water', name: 'Water Intake', description: 'Daily hydration glass, custom goals & 2027 pixels' },
  { key: 'workout', name: 'Workout & Fitness', description: 'Sessions, steps, rest days & consistency' },
  { key: 'nutrition', name: 'Food & Nutrition', description: 'Judgment-free meal categories & patterns' },
  { key: 'sleep', name: 'Sleep Tracker', description: 'Bedtime, wake time, overnight duration & quality' },
  { key: 'selfcare', name: 'Self-Care Checklist', description: 'Customizable daily self-care rituals' },
  { key: 'habits', name: 'Custom Habits', description: 'Create your own 2027 habit pixel grids' },
];

export function SettingsView({ onTrackersChanged }) {
  const { user, setUser, trackers, setTrackers } = useAuth();
  const { showSuccess, showError } = useToast();
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const periodTracker = trackers.find((t) => t.isPeriodTracker || t.key === 'period');

  function flash(msg) {
    setToast(msg);
    showSuccess(msg);
    setTimeout(() => setToast(''), 2500);
  }

  function fail(msg) {
    setError(msg);
    showError(msg);
  }

  async function updatePref(payload, message) {
    setBusy(true);
    setError('');
    try {
      const data = await api.updatePreferences(payload);
      setUser(data.user);
      flash(message);
    } catch (err) {
      fail(err.message || 'Could not update setting.');
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleCore(key, nextEnabled) {
    setBusy(true);
    setError('');
    try {
      const data = await api.toggleCoreTracker(key, nextEnabled);
      setTrackers(data.trackers || []);
      if (onTrackersChanged) onTrackersChanged(data.trackers || []);
      flash('Trackers updated!');
    } catch (err) {
      fail(err.message || 'Could not toggle tracker.');
    } finally {
      setBusy(false);
    }
  }

  async function handleTogglePeriod(nextEnabled) {
    setBusy(true);
    setError('');
    try {
      const data = await api.togglePeriodTracker(nextEnabled);
      setTrackers(data.trackers || []);
      if (data.user) setUser(data.user);
      if (onTrackersChanged) onTrackersChanged(data.trackers || []);
      flash(
        nextEnabled
          ? 'Period & Cycle Tracker enabled (locked private by default).'
          : 'Period & Cycle Tracker turned off (your data stays safe).'
      );
    } catch (err) {
      fail(err.message || 'Could not update Period & Cycle Tracker.');
    } finally {
      setBusy(false);
    }
  }

  async function handlePrivacyToggle(tracker) {
    const nextPrivate = !tracker.isPrivate;
    let confirmUnlock = false;

    if (tracker.isPeriodTracker && nextPrivate === false) {
      const ok = window.confirm(
        'Privacy Warning:\n\nYour Period & Cycle Tracker is strictly private by default. Unlocking it will allow it to appear in Friend Circle views or Share Snapshots (if you also opt in there).\n\nAre you sure you want to unlock privacy?'
      );
      if (!ok) return;
      confirmUnlock = true;
    }

    setBusy(true);
    setError('');
    try {
      const data = await api.updateTrackerPrivacy(tracker._id, nextPrivate, confirmUnlock);
      setTrackers((prev) => prev.map((t) => (t._id === tracker._id ? data.tracker : t)));
      if (data.user) setUser(data.user);
      flash(
        nextPrivate
          ? `${tracker.name} is now private.`
          : `${tracker.name} is now unlocked for sharing.`
      );
    } catch (err) {
      fail(err.message || 'Could not change tracker privacy.');
    } finally {
      setBusy(false);
    }
  }

  async function handleRetakeQuiz() {
    if (!window.confirm('Launch the 5-step theme & customization quiz again? Your logged entries will stay intact.')) {
      return;
    }
    setBusy(true);
    try {
      const data = await api.resetOnboarding();
      setUser(data.user);
    } catch (err) {
      fail(err.message || 'Could not reopen onboarding quiz.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-app-accentSoft text-app-accent flex items-center justify-center">
            <Settings className="w-5 h-5" />
          </span>
          <div>
            <h2 className="font-display text-2xl font-bold text-app-text">
              Journal Settings
            </h2>
            <p className="text-xs sm:text-sm text-app-muted">
              Customize your vibe, paper texture, sticker charms, trackers, and privacy locks anytime.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={handleRetakeQuiz}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border border-app-border bg-app-surfaceAlt hover:border-app-accent text-app-text transition"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Re-take Onboarding Quiz
        </button>
      </div>

      {toast && (
        <div className="px-4 py-2.5 rounded-xl bg-app-accentSoft text-app-accent text-xs font-semibold border border-app-accent/30">
          {toast}
        </div>
      )}
      {error && (
        <div className="px-4 py-2.5 rounded-xl bg-red-500/10 text-app-danger text-xs font-semibold border border-red-500/25">
          {error}
        </div>
      )}

      {/* Aesthetic Vibe */}
      <div className="glass-panel rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2 font-display text-xl font-bold text-app-text">
          <Palette className="w-5 h-5 text-app-accent" />
          Aesthetic Vibe
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {THEMES.map((t) => {
            const active = user?.theme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                disabled={busy}
                onClick={() => updatePref({ theme: t.id }, `Switched to ${t.name}!`)}
                className={`p-3.5 rounded-2xl border-2 text-left transition ${
                  active
                    ? 'border-app-accent bg-app-accentSoft'
                    : 'border-app-border bg-app-surface hover:border-app-accent/50'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex -space-x-1">
                    {t.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="w-5 h-5 rounded-full border-2 border-white shadow-sm"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  {active && <Check className="w-4 h-4 text-app-accent" />}
                </div>
                <div className="font-semibold text-sm text-app-text">{t.name}</div>
                <div className="text-[11px] text-app-muted">{t.tagline}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Paper Texture & Stickers */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="glass-panel rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 font-display text-xl font-bold text-app-text">
            <FileText className="w-5 h-5 text-app-accent" />
            Journal Paper Texture
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {PAPER_TEXTURES.map((tex) => {
              const active = user?.paperTexture === tex.id;
              return (
                <button
                  key={tex.id}
                  type="button"
                  disabled={busy}
                  onClick={() => updatePref({ paperTexture: tex.id }, `Paper set to ${tex.name}.`)}
                  className={`p-3 rounded-xl border-2 text-left transition ${
                    active
                      ? 'border-app-accent bg-app-accentSoft'
                      : 'border-app-border bg-app-surface hover:border-app-accent/50'
                  }`}
                >
                  <div className={`h-10 rounded-lg paper-${tex.id} bg-app-bg border border-app-border mb-2`} />
                  <div className="text-xs font-bold text-app-text">{tex.name}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 font-display text-xl font-bold text-app-text">
            <Sparkles className="w-5 h-5 text-app-accent" />
            Charms & Stickers Style
          </div>
          <div className="space-y-2.5">
            {STICKER_STYLES.map((st) => {
              const active = user?.stickerStyle === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  disabled={busy}
                  onClick={() => updatePref({ stickerStyle: st.id }, `Stickers set to ${st.name}.`)}
                  className={`w-full p-3 rounded-xl border-2 flex items-center justify-between gap-3 text-left transition ${
                    active
                      ? 'border-app-accent bg-app-accentSoft'
                      : 'border-app-border bg-app-surface hover:border-app-accent/50'
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold text-app-text">{st.name}</div>
                    <div className="text-[11px] text-app-muted">{st.description}</div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <StickerBadge id="flower" style={st.id} size="sm" />
                    <StickerBadge id="sparkles" style={st.id} size="sm" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Manage Trackers & Strict Privacy */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 font-display text-xl font-bold text-app-text">
          <ShieldCheck className="w-5 h-5 text-app-accent" />
          2027 Trackers & Privacy Locks
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          {CORE_TRACKER_OPTIONS.map((opt) => {
            const tracker = trackers.find((t) => t.key === opt.key);
            const enabled = Boolean(tracker?.isEnabled);
            return (
              <div
                key={opt.key}
                className="p-3.5 rounded-2xl bg-app-surfaceAlt border border-app-border flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-app-text">{opt.name}</div>
                  <div className="text-[11px] text-app-muted truncate">{opt.description}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {tracker && enabled && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handlePrivacyToggle(tracker)}
                      title={tracker.isPrivate ? 'Make public to Friend Circle' : 'Lock private'}
                      className={`p-1.5 rounded-lg border transition ${
                        tracker.isPrivate
                          ? 'bg-rose-500/15 border-rose-500/30 text-rose-500'
                          : 'bg-app-surface border-app-border text-app-accent'
                      }`}
                    >
                      {tracker.isPrivate ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                    </button>
                  )}
                  <input
                    type="checkbox"
                    disabled={busy}
                    checked={enabled}
                    onChange={(e) => handleToggleCore(opt.key, e.target.checked)}
                    className="w-4 h-4 accent-[var(--accent)] cursor-pointer"
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Manual Period & Cycle Tracker Toggle (Always available in Settings!) */}
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-500 flex items-center justify-center shrink-0">
              <Droplets className="w-5 h-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-sm text-app-text">
                  Period & Cycle Tracker (Manual Toggle)
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-600 dark:text-rose-400">
                  <Lock className="w-2.5 h-2.5" />
                  {!periodTracker || periodTracker.isPrivate ? 'PRIVATE BY DEFAULT' : 'UNLOCKED'}
                </span>
              </div>
              <p className="text-xs text-app-muted mt-0.5">
                Always available to toggle on or off here regardless of your Q1 answer. Locked 100% private by default.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {periodTracker?.isEnabled && (
              <button
                type="button"
                disabled={busy}
                onClick={() => handlePrivacyToggle(periodTracker)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-rose-500/35 bg-app-surface text-app-text hover:bg-app-surfaceAlt transition"
              >
                {periodTracker.isPrivate ? (
                  <>
                    <Lock className="w-3.5 h-3.5 text-rose-500" /> Locked Private
                  </>
                ) : (
                  <>
                    <Unlock className="w-3.5 h-3.5 text-amber-500" /> Re-lock Privacy
                  </>
                )}
              </button>
            )}
            <input
              type="checkbox"
              disabled={busy}
              checked={Boolean(periodTracker?.isEnabled)}
              onChange={(e) => handleTogglePeriod(e.target.checked)}
              className="w-5 h-5 accent-rose-500 cursor-pointer"
            />
          </div>
        </div>

        {/* Lifestyle Trackers (Water, Workout, Nutrition, Sleep, Self-Care, Custom Habits) */}
        <div className="pt-3 border-t border-app-border space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-app-muted">
            My Life Trackers (Private by Default)
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {LIFE_TRACKER_OPTIONS.map((opt) => {
              const enabledList = user?.enabledLifeTrackers || [
                'water',
                'workout',
                'nutrition',
                'sleep',
                'selfcare',
                'habits',
              ];
              const isEnabled = enabledList.includes(opt.key);
              const hasPrivacyToggle = ['water', 'workout', 'nutrition', 'sleep'].includes(opt.key);
              const isPrivate = user?.lifeTrackerPrivacy?.[opt.key] !== false;

              return (
                <div
                  key={opt.key}
                  className="p-3.5 rounded-2xl bg-app-surfaceAlt border border-app-border flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-app-text">{opt.name}</div>
                    <div className="text-[11px] text-app-muted truncate">{opt.description}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {hasPrivacyToggle && isEnabled && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          updatePref(
                            {
                              lifeTrackerPrivacy: {
                                [opt.key]: !isPrivate,
                              },
                            },
                            `${opt.name} is now ${!isPrivate ? 'private' : 'shareable'}.`
                          )
                        }
                        title={isPrivate ? 'Private (click to allow sharing)' : 'Shareable (click to lock private)'}
                        className={`p-1.5 rounded-lg border transition ${
                          isPrivate
                            ? 'bg-rose-500/15 border-rose-500/30 text-rose-500'
                            : 'bg-app-surface border-app-border text-app-accent'
                        }`}
                      >
                        {isPrivate ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                      </button>
                    )}
                    <input
                      type="checkbox"
                      disabled={busy}
                      checked={isEnabled}
                      onChange={(e) => {
                        const next = e.target.checked
                          ? [...new Set([...enabledList, opt.key])]
                          : enabledList.filter((k) => k !== opt.key);
                        updatePref({ enabledLifeTrackers: next }, 'Life trackers updated!');
                      }}
                      className="w-4 h-4 accent-[var(--accent)] cursor-pointer"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Profile Gender Update */}
        <div className="pt-2 border-t border-app-border flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-semibold text-app-muted">
            Profile gender (used for onboarding quiz options)
          </div>
          <select
            value={user?.gender || 'prefer-not-to-say'}
            disabled={busy}
            onChange={(e) => updatePref({ gender: e.target.value }, 'Profile updated.')}
            className="px-3 py-2 rounded-xl bg-app-surfaceAlt border border-app-border text-xs font-semibold text-app-text focus:outline-none focus:ring-2 focus:ring-app-accent/40"
          >
            {GENDER_OPTIONS.map((g) => (
              <option key={g.id} value={g.id}>
                {g.label}
              </option>
            ))}
          </select>
        </div>
        {/* Profile Account & Clickable Emails */}
        <div className="pt-3 border-t border-app-border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-app-muted">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>Signed in as:</span>
            {user?.email && (
              <a
                href={`mailto:${user.email}`}
                className="inline-flex items-center gap-1 font-semibold text-app-accent hover:underline break-all"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" />
                {user.email}
              </a>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>Need help?</span>
            <a
              href={`mailto:${SUPPORT_EMAIL}?subject=2027%20Year%20in%20Pixels%20Support`}
              className="font-semibold text-app-accent hover:underline break-all"
            >
              {SUPPORT_EMAIL}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

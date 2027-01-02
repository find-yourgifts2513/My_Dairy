import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Sparkles,
  Lock,
  Heart,
  BookOpen,
  Moon,
  Wallet,
  Droplets,
} from 'lucide-react';
import { THEMES, PAPER_TEXTURES, STICKER_STYLES, GENDER_OPTIONS, getThemeMeta } from '../constants/themes';
import { CORE_TRACKER_OPTIONS, PERIOD_TRACKER_OPTION } from '../constants/trackers';
import { StickerBadge } from './Stickers';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const ICONS = {
  heart: Heart,
  'book-open': BookOpen,
  moon: Moon,
  wallet: Wallet,
  droplets: Droplets,
};

export function OnboardingWizard() {
  const { user, setUser, setTrackers } = useAuth();
  const { showSuccess, showError } = useToast();
  const [step, setStep] = useState(1);
  const [gender, setGender] = useState(user?.gender || '');
  const [theme, setTheme] = useState(user?.theme || 'cozy-cottagecore');
  const [paperTexture, setPaperTexture] = useState(user?.paperTexture || 'dotted-grid');
  const [selectedTrackers, setSelectedTrackers] = useState(['mood', 'study', 'sleep', 'nospend']);
  const [enabledLifeTrackers, setEnabledLifeTrackers] = useState([
    'water',
    'workout',
    'nutrition',
    'sleep',
    'selfcare',
    'habits',
  ]);
  const [enablePeriodTracker, setEnablePeriodTracker] = useState(false);
  const [stickerStyle, setStickerStyle] = useState(user?.stickerStyle || 'vinyl');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Live preview of chosen theme right inside the onboarding quiz!
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.classList.toggle('dark', Boolean(getThemeMeta(theme).dark));
  }, [theme]);

  // Conditional Rule: if user switches away from Female in Q1, turn off Period quiz toggle
  useEffect(() => {
    if (gender !== 'female' && enablePeriodTracker) {
      setEnablePeriodTracker(false);
    }
  }, [gender, enablePeriodTracker]);

  function toggleCoreTracker(key) {
    setSelectedTrackers((prev) => {
      if (prev.includes(key)) {
        if (prev.length === 1 && !enablePeriodTracker) return prev; // keep at least 1
        return prev.filter((k) => k !== key);
      }
      return [...prev, key];
    });
  }

  function canProceed() {
    if (step === 1) return Boolean(gender);
    if (step === 4) return selectedTrackers.length > 0 || enablePeriodTracker;
    return true;
  }

  async function handleFinish() {
    setSaving(true);
    setError('');
    try {
      const data = await api.completeOnboarding({
        gender,
        theme,
        paperTexture,
        stickerStyle,
        selectedTrackers,
        enabledLifeTrackers,
        enablePeriodTracker: gender === 'female' ? enablePeriodTracker : false,
      });
      setUser(data.user);
      setTrackers(data.trackers || []);
      showSuccess('Your 2027 journal is ready!');
    } catch (err) {
      const msg = err.message || 'Could not save your customization.';
      setError(msg);
      showError(msg);
    } finally {
      setSaving(false);
    }
  }

  const totalSteps = 5;
  const stepTitles = [
    'About You',
    'Aesthetic Vibe',
    'Journal Paper Texture',
    '2027 Trackers to Enable',
    'Charms & Stickers Style',
  ];

  return (
    <div className={`min-h-screen paper-${paperTexture} flex items-center justify-center px-4 py-8 transition-all duration-300`}>
      <div className="w-full max-w-3xl glass-panel rounded-3xl p-6 sm:p-10 shadow-paper animate-modal-pop">
        {/* Progress Header */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-app-accent">
            <Sparkles className="w-4 h-4" />
            Step {step} of {totalSteps}
          </div>
          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalSteps }, (_, idx) => {
              const s = idx + 1;
              return (
                <span
                  key={s}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    s === step
                      ? 'w-8 bg-app-accent'
                      : s < step
                      ? 'w-3 bg-app-accent/60'
                      : 'w-3 bg-app-border'
                  }`}
                />
              );
            })}
          </div>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-bold text-app-text mb-2">
          {step === 1 && `Welcome, ${user?.displayName || 'friend'}!`}
          {step === 2 && 'Pick your Aesthetic Vibe'}
          {step === 3 && 'Choose your Journal Paper'}
          {step === 4 && 'Which 2027 trackers do you want?'}
          {step === 5 && 'Select your Charms & Stickers'}
        </h1>
        <p className="text-sm text-app-muted mb-7">
          {step === 1 && 'Q1 — About You: This helps personalize optional wellness trackers.'}
          {step === 2 && 'Q2 — Watch your journal transform instantly! You can switch anytime in Settings.'}
          {step === 3 && 'Q3 — Set the background stationery texture for all your pages.'}
          {step === 4 && 'Q4 — Multi-select the pixel grids you want ready in your 2027 diary.'}
          {step === 5 && 'Q5 — Choose how stickers and self-care charms appear on your day entries.'}
        </p>

        {error && (
          <div className="mb-5 px-4 py-3 rounded-xl text-sm font-medium bg-red-500/10 text-app-danger border border-red-500/25">
            {error}
          </div>
        )}

        {/* Step Content */}
        <div className="min-h-[260px]">
          {/* Q1: Gender */}
          {step === 1 && (
            <div className="grid sm:grid-cols-2 gap-3.5">
              {GENDER_OPTIONS.map((opt) => {
                const active = gender === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setGender(opt.id)}
                    className={`p-5 rounded-2xl border-2 text-left transition flex items-center justify-between ${
                      active
                        ? 'border-app-accent bg-app-accentSoft shadow-sm'
                        : 'border-app-border bg-app-surface hover:border-app-accent/50'
                    }`}
                  >
                    <span className="font-semibold text-base text-app-text">{opt.label}</span>
                    <span
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        active ? 'bg-app-accent border-app-accent' : 'border-app-border'
                      }`}
                      style={active ? { color: 'var(--accent-contrast)' } : undefined}
                    >
                      {active && <Check className="w-3.5 h-3.5" />}
                    </span>
                  </button>
                );
              })}
              <p className="sm:col-span-2 text-xs text-app-muted pt-2 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 shrink-0 text-app-accent" />
                Stored privately on your account. You can always enable or disable optional trackers later in Settings.
              </p>
            </div>
          )}

          {/* Q2: Aesthetic Vibe */}
          {step === 2 && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {THEMES.map((t) => {
                const active = theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTheme(t.id)}
                    className={`p-4 rounded-2xl border-2 text-left transition ${
                      active
                        ? 'border-app-accent bg-app-accentSoft shadow-sm'
                        : 'border-app-border bg-app-surface hover:border-app-accent/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex -space-x-1">
                        {t.swatches.map((hex) => (
                          <span
                            key={hex}
                            className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      {active && (
                        <span className="w-5 h-5 rounded-full bg-app-accent flex items-center justify-center" style={{ color: 'var(--accent-contrast)' }}>
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    <div className="font-semibold text-sm text-app-text">{t.name}</div>
                    <div className="text-xs text-app-muted mt-0.5 leading-snug">{t.tagline}</div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Q3: Paper Texture */}
          {step === 3 && (
            <div className="grid sm:grid-cols-2 gap-4">
              {PAPER_TEXTURES.map((tex) => {
                const active = paperTexture === tex.id;
                return (
                  <button
                    key={tex.id}
                    type="button"
                    onClick={() => setPaperTexture(tex.id)}
                    className={`rounded-2xl border-2 overflow-hidden text-left transition ${
                      active
                        ? 'border-app-accent shadow-sm ring-2 ring-app-accent/20'
                        : 'border-app-border hover:border-app-accent/50'
                    }`}
                  >
                    <div className={`h-24 paper-${tex.id} bg-app-bg border-b border-app-border flex items-end justify-end p-3`}>
                      {active && (
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-app-accent" style={{ color: 'var(--accent-contrast)' }}>
                          Selected
                        </span>
                      )}
                    </div>
                    <div className="p-3.5 bg-app-surface">
                      <div className="font-semibold text-sm text-app-text">{tex.name}</div>
                      <div className="text-xs text-app-muted mt-0.5">{tex.description}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Q4: 2027 Trackers (Conditional Period Tracker ONLY if Female in Q1) */}
          {step === 4 && (
            <div className="space-y-3.5">
              <div className="grid sm:grid-cols-2 gap-3.5">
                {CORE_TRACKER_OPTIONS.map((item) => {
                  const Icon = ICONS[item.icon] || Heart;
                  const active = selectedTrackers.includes(item.key);
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => toggleCoreTracker(item.key)}
                      className={`p-4 rounded-2xl border-2 text-left transition flex flex-col justify-between ${
                        active
                          ? 'border-app-accent bg-app-accentSoft shadow-sm'
                          : 'border-app-border bg-app-surface hover:border-app-accent/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2.5">
                          <span className="w-9 h-9 rounded-xl bg-app-surface border border-app-border flex items-center justify-center text-app-accent">
                            <Icon className="w-4 h-4" />
                          </span>
                          <span className="font-semibold text-sm text-app-text">{item.name}</span>
                        </div>
                        <span
                          className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 mt-1 ${
                            active ? 'bg-app-accent border-app-accent' : 'border-app-border'
                          }`}
                          style={active ? { color: 'var(--accent-contrast)' } : undefined}
                        >
                          {active && <Check className="w-3.5 h-3.5" />}
                        </span>
                      </div>
                      <p className="text-xs text-app-muted leading-snug mb-3">{item.description}</p>
                      <div className="flex items-center gap-1.5">
                        {item.swatches.map((hex) => (
                          <span key={hex} className="w-4 h-4 rounded-[4px] border border-black/10" style={{ backgroundColor: hex }} />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* CONDITIONAL RULE: Only displayed if Q1 gender === 'female' */}
              {gender === 'female' && (
                <button
                  type="button"
                  onClick={() => setEnablePeriodTracker((v) => !v)}
                  className={`w-full p-4 rounded-2xl border-2 text-left transition flex items-start justify-between gap-4 ${
                    enablePeriodTracker
                      ? 'border-rose-400 bg-rose-500/10 shadow-sm'
                      : 'border-app-border bg-app-surface hover:border-rose-400/60'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0">
                      <Droplets className="w-5 h-5" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm text-app-text">{PERIOD_TRACKER_OPTION.name}</span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-600 dark:text-rose-400">
                          <Lock className="w-2.5 h-2.5" /> 100% PRIVATE BY DEFAULT
                        </span>
                      </div>
                      <p className="text-xs text-app-muted mt-1 leading-snug">
                        {PERIOD_TRACKER_OPTION.description}
                      </p>
                      <div className="flex items-center gap-1.5 mt-2">
                        {PERIOD_TRACKER_OPTION.swatches.map((hex) => (
                          <span key={hex} className="w-4 h-4 rounded-[4px] border border-black/10" style={{ backgroundColor: hex }} />
                        ))}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 mt-1 ${
                      enablePeriodTracker ? 'bg-rose-500 border-rose-500 text-white' : 'border-app-border'
                    }`}
                  >
                    {enablePeriodTracker && <Check className="w-3.5 h-3.5" />}
                  </span>
                </button>
              )}

              {/* Optional Lifestyle Trackers (Water, Workout, Nutrition, Sleep, Self-Care, Habits) */}
              <div className="pt-2 border-t border-app-border space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-app-muted">
                  My Life Trackers (Private by default)
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    { key: 'water', label: 'Water Intake' },
                    { key: 'workout', label: 'Workout & Fitness' },
                    { key: 'nutrition', label: 'Food & Nutrition' },
                    { key: 'sleep', label: 'Sleep Tracker' },
                    { key: 'selfcare', label: 'Self-Care' },
                    { key: 'habits', label: 'Custom Habits' },
                  ].map((lt) => {
                    const active = enabledLifeTrackers.includes(lt.key);
                    return (
                      <button
                        key={lt.key}
                        type="button"
                        onClick={() =>
                          setEnabledLifeTrackers((prev) =>
                            prev.includes(lt.key)
                              ? prev.filter((k) => k !== lt.key)
                              : [...prev, lt.key]
                          )
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                          active
                            ? 'bg-app-accent border-app-accent'
                            : 'bg-app-surfaceAlt border-app-border text-app-muted'
                        }`}
                        style={active ? { color: 'var(--accent-contrast)' } : undefined}
                      >
                        {active && <Check className="w-3 h-3" />}
                        {lt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <p className="text-xs text-app-muted flex items-center gap-1.5 pt-1">
                <Lock className="w-3.5 h-3.5 text-app-accent shrink-0" />
                You can toggle any tracker (including a manual Period & Cycle toggle) anytime inside Settings.
              </p>
            </div>
          )}

          {/* Q5: Stickers Style */}
          {step === 5 && (
            <div className="grid sm:grid-cols-3 gap-4">
              {STICKER_STYLES.map((st) => {
                const active = stickerStyle === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setStickerStyle(st.id)}
                    className={`p-5 rounded-2xl border-2 text-center transition flex flex-col items-center gap-4 ${
                      active
                        ? 'border-app-accent bg-app-accentSoft shadow-sm'
                        : 'border-app-border bg-app-surface hover:border-app-accent/50'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2 py-2">
                      <StickerBadge id="flower" style={st.id} size="md" />
                      <StickerBadge id="tea-mug" style={st.id} size="md" />
                      <StickerBadge id="sparkles" style={st.id} size="md" />
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-app-text">{st.name}</div>
                      <div className="text-xs text-app-muted mt-1 leading-snug">{st.description}</div>
                    </div>
                    {active && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-app-accent" style={{ color: 'var(--accent-contrast)' }}>
                        <Check className="w-3 h-3" /> Chosen
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Navigation Footer */}
        <div className="flex items-center justify-between gap-4 mt-8 pt-5 border-t border-app-border">
          <button
            type="button"
            disabled={step === 1 || saving}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold border border-app-border bg-app-surface text-app-text disabled:opacity-40 hover:bg-app-surfaceAlt transition"
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </button>

          <span className="hidden sm:inline text-xs font-medium text-app-muted">
            {stepTitles[step - 1]}
          </span>

          {step < totalSteps ? (
            <button
              type="button"
              disabled={!canProceed()}
              onClick={() => setStep((s) => Math.min(totalSteps, s + 1))}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold bg-app-accent hover:bg-app-accentHover disabled:opacity-40 transition"
              style={{ color: 'var(--accent-contrast)' }}
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={handleFinish}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold bg-app-accent hover:bg-app-accentHover disabled:opacity-60 transition"
              style={{ color: 'var(--accent-contrast)' }}
            >
              <Sparkles className="w-4 h-4" />
              {saving ? 'Preparing Journal...' : 'Open My 2027 Journal'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

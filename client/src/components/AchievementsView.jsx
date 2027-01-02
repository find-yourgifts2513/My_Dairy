import React, { useEffect, useState } from 'react';
import { Trophy, Lock, CheckCircle2, Sparkles, BookOpen } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { StickerArtwork } from '../constants/stickerAssets';

export function AchievementsView({ onNavigate }) {
  const { showSuccess, showError } = useToast();
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getAchievements()
      .then((res) => {
        if (!active) return;
        setAchievements(res.achievements || []);
        if (Array.isArray(res.newlyUnlocked) && res.newlyUnlocked.length > 0) {
          res.newlyUnlocked.forEach((a) =>
            showSuccess(`Achievement Unlocked: ${a.title}!`)
          );
        }
      })
      .catch((err) => {
        if (active) showError(err.message || 'Could not load achievements.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const unlockedList = achievements.filter((a) => a.unlocked);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
            <Trophy className="w-6 h-6" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold text-app-text">
              Achievements & Stickers
            </h1>
            <p className="text-xs sm:text-sm text-app-muted">
              Celebrate milestones at your own pace — missed days never reset your progress.
            </p>
          </div>
        </div>

        <div className="px-4 py-2 rounded-xl bg-app-surfaceAlt border border-app-border text-xs font-bold text-app-text">
          {unlockedList.length} / {achievements.length} Unlocked
        </div>
      </div>

      {/* Achievement Gallery */}
      {loading ? (
        <div className="glass-panel rounded-2xl p-10 text-center text-sm text-app-muted">
          Checking your 2027 milestones...
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements.map((a) => (
            <div
              key={a.id}
              className={`glass-panel rounded-2xl p-5 space-y-3 border transition ${
                a.unlocked
                  ? 'border-app-accent/50 shadow-paper'
                  : 'opacity-85 border-app-border'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="w-14 h-14 rounded-2xl bg-app-surfaceAlt border border-app-border flex items-center justify-center shrink-0 p-1.5">
                  <div className={a.unlocked ? '' : 'grayscale opacity-50'}>
                    <StickerArtwork stickerId={a.stickerId} className="w-11 h-11" />
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                    a.unlocked
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      : 'bg-app-surfaceAlt text-app-muted'
                  }`}
                >
                  {a.unlocked ? (
                    <>
                      <CheckCircle2 className="w-3 h-3" /> Unlocked
                    </>
                  ) : (
                    <>
                      <Lock className="w-3 h-3" /> Locked
                    </>
                  )}
                </span>
              </div>

              <div>
                <h2 className="font-display text-lg font-bold text-app-text">{a.title}</h2>
                <p className="text-xs text-app-muted mt-0.5">{a.description}</p>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-semibold text-app-muted">
                  <span>
                    {a.progress} / {a.target} {a.unit}
                  </span>
                  <span>{a.percent}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-app-surfaceAlt overflow-hidden border border-app-border">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${a.percent}%`,
                      backgroundColor: a.color || 'var(--accent)',
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sticker Collection Book */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-app-accent" />
            <h2 className="font-display text-xl font-bold text-app-text">
              Achievement Sticker Collection Book
            </h2>
          </div>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('/journal')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-app-accent"
              style={{ color: 'var(--accent-contrast)' }}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Use in Daily Journal
            </button>
          )}
        </div>

        <p className="text-xs text-app-muted">
          Unlocked achievement stickers automatically appear in your Daily Journal’s “Badges” sticker tab so you can decorate your 2027 pages!
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {achievements.map((a) => (
            <div
              key={a.id}
              className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border text-center ${
                a.unlocked
                  ? 'bg-app-surface border-app-accent/40'
                  : 'bg-app-surfaceAlt/60 border-app-border opacity-50'
              }`}
            >
              <div className={`w-12 h-12 ${a.unlocked ? '' : 'grayscale'}`}>
                <StickerArtwork stickerId={a.stickerId} />
              </div>
              <span className="text-[11px] font-semibold text-app-text leading-tight">
                {a.title}
              </span>
              <span className="text-[10px] text-app-muted">
                {a.unlocked ? 'Ready to place' : 'Locked'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { Download, Lock, Sparkles, ArrowLeft } from 'lucide-react';
import { api } from '../api/client';
import { PixelGrid2027 } from './PixelGrid2027';
import { downloadSnapshotPng } from '../utils/pngExport';
import { getThemeMeta } from '../constants/themes';
import { useToast } from '../context/ToastContext';
import { Footer } from './Footer';

export function PublicSharePage({ token, onBackHome, onNavigate, isAuthenticated = false }) {
  const { showSuccess, showError } = useToast();
  const [data, setData] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getPublicShare(token)
      .then((res) => {
        if (!active) return;
        setData(res);
        if (res?.owner?.theme) {
          document.documentElement.setAttribute('data-theme', res.owner.theme);
          document.documentElement.classList.toggle('dark', Boolean(getThemeMeta(res.owner.theme).dark));
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'This shared snapshot could not be loaded.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const texture = data?.owner?.paperTexture || 'dotted-grid';
  const activeGrid = data?.grids?.[selectedIndex] || null;

  function handleDownload() {
    if (!data?.grids?.length) {
      showError('No grids available to download.');
      return;
    }
    try {
      downloadSnapshotPng({
        title: data.snapshotTitle,
        subtitle: `@${data.owner.username} • 2027 Year in Pixels`,
        themeId: data.owner.theme,
        paperTexture: data.owner.paperTexture,
        grids: data.grids,
      });
      showSuccess('PNG snapshot downloaded!');
    } catch (err) {
      showError(err.message || 'Could not generate PNG snapshot.');
    }
  }

  return (
    <div className={`min-h-screen flex flex-col paper-${texture} overflow-x-clip`}>
      <div className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-2 font-display text-base sm:text-lg font-bold text-app-text hover:text-app-accent transition"
            >
              <Sparkles className="w-4 h-4 text-app-accent" />
              Year in Pixels <span className="text-app-accent">2027</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-app-border bg-app-surface hover:bg-app-surfaceAlt text-app-text transition"
            >
              <ArrowLeft className="w-4 h-4" /> Open Journal
            </button>

            {data?.grids?.length > 0 && (
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-app-accent hover:bg-app-accentHover transition"
                style={{ color: 'var(--accent-contrast)' }}
              >
                <Download className="w-4 h-4" /> Download PNG
              </button>
            )}
          </div>
        </div>

        {loading && (
          <div className="glass-panel rounded-3xl p-12 text-center text-sm text-app-muted">
            Loading 2027 pixel snapshot...
          </div>
        )}

        {error && (
          <div className="glass-panel rounded-3xl p-12 text-center space-y-2">
            <Lock className="w-8 h-8 text-app-muted mx-auto opacity-70" />
            <h1 className="font-display text-2xl font-bold text-app-text">Snapshot Unavailable</h1>
            <p className="text-sm text-app-muted max-w-md mx-auto">{error}</p>
          </div>
        )}

        {!loading && data && (
          <>
            <div className="glass-panel rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-app-accent mb-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  Public 2027 Snapshot
                </div>
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-app-text">
                  {data.snapshotTitle}
                </h1>
                <p className="text-xs sm:text-sm text-app-muted mt-1">
                  Shared by @{data.owner.username} ·{' '}
                  {data.showNotes
                    ? 'Daily highlights visible'
                    : 'Private daily notes hidden'}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {data.grids.map((g, idx) => (
                  <button
                    key={g.tracker._id}
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                      idx === selectedIndex
                        ? 'bg-app-accent border-app-accent'
                        : 'bg-app-surfaceAlt border-app-border text-app-text hover:border-app-accent/60'
                    }`}
                    style={idx === selectedIndex ? { color: 'var(--accent-contrast)' } : undefined}
                  >
                    {g.tracker.name}
                  </button>
                ))}
              </div>
            </div>

            {activeGrid ? (
              <PixelGrid2027
                tracker={activeGrid.tracker}
                entries={activeGrid.entries}
                readOnly
                hideNotes={!data.showNotes}
              />
            ) : (
              <div className="glass-panel rounded-2xl p-10 text-center text-sm text-app-muted">
                No public pixel grids are currently selected for this snapshot.
              </div>
            )}
          </>
        )}
      </div>
      <Footer
        onNavigate={onNavigate || (() => onBackHome())}
        isAuthenticated={isAuthenticated}
      />
    </div>
  );
}

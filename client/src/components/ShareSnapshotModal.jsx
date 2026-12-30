import React, { useEffect, useState } from 'react';
import {
  X,
  Share2,
  Link2,
  Copy,
  Check,
  RefreshCw,
  Download,
  Lock,
  ShieldAlert,
} from 'lucide-react';
import { api } from '../api/client';
import { downloadSnapshotPng } from '../utils/pngExport';
import { copyToClipboard } from '../utils/clipboard';
import { useToast } from '../context/ToastContext';

export function ShareSnapshotModal({ isOpen, onClose, user, onUserUpdated }) {
  const { showSuccess, showError } = useToast();
  const [shareToken, setShareToken] = useState('');
  const [trackers, setTrackers] = useState([]);
  const [isEnabled, setIsEnabled] = useState(false);
  const [showNotes, setShowNotes] = useState(false); // Hidden by default
  const [allowPrivatePeriodInShare, setAllowPrivatePeriodInShare] = useState(false);
  const [sharedTrackerIds, setSharedTrackerIds] = useState([]);
  const [snapshotTitle, setSnapshotTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setLoading(true);
    setError('');
    setFeedback('');
    api
      .getShareSettings()
      .then((data) => {
        if (!active) return;
        setShareToken(data.shareToken || '');
        setTrackers(data.trackers || []);
        const s = data.shareSettings || {};
        setIsEnabled(Boolean(s.isEnabled));
        setShowNotes(Boolean(s.showNotes));
        setAllowPrivatePeriodInShare(Boolean(s.allowPrivatePeriodInShare));
        setSharedTrackerIds((s.sharedTrackerIds || []).map(String));
        setSnapshotTitle(s.snapshotTitle || `${user?.displayName || 'My'}'s 2027 in Pixels`);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load share settings.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, user?.displayName]);

  if (!isOpen) return null;

  const shareUrl = `${window.location.origin}/share/${shareToken}`;

  function isTrackerSelectable(t) {
    if (t.isPeriodTracker) {
      // Double lock: must be explicitly unlocked on tracker (isPrivate === false) AND opted in here
      return t.isPrivate === false && allowPrivatePeriodInShare;
    }
    return !t.isPrivate;
  }

  function toggleTracker(t) {
    if (!isTrackerSelectable(t)) return;
    const id = String(t._id);
    setSharedTrackerIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function handleToggleAllowPeriod(checked) {
    setAllowPrivatePeriodInShare(checked);
    if (!checked) {
      const periodIds = new Set(trackers.filter((t) => t.isPeriodTracker).map((t) => String(t._id)));
      setSharedTrackerIds((prev) => prev.filter((id) => !periodIds.has(id)));
    }
  }

  async function handleSaveSettings() {
    setSaving(true);
    setError('');
    setFeedback('');
    try {
      const data = await api.updateShareSettings({
        isEnabled,
        showNotes,
        allowPrivatePeriodInShare,
        sharedTrackerIds,
        snapshotTitle,
      });
      if (data.user && onUserUpdated) onUserUpdated(data.user);
      setShareToken(data.shareToken);
      setFeedback('Share & privacy settings saved!');
      showSuccess('Share & privacy settings saved!');
      setTimeout(() => setFeedback(''), 2500);
    } catch (err) {
      const msg = err.message || 'Could not save share settings.';
      setError(msg);
      showError(msg);
    } finally {
      setSaving(false);
    }
  }

  async function handleRegenerate() {
    if (!window.confirm('Generate a new link? Your old shared link will stop working immediately.')) {
      return;
    }
    setSaving(true);
    setError('');
    try {
      const data = await api.regenerateShareToken();
      setShareToken(data.shareToken);
      if (data.user && onUserUpdated) onUserUpdated(data.user);
      setFeedback('Generated a fresh private share link!');
      showSuccess('Generated a fresh share link!');
    } catch (err) {
      const msg = err.message || 'Could not regenerate link.';
      setError(msg);
      showError(msg);
    } finally {
      setSaving(false);
    }
  }

  async function handleCopy() {
    const ok = await copyToClipboard(shareUrl);
    if (ok) {
      setCopied(true);
      showSuccess('Share link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } else {
      setCopied(false);
      showError('Could not copy automatically. Please copy the link manually.');
    }
  }

  async function handleDownloadPng() {
    const selected = trackers.filter(
      (t) => sharedTrackerIds.includes(String(t._id)) && isTrackerSelectable(t)
    );
    if (selected.length === 0) {
      const msg = 'Select at least one unlocked tracker above to export a PNG snapshot.';
      setError(msg);
      showError(msg);
      return;
    }

    setExporting(true);
    setError('');
    try {
      const grids = await Promise.all(
        selected.map(async (tracker) => {
          const data = await api.getEntries(tracker._id);
          return {
            tracker,
            // Strictly omit private daily text notes in PNG snapshot export
            entries: (data.entries || []).map((e) => ({
              ...e,
              note: '',
              symptoms: [],
            })),
          };
        })
      );

      downloadSnapshotPng({
        title: snapshotTitle || `${user?.displayName || 'My'}'s 2027 in Pixels`,
        subtitle: `@${user?.username || 'journal'} • 2027 Year in Pixels`,
        themeId: user?.theme || 'cozy-cottagecore',
        paperTexture: user?.paperTexture || 'dotted-grid',
        grids,
      });

      setFeedback('PNG snapshot downloaded!');
      showSuccess('PNG snapshot downloaded!');
      setTimeout(() => setFeedback(''), 2500);
    } catch (err) {
      const msg = err.message || 'Could not export PNG snapshot.';
      setError(msg);
      showError(msg);
    } finally {
      setExporting(false);
    }
  }

  const periodTracker = trackers.find((t) => t.isPeriodTracker);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90dvh] overflow-y-auto glass-panel rounded-3xl p-4 sm:p-7 shadow-paper animate-modal-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-app-border">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-app-accent mb-1">
              <Share2 className="w-3.5 h-3.5" />
              Friend Circle & Share Snapshot
            </div>
            <h2 className="font-display text-2xl font-bold text-app-text">
              Share Your 2027 Pixels
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-xl hover:bg-app-surfaceAlt text-app-muted hover:text-app-text"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-app-muted">Loading snapshot settings...</div>
        ) : (
          <div className="space-y-5 pt-5">
            {error && (
              <div className="px-3.5 py-2.5 rounded-xl text-sm font-medium bg-red-500/10 text-app-danger border border-red-500/25">
                {error}
              </div>
            )}
            {feedback && (
              <div className="px-3.5 py-2.5 rounded-xl text-sm font-medium bg-app-accentSoft text-app-accent border border-app-accent/30">
                {feedback}
              </div>
            )}

            {/* Snapshot Title */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-app-muted mb-1.5">
                Snapshot Title
              </label>
              <input
                type="text"
                maxLength={80}
                value={snapshotTitle}
                onChange={(e) => setSnapshotTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-app-surfaceAlt border border-app-border text-sm text-app-text focus:outline-none focus:ring-2 focus:ring-app-accent/40"
              />
            </div>

            {/* Public Link Toggle */}
            <div className="p-4 rounded-2xl bg-app-surfaceAlt border border-app-border space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-sm text-app-text flex items-center gap-1.5">
                    <Link2 className="w-4 h-4 text-app-accent" />
                    Enable Shareable Link
                  </div>
                  <p className="text-xs text-app-muted mt-0.5">
                    Anyone with this unique link can view your selected grids below.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={isEnabled}
                  onChange={(e) => setIsEnabled(e.target.checked)}
                  className="w-5 h-5 accent-[var(--accent)] cursor-pointer"
                />
              </div>

              {isEnabled && (
                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    className="flex-1 px-3 py-2 rounded-xl bg-app-surface border border-app-border text-xs font-mono text-app-text"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-app-accent hover:bg-app-accentHover"
                      style={{ color: 'var(--accent-contrast)' }}
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      type="button"
                      onClick={handleRegenerate}
                      title="Regenerate link"
                      className="p-2 rounded-xl border border-app-border bg-app-surface hover:bg-app-surfaceAlt text-app-muted hover:text-app-text"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Select Trackers */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-app-muted mb-2">
                Select Grids to Include
              </label>
              <div className="space-y-2">
                {trackers.map((t) => {
                  const lockedPeriod = t.isPeriodTracker && (t.isPrivate || !allowPrivatePeriodInShare);
                  const lockedOther = !t.isPeriodTracker && t.isPrivate;
                  const disabled = lockedPeriod || lockedOther;
                  const checked = !disabled && sharedTrackerIds.includes(String(t._id));

                  return (
                    <label
                      key={t._id}
                      className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition ${
                        disabled
                          ? 'bg-app-surfaceAlt/50 border-app-border opacity-75 cursor-not-allowed'
                          : checked
                          ? 'bg-app-accentSoft border-app-accent cursor-pointer'
                          : 'bg-app-surface border-app-border hover:border-app-accent/60 cursor-pointer'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-app-text">{t.name}</span>
                          {t.isPrivate && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-500">
                              <Lock className="w-2.5 h-2.5" /> Private
                            </span>
                          )}
                        </div>
                        {lockedPeriod && (
                          <p className="text-[11px] text-app-muted mt-0.5">
                            {t.isPrivate
                              ? 'Locked private by default. Unlock in Settings first if you ever want to share it.'
                              : 'Explicitly opt in below to include your Period & Cycle grid.'}
                          </p>
                        )}
                      </div>
                      <input
                        type="checkbox"
                        disabled={disabled}
                        checked={checked}
                        onChange={() => toggleTracker(t)}
                        className="w-4 h-4 accent-[var(--accent)] shrink-0"
                      />
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Extra Privacy Controls */}
            <div className="space-y-2.5">
              <label className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-app-surfaceAlt border border-app-border cursor-pointer">
                <div>
                  <div className="text-xs font-bold text-app-text">
                    Show private daily text notes on share link
                  </div>
                  <p className="text-[11px] text-app-muted mt-0.5">
                    OFF by default. PNG snapshots always hide daily notes.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={showNotes}
                  onChange={(e) => setShowNotes(e.target.checked)}
                  className="w-4 h-4 mt-0.5 accent-[var(--accent)] shrink-0"
                />
              </label>

              {periodTracker && periodTracker.isPrivate === false && (
                <label className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 cursor-pointer">
                  <div>
                    <div className="text-xs font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5" />
                      Explicitly allow Period & Cycle Tracker in share snapshot
                    </div>
                    <p className="text-[11px] text-app-muted mt-0.5">
                      You unlocked privacy on this tracker in Settings. Keep this unchecked to keep it hidden from links & PNGs.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={allowPrivatePeriodInShare}
                    onChange={(e) => handleToggleAllowPeriod(e.target.checked)}
                    className="w-4 h-4 mt-0.5 accent-rose-500 shrink-0"
                  />
                </label>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-app-border">
              <button
                type="button"
                disabled={exporting}
                onClick={handleDownloadPng}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-app-border bg-app-surfaceAlt hover:border-app-accent text-app-text disabled:opacity-50 transition"
              >
                <Download className="w-4 h-4 text-app-accent" />
                {exporting ? 'Generating PNG...' : 'Download PNG Snapshot'}
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={handleSaveSettings}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-app-accent hover:bg-app-accentHover disabled:opacity-60 transition"
                style={{ color: 'var(--accent-contrast)' }}
              >
                {saving ? 'Saving...' : 'Save Share Settings'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useState, useEffect, useCallback } from 'react';
import { Users, UserPlus, Copy, Check, Trash2, Lock, Eye, ArrowLeft, ShieldCheck } from 'lucide-react';
import { api } from '../api/client';
import { PixelGrid2027 } from './PixelGrid2027';
import { copyToClipboard } from '../utils/clipboard';
import { useToast } from '../context/ToastContext';

export function FriendsView() {
  const { showSuccess, showError } = useToast();
  const [inviteCode, setInviteCode] = useState('');
  const [friends, setFriends] = useState([]);
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Selected friend public grid view
  const [selectedFriendData, setSelectedFriendData] = useState(null);
  const [selectedGridIndex, setSelectedGridIndex] = useState(0);
  const [loadingGrids, setLoadingGrids] = useState(false);

  const loadFriends = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getFriends();
      setInviteCode(data.inviteCode || '');
      setFriends(data.friends || []);
    } catch (err) {
      setError(err.message || 'Could not load your Friend Circle.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFriends();
  }, [loadFriends]);

  async function handleCopyCode() {
    const ok = await copyToClipboard(inviteCode);
    if (ok) {
      setCopied(true);
      showSuccess('Invite code copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } else {
      setCopied(false);
      showError('Could not copy automatically. Please copy the code manually.');
    }
  }

  async function handleAddFriend(e) {
    e.preventDefault();
    if (!query.trim()) return;
    setAdding(true);
    setError('');
    setSuccess('');
    try {
      const data = await api.addFriend(query.trim());
      const msg = data.message || 'Friend added!';
      setSuccess(msg);
      showSuccess(msg);
      setQuery('');
      await loadFriends();
    } catch (err) {
      const msg = err.message || 'Could not add friend.';
      setError(msg);
      showError(msg);
    } finally {
      setAdding(false);
    }
  }

  async function handleRemoveFriend(friendId, name) {
    if (!window.confirm(`Remove ${name} from your Friend Circle?`)) return;
    try {
      await api.removeFriend(friendId);
      if (selectedFriendData?.friend?.id === friendId) {
        setSelectedFriendData(null);
      }
      showSuccess(`Removed ${name} from your Friend Circle.`);
      await loadFriends();
    } catch (err) {
      const msg = err.message || 'Could not remove friend.';
      setError(msg);
      showError(msg);
    }
  }

  async function handleViewFriend(friendId) {
    setLoadingGrids(true);
    setError('');
    try {
      const data = await api.getFriendGrids(friendId);
      setSelectedFriendData(data);
      setSelectedGridIndex(0);
    } catch (err) {
      const msg = err.message || 'Could not load friend grids.';
      setError(msg);
      showError(msg);
    } finally {
      setLoadingGrids(false);
    }
  }

  // Friend Public Grid Viewer
  if (selectedFriendData) {
    const activeGrid = selectedFriendData.grids?.[selectedGridIndex] || null;
    return (
      <div className="space-y-4">
        <div className="glass-panel rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSelectedFriendData(null)}
              className="p-2 rounded-xl border border-app-border bg-app-surfaceAlt hover:border-app-accent transition text-app-text"
              aria-label="Back to Friends list"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h2 className="font-display text-2xl font-bold text-app-text">
                {selectedFriendData.friend.displayName}’s 2027 Pixels
              </h2>
              <p className="text-xs text-app-muted flex items-center gap-1.5">
                @{selectedFriendData.friend.username} ·
                <span className="inline-flex items-center gap-1 text-app-accent font-semibold">
                  <Lock className="w-3 h-3" /> Private trackers & daily notes are hidden
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {(selectedFriendData.grids || []).map((g, idx) => (
              <button
                key={g.tracker._id}
                type="button"
                onClick={() => setSelectedGridIndex(idx)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                  idx === selectedGridIndex
                    ? 'bg-app-accent border-app-accent'
                    : 'bg-app-surfaceAlt border-app-border text-app-text hover:border-app-accent/60'
                }`}
                style={idx === selectedGridIndex ? { color: 'var(--accent-contrast)' } : undefined}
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
            hideNotes
          />
        ) : (
          <div className="glass-panel rounded-2xl p-10 text-center text-sm text-app-muted">
            {selectedFriendData.friend.displayName} hasn’t made any pixel grids public yet.
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Top Card: Invite Code + Add Friend */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-app-accent mb-1">
              <ShieldCheck className="w-4 h-4" />
              Your Friend Invite Code
            </div>
            <h2 className="font-display text-2xl font-bold text-app-text">
              Grow Your Friend Circle
            </h2>
            <p className="text-xs sm:text-sm text-app-muted mt-1">
              Share this code or your username so friends can view your public grids (like Mood or Study). Period trackers and daily notes stay 100% private.
            </p>
          </div>
          <div className="flex items-center gap-2 pt-1">
            <div className="flex-1 px-4 py-2.5 rounded-xl bg-app-surfaceAlt border border-app-border font-mono font-bold tracking-wider text-base text-app-text">
              {inviteCode || '...'}
            </div>
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold bg-app-accent hover:bg-app-accentHover transition"
              style={{ color: 'var(--accent-contrast)' }}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </div>

        <form onSubmit={handleAddFriend} className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-app-accent mb-1">
              <UserPlus className="w-4 h-4" />
              Add a Friend
            </div>
            <h3 className="font-display text-xl font-bold text-app-text">
              Connect by Username or Invite Code
            </h3>
            <p className="text-xs sm:text-sm text-app-muted mt-1">
              Enter a friend’s exact username or their personal invite code.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter username or invite code"
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-app-surfaceAlt border border-app-border text-sm text-app-text placeholder:text-app-muted/60 focus:outline-none focus:ring-2 focus:ring-app-accent/40 min-w-0"
            />
            <button
              type="submit"
              disabled={adding || !query.trim()}
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold bg-app-accent hover:bg-app-accentHover disabled:opacity-50 transition"
              style={{ color: 'var(--accent-contrast)' }}
            >
              <UserPlus className="w-4 h-4" />
              {adding ? 'Adding...' : 'Add Friend'}
            </button>
          </div>
        </form>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-xl text-sm font-medium bg-red-500/10 text-app-danger border border-red-500/25">
          {error}
        </div>
      )}
      {success && (
        <div className="px-4 py-3 rounded-xl text-sm font-medium bg-app-accentSoft text-app-accent border border-app-accent/30">
          {success}
        </div>
      )}

      {/* Friends List */}
      <div className="glass-panel rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-app-accent" />
          <h3 className="font-display text-xl font-bold text-app-text">
            Your Friends ({friends.length})
          </h3>
        </div>

        {loading ? (
          <div className="py-8 text-center text-sm text-app-muted">Loading friends...</div>
        ) : friends.length === 0 ? (
          <div className="py-10 text-center rounded-2xl bg-app-surfaceAlt border border-dashed border-app-border">
            <Users className="w-8 h-8 text-app-muted mx-auto mb-2 opacity-60" />
            <p className="text-sm font-semibold text-app-text">Your Friend Circle is cozy & quiet right now</p>
            <p className="text-xs text-app-muted mt-1">
              Add a friend above to peek at each other’s public 2027 pixel grids.
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {friends.map((friend) => (
              <div
                key={friend.id}
                className="p-4 rounded-2xl bg-app-surfaceAlt border border-app-border flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-display text-lg font-bold text-app-text">
                        {friend.displayName}
                      </div>
                      <div className="text-xs text-app-muted">@{friend.username}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveFriend(friend.id, friend.displayName)}
                      title="Remove friend"
                      className="p-1.5 rounded-lg text-app-muted hover:text-app-danger hover:bg-red-500/10 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {friend.publicTrackers.length === 0 ? (
                      <span className="text-[11px] text-app-muted italic">No public grids shared</span>
                    ) : (
                      friend.publicTrackers.map((t) => (
                        <span
                          key={t.id}
                          className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-app-surface border border-app-border text-app-text"
                        >
                          {t.name}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={loadingGrids}
                  onClick={() => handleViewFriend(friend.id)}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold bg-app-accent hover:bg-app-accentHover transition"
                  style={{ color: 'var(--accent-contrast)' }}
                >
                  <Eye className="w-3.5 h-3.5" /> View Public Grids
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

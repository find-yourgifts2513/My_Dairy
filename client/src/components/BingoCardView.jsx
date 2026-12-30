import React, { useEffect, useState, useMemo } from 'react';
import { Grid3X3, Pencil, Check, Save, RotateCcw, Trophy } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';

const WIN_LINES = [
  // Rows
  [0, 1, 2, 3, 4], [5, 6, 7, 8, 9], [10, 11, 12, 13, 14], [15, 16, 17, 18, 19], [20, 21, 22, 23, 24],
  // Cols
  [0, 5, 10, 15, 20], [1, 6, 11, 16, 21], [2, 7, 12, 17, 22], [3, 8, 13, 18, 23], [4, 9, 14, 19, 24],
  // Diagonals
  [0, 6, 12, 18, 24], [4, 8, 12, 16, 20],
];

export function BingoCardView() {
  const { showSuccess, showError } = useToast();
  const [title, setTitle] = useState('My 2027 Bingo Card');
  const [cells, setCells] = useState([]);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .getBingo()
      .then((data) => {
        if (active && data.bingoCard) {
          setTitle(data.bingoCard.title);
          setCells(data.bingoCard.cells || []);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load Bingo card.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const bingoLinesCount = useMemo(() => {
    if (cells.length !== 25) return 0;
    return WIN_LINES.filter((line) => line.every((idx) => cells[idx]?.completed)).length;
  }, [cells]);

  const completedCount = useMemo(() => cells.filter((c) => c.completed).length, [cells]);

  async function persist(nextTitle, nextCells, showToast = false) {
    setSaving(true);
    setError('');
    try {
      const data = await api.saveBingo({ title: nextTitle, cells: nextCells });
      if (data.bingoCard) {
        setTitle(data.bingoCard.title);
        setCells(data.bingoCard.cells || []);
      }
      if (showToast) {
        setFeedback('2027 Bingo card saved!');
        showSuccess('2027 Bingo card saved!');
        setTimeout(() => setFeedback(''), 2500);
      }
    } catch (err) {
      const msg = err.message || 'Could not save Bingo card.';
      setError(msg);
      showError(msg);
    } finally {
      setSaving(false);
    }
  }

  function handleToggleCell(index) {
    if (editing) return;
    const nextCells = cells.map((c, idx) =>
      idx === index
        ? { ...c, completed: !c.completed, completedAt: !c.completed ? new Date().toISOString() : null }
        : c
    );
    setCells(nextCells);
    persist(title, nextCells, false);
  }

  function handleTextChange(index, value) {
    setCells((prev) => prev.map((c, idx) => (idx === index ? { ...c, text: value } : c)));
  }

  async function handleSaveEdits() {
    await persist(title, cells, true);
    setEditing(false);
  }

  async function handleReset() {
    if (!window.confirm('Reset your 2027 Bingo card back to the default starter goals?')) return;
    setSaving(true);
    try {
      const data = await api.resetBingo();
      setTitle(data.bingoCard.title);
      setCells(data.bingoCard.cells || []);
      setEditing(false);
      setFeedback('Bingo card reset to starter template.');
      showSuccess('Bingo card reset to starter template.');
      setTimeout(() => setFeedback(''), 2500);
    } catch (err) {
      const msg = err.message || 'Could not reset Bingo card.';
      setError(msg);
      showError(msg);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="glass-panel rounded-2xl p-10 text-center text-sm text-app-muted">
        Loading your 2027 Bingo card...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-app-accentSoft text-app-accent flex items-center justify-center">
            <Grid3X3 className="w-5 h-5" />
          </span>
          <div>
            {editing ? (
              <input
                type="text"
                maxLength={60}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="font-display text-xl sm:text-2xl font-bold px-2.5 py-1 rounded-lg bg-app-surfaceAlt border border-app-border text-app-text focus:outline-none focus:ring-2 focus:ring-app-accent/40"
              />
            ) : (
              <h2 className="font-display text-2xl font-bold text-app-text">{title}</h2>
            )}
            <p className="text-xs text-app-muted mt-0.5">
              {completedCount} / 25 squares checked ·{' '}
              {bingoLinesCount > 0 ? (
                <span className="font-bold text-app-accent">
                  {bingoLinesCount} BINGO {bingoLinesCount === 1 ? 'line' : 'lines'}!
                </span>
              ) : (
                'Click any square to mark it complete.'
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {editing ? (
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveEdits}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-app-accent hover:bg-app-accentHover transition"
              style={{ color: 'var(--accent-contrast)' }}
            >
              <Save className="w-3.5 h-3.5" /> Save Goals
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-app-border bg-app-surfaceAlt hover:border-app-accent text-app-text transition"
            >
              <Pencil className="w-3.5 h-3.5" /> Customize Goals
            </button>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-app-border bg-app-surface hover:bg-app-surfaceAlt text-app-muted hover:text-app-text transition"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      {bingoLinesCount > 0 && (
        <div className="px-4 py-3 rounded-2xl bg-app-accentSoft border border-app-accent/30 flex items-center gap-2.5 text-sm font-semibold text-app-text">
          <Trophy className="w-5 h-5 text-app-accent shrink-0" />
          Woohoo! You scored {bingoLinesCount} Bingo {bingoLinesCount === 1 ? 'line' : 'lines'} on your 2027 goals!
        </div>
      )}

      {feedback && (
        <div className="px-4 py-2.5 rounded-xl bg-app-accentSoft text-app-accent text-xs font-semibold">
          {feedback}
        </div>
      )}
      {error && (
        <div className="px-4 py-2.5 rounded-xl bg-red-500/10 text-app-danger text-xs font-semibold border border-red-500/25">
          {error}
        </div>
      )}

      {/* 5×5 Bingo Board */}
      <div className="glass-panel rounded-3xl p-2.5 sm:p-6">
        <div className="grid grid-cols-5 gap-1.5 sm:gap-3">
          {['B', 'I', 'N', 'G', 'O'].map((letter) => (
            <div
              key={letter}
              className="text-center font-display text-base sm:text-2xl font-bold text-app-accent pb-1"
            >
              {letter}
            </div>
          ))}

          {cells.map((cell, idx) => {
            const isCenter = idx === 12;
            return (
              <div
                key={idx}
                className={`relative aspect-square rounded-xl sm:rounded-2xl border-2 p-1 sm:p-3 flex flex-col items-center justify-center text-center transition min-w-0 overflow-hidden ${
                  editing
                    ? 'border-app-border bg-app-surfaceAlt'
                    : cell.completed
                    ? 'border-app-accent bg-app-accentSoft shadow-sm cursor-pointer hover:scale-[1.02]'
                    : 'border-app-border bg-app-surface hover:border-app-accent/60 cursor-pointer hover:scale-[1.02]'
                }`}
                onClick={() => handleToggleCell(idx)}
              >
                {editing ? (
                  <textarea
                    value={cell.text}
                    maxLength={80}
                    onChange={(e) => handleTextChange(idx, e.target.value)}
                    placeholder="Add goal"
                    className="w-full h-full bg-transparent text-[9px] sm:text-xs font-medium text-app-text text-center resize-none focus:outline-none"
                  />
                ) : (
                  <>
                    {cell.completed && (
                      <span
                        className="absolute top-1 right-1 sm:top-1.5 sm:right-1.5 w-3.5 h-3.5 sm:w-5 sm:h-5 rounded-full bg-app-accent flex items-center justify-center"
                        style={{ color: 'var(--accent-contrast)' }}
                      >
                        <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                      </span>
                    )}
                    <span
                      className={`text-[8.5px] sm:text-xs font-semibold leading-tight break-words w-full ${
                        cell.completed && !isCenter ? 'line-through opacity-75 text-app-text' : 'text-app-text'
                      }`}
                    >
                      {cell.text || 'Edit goal'}
                    </span>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

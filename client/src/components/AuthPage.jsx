import React, { useState } from 'react';
import { Sparkles, Lock, Users, CalendarHeart, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function AuthPage({ onNavigate }) {
  const { login, register } = useAuth();
  const { showSuccess, showError } = useToast();
  const [mode, setMode] = useState('login');
  const [identifier, setIdentifier] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(identifier, password);
        showSuccess('Welcome back to your 2027 journal!');
      } else {
        await register({
          username: username.trim().toLowerCase(),
          displayName: displayName.trim() || username.trim(),
          email: email.trim().toLowerCase(),
          password,
        });
        showSuccess('Account created! Let’s customize your journal.');
      }
    } catch (err) {
      const msg = err.message || 'Authentication failed. Please try again.';
      setError(msg);
      showError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen paper-dotted-grid flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl grid md:grid-cols-2 gap-8 items-center">
        {/* Left: Brand & Value Props */}
        <div className="space-y-6 px-2">
          <button
            type="button"
            onClick={() => onNavigate && onNavigate('/')}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-app-accentSoft text-app-accent border border-app-border hover:opacity-90 transition"
          >
            <Sparkles className="w-3.5 h-3.5" />
            2027 Digital Pixel Journal
          </button>

          <h1 className="font-display text-4xl sm:text-5xl font-bold leading-tight text-app-text">
            Your entire 2027, painted one pixel at a time.
          </h1>

          <p className="text-app-muted text-base leading-relaxed max-w-md">
            Create a private account, customize your aesthetic paper & stickers, log moods, study streaks, sleep, and no-spend wins—and keep sensitive trackers locked privately by default.
          </p>

          {/* Mini Decorative Pixel Preview */}
          <div className="glass-panel rounded-2xl p-4 max-w-md space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-app-muted">
              <span>2027 MINI PREVIEW</span>
              <span>365 days</span>
            </div>
            <div className="grid grid-cols-12 gap-1.5">
              {[
                '#F6C85F', '#86BFA4', '#86BFA4', '#F6C85F', '#9D8EC4', '#EE9668',
                '#86BFA4', '#F6C85F', '#F6C85F', '#6E8EB8', '#86BFA4', '#F6C85F',
                '#9D8EC4', '#86BFA4', '#F6C85F', '#F6C85F', '#86BFA4', '#B9C4CE',
                '#F6C85F', '#EE9668', '#86BFA4', '#F6C85F', '#86BFA4', '#F6C85F',
              ].map((hex, i) => (
                <span
                  key={i}
                  className="h-4 rounded-[4px] border border-black/10"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] text-app-muted">
              <div className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-app-accent shrink-0" />
                Private by default
              </div>
              <div className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-app-accent shrink-0" />
                Friend Circle
              </div>
              <div className="flex items-center gap-1.5">
                <CalendarHeart className="w-3.5 h-3.5 text-app-accent shrink-0" />
                Cycle Insights
              </div>
            </div>
          </div>
        </div>

        {/* Right: Auth Card */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 shadow-paper">
          <div className="flex rounded-xl p-1 bg-app-surfaceAlt border border-app-border mb-6">
            <button
              type="button"
              onClick={() => { setMode('login'); setError(''); }}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition ${
                mode === 'login'
                  ? 'bg-app-surface text-app-text shadow-sm'
                  : 'text-app-muted hover:text-app-text'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setError(''); }}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition ${
                mode === 'register'
                  ? 'bg-app-surface text-app-text shadow-sm'
                  : 'text-app-muted hover:text-app-text'
              }`}
            >
              Create Account
            </button>
          </div>

          <h2 className="font-display text-2xl font-bold mb-1">
            {mode === 'login' ? 'Welcome back!' : 'Start your 2027 diary'}
          </h2>
          <p className="text-sm text-app-muted mb-5">
            {mode === 'login'
              ? 'Sign in to open your private pixel grids.'
              : 'New accounts launch with a fun 5-step customization quiz.'}
          </p>

          {error && (
            <div className="mb-4 px-3.5 py-2.5 rounded-xl text-sm font-medium bg-red-500/10 text-app-danger border border-red-500/25">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'login' ? (
              <div>
                <label className="block text-xs font-semibold text-app-muted uppercase tracking-wide mb-1.5">
                  Username or Email
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter your username or email"
                  autoComplete="username"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-app-surfaceAlt border border-app-border text-app-text placeholder:text-app-muted/60 focus:outline-none focus:ring-2 focus:ring-app-accent/40"
                />
              </div>
            ) : (
              <>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-app-muted uppercase tracking-wide mb-1.5">
                      Username
                    </label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Choose a username"
                      autoComplete="username"
                      pattern="[a-zA-Z0-9_.\-]{3,24}"
                      title="3–24 letters, numbers, underscores, dots, or hyphens"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-app-surfaceAlt border border-app-border text-app-text placeholder:text-app-muted/60 focus:outline-none focus:ring-2 focus:ring-app-accent/40"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-app-muted uppercase tracking-wide mb-1.5">
                      Display Name
                    </label>
                    <input
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Your name"
                      autoComplete="name"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-app-surfaceAlt border border-app-border text-app-text placeholder:text-app-muted/60 focus:outline-none focus:ring-2 focus:ring-app-accent/40"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-app-muted uppercase tracking-wide mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    autoComplete="email"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-app-surfaceAlt border border-app-border text-app-text placeholder:text-app-muted/60 focus:outline-none focus:ring-2 focus:ring-app-accent/40"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-app-muted uppercase tracking-wide mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-app-surfaceAlt border border-app-border text-app-text placeholder:text-app-muted/60 focus:outline-none focus:ring-2 focus:ring-app-accent/40"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-app-muted hover:text-app-text"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-sm transition bg-app-accent hover:bg-app-accentHover disabled:opacity-60"
              style={{ color: 'var(--accent-contrast)' }}
            >
              {submitting
                ? 'Just a moment...'
                : mode === 'login'
                ? 'Open My 2027 Journal'
                : 'Create Account & Customize'}
              {!submitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

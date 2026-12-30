import React from 'react';
import { Sparkles, Mail, ShieldCheck } from 'lucide-react';

export const SUPPORT_EMAIL = 'support@yearinpixels2027.app';

export function Footer({ onNavigate, isAuthenticated = false }) {
  return (
    <footer className="mt-12 border-t border-app-border bg-app-surface/90 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-start">
          {/* Clickable Brand Logo */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => onNavigate(isAuthenticated ? '/journal' : '/')}
              className="inline-flex items-center gap-2.5 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-app-accent rounded-xl"
            >
              <span
                className="w-8 h-8 rounded-xl bg-app-accent flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition"
                style={{ color: 'var(--accent-contrast)' }}
              >
                <Sparkles className="w-4 h-4" />
              </span>
              <span className="font-display text-lg font-bold text-app-text">
                Year in Pixels <span className="text-app-accent">2027</span>
              </span>
            </button>
            <p className="text-xs text-app-muted max-w-xs leading-relaxed">
              A privacy-first digital pixel journal for 2027 moods, study, habits, and optional cycle tracking.
            </p>
          </div>

          {/* Working Internal Links */}
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-app-muted">
              Quick Links
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold">
              {isAuthenticated ? (
                <>
                  <a
                    href="/journal"
                    onClick={(e) => { e.preventDefault(); onNavigate('/journal'); }}
                    className="text-app-text hover:text-app-accent transition"
                  >
                    2027 Grids
                  </a>
                  <a
                    href="/analytics"
                    onClick={(e) => { e.preventDefault(); onNavigate('/analytics'); }}
                    className="text-app-text hover:text-app-accent transition"
                  >
                    Analytics
                  </a>
                  <a
                    href="/bingo"
                    onClick={(e) => { e.preventDefault(); onNavigate('/bingo'); }}
                    className="text-app-text hover:text-app-accent transition"
                  >
                    2027 Bingo
                  </a>
                  <a
                    href="/friends"
                    onClick={(e) => { e.preventDefault(); onNavigate('/friends'); }}
                    className="text-app-text hover:text-app-accent transition"
                  >
                    Friends
                  </a>
                  <a
                    href="/settings"
                    onClick={(e) => { e.preventDefault(); onNavigate('/settings'); }}
                    className="text-app-text hover:text-app-accent transition"
                  >
                    Settings
                  </a>
                </>
              ) : (
                <a
                  href="/"
                  onClick={(e) => { e.preventDefault(); onNavigate('/'); }}
                  className="text-app-text hover:text-app-accent transition"
                >
                  Sign In / Register
                </a>
              )}
            </div>
          </div>

          {/* Legal & Clickable Support Email */}
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-app-muted">
              Privacy & Support
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-semibold">
              <a
                href="/privacy"
                onClick={(e) => { e.preventDefault(); onNavigate('/privacy'); }}
                className="inline-flex items-center gap-1 text-app-text hover:text-app-accent transition"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Privacy Policy
              </a>
              <a
                href="/terms"
                onClick={(e) => { e.preventDefault(); onNavigate('/terms'); }}
                className="text-app-text hover:text-app-accent transition"
              >
                Terms of Use
              </a>
            </div>
            <a
              href={`mailto:${SUPPORT_EMAIL}?subject=2027%20Year%20in%20Pixels%20Support`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-app-accent hover:underline break-all"
            >
              <Mail className="w-3.5 h-3.5 shrink-0" />
              {SUPPORT_EMAIL}
            </a>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-app-border flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-app-muted">
          <span>© 2027 Year in Pixels Digital Journal.</span>
          <span>Sensitive trackers stay private by default.</span>
        </div>
      </div>
    </footer>
  );
}

import React from 'react';
import { Home, ArrowLeft, Mail } from 'lucide-react';

const SUPPORT_EMAIL = 'support@yearinpixels2027.app';

export function NotFoundPage({ onGoHome, isAuthenticated = false }) {
  return (
    <div className="min-h-screen paper-dotted-grid flex flex-col items-center justify-center px-4 py-12 text-center">
      <div className="w-full max-w-md glass-panel rounded-3xl p-6 sm:p-8 shadow-paper space-y-5 animate-modal-pop">
        {/* Mini Pixel Art 404 Badge */}
        <div className="mx-auto grid grid-cols-3 gap-1.5 w-20 p-2 rounded-2xl bg-app-surfaceAlt border border-app-border">
          {[
            '#F6C85F', '#86BFA4', '#C97F5D',
            '#86BFA4', 'transparent', '#DC617B',
            '#9D8EC4', '#6E8EB8', '#6B8E6E',
          ].map((hex, i) => (
            <span
              key={i}
              className="aspect-square rounded-[4px]"
              style={{
                backgroundColor: hex,
                border: hex === 'transparent' ? '1.5px dashed var(--border)' : 'none',
              }}
            />
          ))}
        </div>

        <div>
          <div className="font-display text-5xl sm:text-6xl font-bold text-app-accent leading-none">
            404
          </div>
          <h1 className="font-display text-2xl font-bold text-app-text mt-2">
            Missing Pixel Page
          </h1>
          <p className="text-sm text-app-muted mt-2 leading-relaxed">
            The page you tried to open does not exist or the link may have moved. Head back to your 2027 journal to keep painting your year.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={onGoHome}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-app-accent hover:bg-app-accentHover transition"
            style={{ color: 'var(--accent-contrast)' }}
          >
            <Home className="w-4 h-4" />
            {isAuthenticated ? 'Back to 2027 Grids' : 'Go to Home'}
          </button>
          <button
            type="button"
            onClick={() => window.history.back()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-app-border bg-app-surfaceAlt hover:border-app-accent text-app-text transition"
          >
            <ArrowLeft className="w-4 h-4" /> Go Back
          </button>
        </div>

        <div className="pt-3 border-t border-app-border text-xs text-app-muted">
          Still stuck? Email{' '}
          <a
            href={`mailto:${SUPPORT_EMAIL}?subject=2027%20Year%20in%20Pixels%20Broken%20Link`}
            className="inline-flex items-center gap-1 font-semibold text-app-accent hover:underline"
          >
            <Mail className="w-3 h-3" />
            {SUPPORT_EMAIL}
          </a>
        </div>
      </div>
    </div>
  );
}

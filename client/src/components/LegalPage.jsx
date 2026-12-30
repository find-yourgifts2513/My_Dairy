import React from 'react';
import { ShieldCheck, FileText, ArrowLeft, Lock, Mail } from 'lucide-react';

const SUPPORT_EMAIL = 'support@yearinpixels2027.app';

export function LegalPage({ type = 'privacy', onBack }) {
  const isPrivacy = type === 'privacy';

  return (
    <div className="max-w-3xl mx-auto w-full space-y-5 px-4 sm:px-0 py-4 sm:py-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-app-border bg-app-surface hover:bg-app-surfaceAlt text-app-text transition"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Journal
      </button>

      <article className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-app-border">
          <span className="w-10 h-10 rounded-xl bg-app-accentSoft text-app-accent flex items-center justify-center shrink-0">
            {isPrivacy ? <ShieldCheck className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
          </span>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-app-text">
              {isPrivacy ? 'Privacy Policy' : 'Terms of Use'}
            </h1>
            <p className="text-xs text-app-muted">2027 Year in Pixels — Digital Journal</p>
          </div>
        </div>

        {isPrivacy ? (
          <div className="space-y-4 text-sm text-app-muted leading-relaxed">
            <section className="space-y-1.5">
              <h2 className="font-display text-lg font-bold text-app-text flex items-center gap-2">
                <Lock className="w-4 h-4 text-app-accent" />
                Private by Default
              </h2>
              <p>
                Your journal entries, personal notes, and sensitive wellness logs belong strictly to your account. Passwords are hashed using bcrypt, and sessions use signed JSON Web Tokens (JWT).
              </p>
            </section>
            <section className="space-y-1.5">
              <h2 className="font-display text-lg font-bold text-app-text">
                Period & Cycle Tracker Protection
              </h2>
              <p>
                The Period & Cycle Tracker is created with <code className="px-1.5 py-0.5 rounded bg-app-surfaceAlt text-app-text text-xs">isPrivate: true</code> by default. It is never visible on Friend Circle views, public share links, or downloaded PNG snapshots unless you explicitly unlock privacy in Settings and opt in inside Share Snapshot.
              </p>
            </section>
            <section className="space-y-1.5">
              <h2 className="font-display text-lg font-bold text-app-text">
                Daily Highlight Notes
              </h2>
              <p>
                Your one-line highlight notes and symptom tags are hidden by default whenever you share your pixel grids with friends or export a snapshot PNG.
              </p>
            </section>
            <section className="space-y-1.5">
              <h2 className="font-display text-lg font-bold text-app-text">Questions or Data Requests</h2>
              <p>
                Contact us anytime at{' '}
                <a
                  href={`mailto:${SUPPORT_EMAIL}?subject=Privacy%20Inquiry`}
                  className="inline-flex items-center gap-1 font-semibold text-app-accent hover:underline"
                >
                  <Mail className="w-3.5 h-3.5" />
                  {SUPPORT_EMAIL}
                </a>
                .
              </p>
            </section>
          </div>
        ) : (
          <div className="space-y-4 text-sm text-app-muted leading-relaxed">
            <section className="space-y-1.5">
              <h2 className="font-display text-lg font-bold text-app-text">Personal Journaling</h2>
              <p>
                2027 Year in Pixels is designed for personal reflection, habit tracking, and optional sharing with friends you choose to invite or link.
              </p>
            </section>
            <section className="space-y-1.5">
              <h2 className="font-display text-lg font-bold text-app-text">Health Disclaimer</h2>
              <p>
                Cycle length averages and estimated start dates inside the Period & Cycle Tracker are informational summaries based on logged pixels and are not medical advice.
              </p>
            </section>
            <section className="space-y-1.5">
              <h2 className="font-display text-lg font-bold text-app-text">Account Safety</h2>
              <p>
                Please keep your password private and regenerate your share link anytime if you want to revoke access to a previously shared snapshot.
              </p>
            </section>
            <section className="space-y-1.5">
              <h2 className="font-display text-lg font-bold text-app-text">Contact</h2>
              <p>
                Need help? Write to{' '}
                <a
                  href={`mailto:${SUPPORT_EMAIL}?subject=Support%20Request`}
                  className="inline-flex items-center gap-1 font-semibold text-app-accent hover:underline"
                >
                  <Mail className="w-3.5 h-3.5" />
                  {SUPPORT_EMAIL}
                </a>
                .
              </p>
            </section>
          </div>
        )}
      </article>
    </div>
  );
}

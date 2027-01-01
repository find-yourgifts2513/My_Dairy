import React from 'react';
import { Check, Sparkles } from 'lucide-react';
import { JOURNAL_TEMPLATES, THEME_DEFAULT_TEMPLATE } from '../constants/journalTemplates';

export function TemplateGallery({ selectedTemplateId, userTheme = 'cozy-cottagecore', onSelectTemplate }) {
  const recommendedId = THEME_DEFAULT_TEMPLATE[userTheme];

  return (
    <div className="space-y-2.5">
      <p className="text-[11px] text-app-muted leading-snug">
        Pick a scrapbook page template. Changing templates updates background, ink, and default font automatically.
      </p>

      <div className="grid grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-0.5">
        {JOURNAL_TEMPLATES.map((tpl) => {
          const active = selectedTemplateId === tpl.id;
          const isRecommended = tpl.id === recommendedId;

          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onSelectTemplate(tpl)}
              className={`rounded-2xl border-2 overflow-hidden text-left transition hover:-translate-y-0.5 ${
                active
                  ? 'border-app-accent shadow-sm ring-2 ring-app-accent/20'
                  : 'border-app-border hover:border-app-accent/55'
              }`}
            >
              {/* Live Mini Template Preview */}
              <div
                style={{
                  backgroundColor: tpl.defaultBg,
                  color: tpl.defaultText,
                }}
                className={`relative h-16 p-2 border-b border-black/10 ${tpl.className}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex -space-x-1">
                    {tpl.previewSwatches.map((hex) => (
                      <span
                        key={hex}
                        className="w-3.5 h-3.5 rounded-full border border-white shadow-sm"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  {active && (
                    <span
                      className="w-4 h-4 rounded-full bg-app-accent flex items-center justify-center shadow"
                      style={{ color: 'var(--accent-contrast)' }}
                    >
                      <Check className="w-2.5 h-2.5" />
                    </span>
                  )}
                </div>

                {isRecommended && !active && (
                  <span className="mt-2 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-white/85 text-slate-800 shadow-sm">
                    <Sparkles className="w-2.5 h-2.5 text-amber-500" /> Theme Match
                  </span>
                )}
              </div>

              <div className="p-2 bg-app-surface">
                <div className="text-[11px] font-bold text-app-text truncate leading-tight">
                  {tpl.name}
                </div>
                <div className="text-[9.5px] text-app-muted truncate mt-0.5">
                  {tpl.subtitle}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

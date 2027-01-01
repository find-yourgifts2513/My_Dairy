import React from 'react';
import { RotateCcw, Type, Paintbrush, Palette } from 'lucide-react';
import {
  JOURNAL_FONTS,
  BG_COLOR_PRESETS,
  TEXT_COLOR_PRESETS,
} from '../constants/journalTemplates';

export function JournalCustomizationPanel({
  template,
  backgroundColor,
  textColor,
  fontFamily,
  onChangeBg,
  onChangeTextColor,
  onChangeFont,
  onResetStyle,
}) {
  const effectiveBg = backgroundColor || template?.defaultBg || '#FFFDF7';
  const effectiveText = textColor || template?.defaultText || '#3D3124';

  return (
    <div className="space-y-4">
      {/* Font Selector */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-app-muted">
          <Type className="w-3.5 h-3.5 text-app-accent" />
          Font Style
        </div>
        <div className="grid grid-cols-1 gap-1.5">
          {JOURNAL_FONTS.map((f) => {
            const active = fontFamily === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onChangeFont(f.id)}
                className={`flex items-center justify-between px-3 py-2 rounded-xl border text-left transition ${
                  active
                    ? 'border-app-accent bg-app-accentSoft shadow-sm'
                    : 'border-app-border bg-app-surfaceAlt hover:border-app-accent/55'
                }`}
              >
                <span className="text-xs font-semibold text-app-text">{f.label}</span>
                <span
                  style={{ fontFamily: f.css }}
                  className={`text-app-text ${f.id === 'handwriting' ? 'text-lg leading-none' : 'text-sm'}`}
                >
                  {f.sample}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Page Background Color */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-app-muted">
            <Paintbrush className="w-3.5 h-3.5 text-app-accent" />
            Page Colour
          </span>
          <label className="text-[10px] font-semibold text-app-accent cursor-pointer hover:underline flex items-center gap-1">
            Custom
            <input
              type="color"
              value={effectiveBg}
              onChange={(e) => onChangeBg(e.target.value.toUpperCase())}
              className="w-4 h-4 rounded cursor-pointer border-0 bg-transparent p-0"
              aria-label="Pick custom page background color"
            />
          </label>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {BG_COLOR_PRESETS.map((hex) => {
            const active = effectiveBg.toUpperCase() === hex.toUpperCase();
            return (
              <button
                key={hex}
                type="button"
                onClick={() => onChangeBg(hex)}
                title={hex}
                aria-label={`Set page background to ${hex}`}
                style={{ backgroundColor: hex }}
                className={`w-7 h-7 rounded-full border-2 transition hover:scale-110 ${
                  active ? 'border-app-accent ring-2 ring-app-accent/30 scale-105' : 'border-black/15'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Ink / Text Color */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-app-muted">
            <Palette className="w-3.5 h-3.5 text-app-accent" />
            Ink Colour
          </span>
          <label className="text-[10px] font-semibold text-app-accent cursor-pointer hover:underline flex items-center gap-1">
            Custom
            <input
              type="color"
              value={effectiveText}
              onChange={(e) => onChangeTextColor(e.target.value.toUpperCase())}
              className="w-4 h-4 rounded cursor-pointer border-0 bg-transparent p-0"
              aria-label="Pick custom text ink color"
            />
          </label>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {TEXT_COLOR_PRESETS.map((hex) => {
            const active = effectiveText.toUpperCase() === hex.toUpperCase();
            return (
              <button
                key={hex}
                type="button"
                onClick={() => onChangeTextColor(hex)}
                title={hex}
                aria-label={`Set text ink color to ${hex}`}
                style={{ backgroundColor: hex }}
                className={`w-7 h-7 rounded-full border-2 transition hover:scale-110 ${
                  active ? 'border-app-accent ring-2 ring-app-accent/30 scale-105' : 'border-black/20'
                }`}
              />
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={onResetStyle}
        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-app-border bg-app-surfaceAlt hover:border-app-accent text-app-muted hover:text-app-text transition"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        Reset to {template?.name || 'Template'} Defaults
      </button>
    </div>
  );
}

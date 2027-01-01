import React, { useState, useRef, useEffect } from 'react';
import {
  Bold,
  Italic,
  Underline,
  List,
  Quote,
  RemoveFormatting,
  Sparkles,
  LayoutTemplate,
  Palette,
  Lock,
  Check,
  Loader2,
} from 'lucide-react';
import {
  getJournalTemplate,
  getJournalFontCss,
} from '../constants/journalTemplates';
import { getCanonicalStickerAssetUrl } from '../constants/stickerAssets';
import { StickerCanvas } from './StickerCanvas';
import { StickerToolbar } from './StickerToolbar';
import { StickerPicker } from './StickerPicker';
import { TemplateGallery } from './TemplateGallery';
import { JournalCustomizationPanel } from './JournalCustomizationPanel';

export function JournalEditor({
  dateLabel,
  trackerName,
  isPrivate = false,
  selectedColor,
  userTheme = 'cozy-cottagecore',
  templateId,
  backgroundColor,
  fontFamily,
  textColor,
  textContent,
  placedStickers = [],
  onChangeTemplate,
  onChangeBackgroundColor,
  onChangeFontFamily,
  onChangeTextColor,
  onChangeTextContent,
  onChangePlacedStickers,
  autoSaveState = 'idle', // idle | saving | saved | error
}) {
  const [sidebarTab, setSidebarTab] = useState('stickers'); // stickers | templates | style
  const [selectedStickerId, setSelectedStickerId] = useState(null);
  const editorRef = useRef(null);

  const activeTemplate = getJournalTemplate(templateId, userTheme);
  const fontCss = getJournalFontCss(fontFamily || activeTemplate.defaultFont);
  const effectiveTextColor = textColor || activeTemplate.defaultText;
  const selectedSticker =
    placedStickers.find((s) => s.instanceId === selectedStickerId) || null;

  // Hydrate contentEditable only when the initial content changes externally (e.g., switching day)
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (el.innerHTML !== (textContent || '')) {
      el.innerHTML = textContent || '';
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateLabel, trackerName]);

  function execFormat(command) {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    try {
      document.execCommand(command, false, null);
      onChangeTextContent(el.innerHTML);
    } catch {
      // Ignore unsupported execCommand in rare browsers
    }
  }

  function handleSelectTemplate(tpl) {
    onChangeTemplate(tpl.id);
    onChangeBackgroundColor(tpl.defaultBg);
    onChangeTextColor(tpl.defaultText);
    onChangeFontFamily(tpl.defaultFont);
  }

  function handleAddSticker(stickerId) {
    if (placedStickers.length >= 30) return;
    const maxZ = placedStickers.reduce((max, s) => Math.max(max, s.zIndex || 1), 0);
    // Stagger new sticker positions gently so stacked clicks don't hide each other
    const offset = (placedStickers.length % 5) * 6;
    const newSticker = {
      instanceId: `stk_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      stickerId,
      assetUrl: getCanonicalStickerAssetUrl(stickerId),
      x: Math.min(82, 48 + offset),
      y: Math.min(82, 54 + (offset % 18)),
      width: 78,
      height: 78,
      rotation: Math.round((Math.random() - 0.5) * 14),
      zIndex: maxZ + 1,
    };
    onChangePlacedStickers([...placedStickers, newSticker]);
    setSelectedStickerId(newSticker.instanceId);
  }

  function handleUpdateSticker(instanceId, patch) {
    onChangePlacedStickers(
      placedStickers.map((s) => (s.instanceId === instanceId ? { ...s, ...patch } : s))
    );
  }

  function handleDeleteSticker(instanceId) {
    onChangePlacedStickers(placedStickers.filter((s) => s.instanceId !== instanceId));
    if (selectedStickerId === instanceId) setSelectedStickerId(null);
  }

  function handleDuplicateSticker(sticker) {
    if (!sticker || placedStickers.length >= 30) return;
    const maxZ = placedStickers.reduce((max, s) => Math.max(max, s.zIndex || 1), 0);
    const copy = {
      ...sticker,
      instanceId: `stk_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      x: Math.min(92, Number((sticker.x + 6).toFixed(2))),
      y: Math.min(92, Number((sticker.y + 6).toFixed(2))),
      zIndex: maxZ + 1,
    };
    onChangePlacedStickers([...placedStickers, copy]);
    setSelectedStickerId(copy.instanceId);
  }

  function handleBringForward(sticker) {
    const maxZ = placedStickers.reduce((max, s) => Math.max(max, s.zIndex || 1), 1);
    handleUpdateSticker(sticker.instanceId, { zIndex: Math.min(999, Math.max(sticker.zIndex + 1, maxZ + 1)) });
  }

  function handleSendBackward(sticker) {
    handleUpdateSticker(sticker.instanceId, { zIndex: Math.max(1, (sticker.zIndex || 1) - 1) });
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-4 items-start">
      {/* Left: Scrapbook Canvas + Toolbar + Rich Text Controls */}
      <div className="space-y-2.5 min-w-0">
        {/* Rich Text Formatting Bar + Auto-Save Status */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-2 rounded-2xl bg-app-surfaceAlt border border-app-border">
          <div className="flex flex-wrap items-center gap-1" role="toolbar" aria-label="Text formatting">
            <button
              type="button"
              onClick={() => execFormat('bold')}
              title="Bold"
              aria-label="Bold"
              className="p-1.5 rounded-lg hover:bg-app-surface text-app-text transition"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => execFormat('italic')}
              title="Italic"
              aria-label="Italic"
              className="p-1.5 rounded-lg hover:bg-app-surface text-app-text transition"
            >
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => execFormat('underline')}
              title="Underline"
              aria-label="Underline"
              className="p-1.5 rounded-lg hover:bg-app-surface text-app-text transition"
            >
              <Underline className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => execFormat('insertUnorderedList')}
              title="Bullet list"
              aria-label="Bullet list"
              className="p-1.5 rounded-lg hover:bg-app-surface text-app-text transition"
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Quote"
              aria-label="Quote block"
              onMouseDown={(e) => {
                e.preventDefault();
                const el = editorRef.current;
                if (!el) return;
                el.focus();
                try {
                  document.execCommand('formatBlock', false, 'blockquote');
                  onChangeTextContent(el.innerHTML);
                } catch {
                  // Ignore unsupported browsers
                }
              }}
              className="p-1.5 rounded-lg hover:bg-app-surface text-app-text transition"
            >
              <Quote className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => execFormat('removeFormat')}
              title="Clear formatting"
              aria-label="Clear text formatting"
              className="p-1.5 rounded-lg hover:bg-app-surface text-app-muted hover:text-app-text transition"
            >
              <RemoveFormatting className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-semibold">
            {autoSaveState === 'saving' && (
              <span className="inline-flex items-center gap-1 text-app-muted">
                <Loader2 className="w-3 h-3 animate-spin" /> Auto-saving...
              </span>
            )}
            {autoSaveState === 'saved' && (
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <Check className="w-3 h-3" /> Layout saved
              </span>
            )}
            {autoSaveState === 'error' && (
              <span className="text-app-danger">Auto-save failed</span>
            )}
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-app-surface border border-app-border text-app-muted">
              <Lock className="w-2.5 h-2.5" /> Private
            </span>
          </div>
        </div>

        {/* Selected Sticker Contextual Toolbar */}
        {selectedSticker && (
          <StickerToolbar
            sticker={selectedSticker}
            onBringForward={() => handleBringForward(selectedSticker)}
            onSendBackward={() => handleSendBackward(selectedSticker)}
            onRotate={(delta) => {
              let next = selectedSticker.rotation + delta;
              if (next > 180) next -= 360;
              if (next < -180) next += 360;
              handleUpdateSticker(selectedSticker.instanceId, { rotation: next });
            }}
            onResetRotation={() => handleUpdateSticker(selectedSticker.instanceId, { rotation: 0 })}
            onScale={(delta) => {
              const nextSize = Math.min(220, Math.max(32, selectedSticker.width + delta));
              handleUpdateSticker(selectedSticker.instanceId, { width: nextSize, height: nextSize });
            }}
            onDuplicate={() => handleDuplicateSticker(selectedSticker)}
            onDelete={() => handleDeleteSticker(selectedSticker.instanceId)}
            onClose={() => setSelectedStickerId(null)}
            canDuplicate={placedStickers.length < 30}
          />
        )}

        {/* Interactive Scrapbook Canvas */}
        <StickerCanvas
          template={activeTemplate}
          backgroundColor={backgroundColor}
          textColor={effectiveTextColor}
          stickers={placedStickers}
          selectedId={selectedStickerId}
          onSelectSticker={setSelectedStickerId}
          onUpdateSticker={handleUpdateSticker}
          onDeleteSticker={handleDeleteSticker}
        >
          {/* Diary Page Header inside Canvas */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-current/15">
            <div className="min-w-0">
              <div
                style={{ fontFamily: fontCss }}
                className="text-lg sm:text-xl font-bold leading-tight truncate"
              >
                {dateLabel}
              </div>
              <div className="text-[11px] opacity-70 font-medium flex items-center gap-1.5 mt-0.5">
                <span>{trackerName}</span>
                {isPrivate && <span>• Strictly Private</span>}
              </div>
            </div>

            {selectedColor && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/75 text-slate-800 shadow-sm border border-black/10 shrink-0">
                <span
                  className="w-3 h-3 rounded-full border border-black/15"
                  style={{ backgroundColor: selectedColor.hex }}
                />
                {selectedColor.label}
              </span>
            )}
          </div>

          {/* Rich Text Writing Area */}
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            role="textbox"
            aria-multiline="true"
            aria-label="Private diary writing area"
            data-placeholder="Dear 2027 diary... write about your day, feelings, gratitude, or tiny wins. Then decorate with stickers from the sidebar!"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedStickerId(null);
            }}
            onInput={(e) => onChangeTextContent(e.currentTarget.innerHTML)}
            style={{
              fontFamily: fontCss,
              color: effectiveTextColor,
              fontSize: fontFamily === 'handwriting' ? '1.3rem' : '0.95rem',
            }}
            className="journal-richtext relative min-h-[260px] sm:min-h-[300px] outline-none leading-relaxed break-words"
          />
        </StickerCanvas>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-app-muted px-1">
          <span>{placedStickers.length} / 30 stickers placed</span>
          <span className="hidden sm:inline">
            Tip: Select a sticker → drag corner to resize, top handle to rotate, or arrow keys to nudge.
          </span>
        </div>
      </div>

      {/* Right: Collapsible Aesthetic Sidebar */}
      <aside className="rounded-2xl bg-app-surface border border-app-border p-3 space-y-3 min-w-0">
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-app-surfaceAlt border border-app-border">
          {[
            { id: 'stickers', label: 'Stickers', icon: Sparkles },
            { id: 'templates', label: 'Templates', icon: LayoutTemplate },
            { id: 'style', label: 'Style', icon: Palette },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = sidebarTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSidebarTab(tab.id)}
                className={`inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-[11px] font-semibold transition ${
                  active
                    ? 'bg-app-surface text-app-text shadow-sm'
                    : 'text-app-muted hover:text-app-text'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {sidebarTab === 'stickers' && (
          <StickerPicker
            userTheme={userTheme}
            onAddSticker={handleAddSticker}
            maxReached={placedStickers.length >= 30}
          />
        )}

        {sidebarTab === 'templates' && (
          <TemplateGallery
            selectedTemplateId={activeTemplate.id}
            userTheme={userTheme}
            onSelectTemplate={handleSelectTemplate}
          />
        )}

        {sidebarTab === 'style' && (
          <JournalCustomizationPanel
            template={activeTemplate}
            backgroundColor={backgroundColor}
            textColor={textColor}
            fontFamily={fontFamily || activeTemplate.defaultFont}
            onChangeBg={onChangeBackgroundColor}
            onChangeTextColor={onChangeTextColor}
            onChangeFont={onChangeFontFamily}
            onResetStyle={() => handleSelectTemplate(activeTemplate)}
          />
        )}
      </aside>
    </div>
  );
}

import { useState, useRef, useEffect, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { SavedWheel } from '../data/presetWheels';
import type { WheelOption } from '../data/wheelSegments';

type SavedWheelsManagerProps = {
  savedWheels: SavedWheel[];
  activeOptions: WheelOption[];
  onLoadWheel: (options: WheelOption[]) => void;
  onSaveWheel: (name: string, options: WheelOption[], icon?: string) => SavedWheel;
  onRenameWheel: (id: string, newName: string, newIcon?: string) => void;
  onDeleteWheel: (id: string) => void;
  onDuplicateWheel: (id: string) => void;
  onExportJSON: (targetId?: string) => string;
  onImportJSON: (jsonString: string) => { ok: true; count: number } | { ok: false; error: string };
  onRestoreDefaults: () => void;
  disabled?: boolean;
};

const commonIcons = ['🏖️', '📚', '🍕', '🎬', '🍷', '🎡', '🎮', '💪', '🧹', '🎉', '✈️', '🛒'];

export const SavedWheelsManager = memo(function SavedWheelsManager({
  savedWheels,
  activeOptions,
  onLoadWheel,
  onSaveWheel,
  onRenameWheel,
  onDeleteWheel,
  onDuplicateWheel,
  onExportJSON,
  onImportJSON,
  onRestoreDefaults,
  disabled = false,
}: SavedWheelsManagerProps) {
  const [activeLoadedId, setActiveLoadedId] = useState<string | null>(null);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [saveIcon, setSaveIcon] = useState('🎡');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editIcon, setEditIcon] = useState('🎡');

  const [showImportArea, setShowImportArea] = useState(false);
  const [importText, setImportText] = useState('');
  const [importFeedback, setImportFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  useEffect(() => {
    const activeTimers = timersRef.current;
    return () => {
      activeTimers.forEach((t) => clearTimeout(t));
    };
  }, []);

  const addTimer = (fn: () => void, ms: number) => {
    const t = setTimeout(() => {
      fn();
      timersRef.current.delete(t);
    }, ms);
    timersRef.current.add(t);
  };

  const handleQuickLoad = (w: SavedWheel) => {
    if (disabled) return;
    onLoadWheel(w.options);
    setActiveLoadedId(w.id);
    addTimer(() => setActiveLoadedId((prev) => (prev === w.id ? null : prev)), 2200);
  };

  const handleConfirmSave = (e: React.FormEvent) => {
    e.preventDefault();
    const name = saveName.trim() || 'Custom Wheel';
    const saved = onSaveWheel(name, activeOptions, saveIcon);
    setShowSaveModal(false);
    setSaveName('');
    setActiveLoadedId(saved.id);
    addTimer(() => setActiveLoadedId((prev) => (prev === saved.id ? null : prev)), 2200);
  };

  const handleStartRename = (w: SavedWheel, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(w.id);
    setEditName(w.name);
    setEditIcon(w.icon || '🎡');
  };

  const handleConfirmRename = (id: string, e: React.FormEvent) => {
    e.preventDefault();
    if (editName.trim()) {
      onRenameWheel(id, editName, editIcon);
    }
    setEditingId(null);
  };

  const handleDownloadJSON = (w?: SavedWheel) => {
    const jsonStr = onExportJSON(w ? w.id : undefined);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = w
      ? `wheel-preset-${w.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}.json`
      : 'saved-wheels-library.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const res = onImportJSON(content);
        if (res.ok) {
          setImportFeedback({ ok: true, msg: `Successfully imported ${res.count} wheel(s)!` });
          addTimer(() => setImportFeedback(null), 3500);
          setShowImportArea(false);
        } else {
          setImportFeedback({ ok: false, msg: res.error });
        }
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handlePasteImport = () => {
    if (!importText.trim()) return;
    const res = onImportJSON(importText);
    if (res.ok) {
      setImportFeedback({ ok: true, msg: `Successfully imported ${res.count} wheel(s)!` });
      setImportText('');
      addTimer(() => setImportFeedback(null), 3500);
      setShowImportArea(false);
    } else {
      setImportFeedback({ ok: false, msg: res.error });
    }
  };

  return (
    <section className="rounded-xl border border-slate-200/80 bg-white/80 p-5 shadow-sm backdrop-blur dark:border-white/10 dark:bg-zinc-900/60">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            🎡 Presets & Saved Wheels
          </h2>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-zinc-400">
            Switch presets instantly, save your custom wheels, or import & export JSON
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={disabled || activeOptions.length === 0}
            onClick={() => setShowSaveModal(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white shadow transition-all hover:bg-indigo-500 active:scale-95 disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            <span>💾 Save Current Wheel</span>
          </button>

          <button
            type="button"
            disabled={disabled}
            onClick={() => setShowImportArea(!showImportArea)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 transition-all hover:bg-slate-200 dark:border-white/15 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
          >
            <span>📥 Import JSON</span>
          </button>

          <button
            type="button"
            disabled={disabled || savedWheels.length === 0}
            onClick={() => handleDownloadJSON()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 transition-all hover:bg-slate-200 dark:border-white/15 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
          >
            <span>📤 Export All ({savedWheels.length})</span>
          </button>
        </div>
      </div>

      {/* Import/Export Feedback alert */}
      <AnimatePresence>
        {importFeedback && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`mt-3 rounded-lg border p-3 text-xs font-semibold ${
              importFeedback.ok
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-300'
            }`}
          >
            {importFeedback.msg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Save Modal Inline Popover */}
      <AnimatePresence>
        {showSaveModal && (
          <motion.form
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            onSubmit={handleConfirmSave}
            className="mt-4 rounded-xl border border-indigo-500/40 bg-indigo-50/70 p-4 shadow-inner dark:border-indigo-400/30 dark:bg-indigo-950/40"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-200">
                💾 Save Preset to Library
              </p>
              <button
                type="button"
                onClick={() => setShowSaveModal(false)}
                className="text-xs font-bold text-slate-500 hover:text-slate-700 dark:text-zinc-400 dark:hover:text-zinc-200"
              >
                ✕ Close
              </button>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <div className="flex flex-wrap gap-1">
                {commonIcons.map((ic) => (
                  <button
                    key={ic}
                    type="button"
                    onClick={() => setSaveIcon(ic)}
                    className={`rounded-lg p-1 text-base transition-all ${
                      saveIcon === ic
                        ? 'bg-indigo-600 text-white shadow ring-2 ring-indigo-300 dark:bg-indigo-500'
                        : 'bg-white/60 hover:bg-white dark:bg-zinc-800/80 dark:hover:bg-zinc-700'
                    }`}
                  >
                    {ic}
                  </button>
                ))}
              </div>
              <input
                type="text"
                required
                placeholder="Preset Name (e.g., Weekend Fun)"
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-white/15 dark:bg-zinc-800 dark:text-white"
              />
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white shadow hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400"
              >
                Save Wheel
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Import Area Inline Popover */}
      <AnimatePresence>
        {showImportArea && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="mt-4 rounded-xl border border-slate-300/80 bg-slate-100/80 p-4 dark:border-white/10 dark:bg-zinc-800/60"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-zinc-200">
                📥 Import Presets from JSON
              </p>
              <button
                type="button"
                onClick={() => setShowImportArea(false)}
                className="text-xs font-bold text-slate-500 hover:text-slate-700 dark:text-zinc-400 dark:hover:text-zinc-200"
              >
                ✕ Close
              </button>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-lg bg-teal-600 px-3.5 py-1.5 text-xs font-bold text-white shadow hover:bg-teal-500 dark:bg-teal-500"
              >
                📁 Select .JSON File
              </button>
              <span className="text-xs text-slate-500 dark:text-zinc-400">or paste JSON code below:</span>
            </div>
            <textarea
              rows={3}
              placeholder='Paste exported wheels JSON (e.g. {"wheels": [...]}) here...'
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              className="mt-2.5 w-full rounded-lg border border-slate-300 bg-white p-2.5 font-mono text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 dark:border-white/15 dark:bg-zinc-900 dark:text-white"
            />
            {importText.trim() && (
              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handlePasteImport}
                  className="rounded-lg bg-teal-600 px-4 py-1.5 text-xs font-bold text-white shadow hover:bg-teal-500 dark:bg-teal-500"
                >
                  Import Pasted JSON
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grid of Saved Wheels */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {savedWheels.map((w: SavedWheel) => {
          const isLoaded = activeLoadedId === w.id;
          const isEditing = editingId === w.id;

          if (isEditing) {
            return (
              <motion.form
                key={w.id}
                onSubmit={(e) => handleConfirmRename(w.id, e)}
                className="flex flex-col justify-between rounded-xl border border-indigo-500 bg-indigo-50/80 p-3 shadow-md dark:border-indigo-400 dark:bg-zinc-800"
              >
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                    ✏️ Rename Wheel
                  </p>
                  <div className="mt-2 flex items-center gap-1.5">
                    <select
                      aria-label="Select preset icon"
                      value={editIcon}
                      onChange={(e) => setEditIcon(e.target.value)}
                      className="rounded border border-slate-300 bg-white py-1 px-1.5 text-base dark:border-white/15 dark:bg-zinc-900 dark:text-white"
                    >
                      {commonIcons.map((ic) => (
                        <option key={ic} value={ic}>
                          {ic}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-white/15 dark:bg-zinc-900 dark:text-white"
                    />
                  </div>
                </div>
                <div className="mt-3 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="rounded bg-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-300 dark:bg-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded bg-indigo-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-indigo-500 dark:bg-indigo-500"
                  >
                    Save
                  </button>
                </div>
              </motion.form>
            );
          }

          return (
            <motion.div
              key={w.id}
              whileHover={{ scale: disabled ? 1 : 1.015 }}
              whileTap={{ scale: disabled ? 1 : 0.985 }}
              onClick={() => handleQuickLoad(w)}
              className={`group relative flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all ${
                isLoaded
                  ? 'border-emerald-500 bg-emerald-500/10 shadow-md ring-2 ring-emerald-500/30 dark:border-emerald-400 dark:bg-emerald-400/15'
                  : 'border-slate-200/80 bg-slate-50/70 hover:border-slate-300 hover:shadow-sm cursor-pointer dark:border-white/10 dark:bg-zinc-800/50 dark:hover:border-white/20'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{w.icon || '🎡'}</span>
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white line-clamp-1">
                        {w.name}
                      </h3>
                      <p className="text-[10px] font-medium text-slate-500 dark:text-zinc-400">
                        {w.options.length} {w.options.length === 1 ? 'option' : 'options'}
                      </p>
                    </div>
                  </div>
                  {isLoaded && (
                    <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-2xs">
                      ⚡ Loaded!
                    </span>
                  )}
                </div>

                {/* Option label chips preview */}
                <div className="mt-3 flex flex-wrap gap-1">
                  {w.options.slice(0, 4).map((opt, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 rounded-full border border-black/5 bg-white/80 px-2 py-0.5 text-[10px] font-semibold text-slate-700 shadow-2xs dark:border-white/10 dark:bg-zinc-900/80 dark:text-zinc-300"
                    >
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: opt.color || '#38bdf8' }}
                      />
                      <span className="max-w-[70px] truncate">{opt.label}</span>
                    </span>
                  ))}
                  {w.options.length > 4 && (
                    <span className="inline-flex items-center rounded-full bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-zinc-700/80 dark:text-zinc-400">
                      +{w.options.length - 4}
                    </span>
                  )}
                </div>
              </div>

              {/* Action Toolbar on Bottom */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="mt-3.5 flex items-center justify-between border-t border-slate-200/60 pt-2.5 text-xs text-slate-500 dark:border-white/10 dark:text-zinc-400"
              >
                <span className="text-[10px] font-medium italic opacity-75">
                  Click card to load
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    title="Rename Preset"
                    disabled={disabled}
                    onClick={(e) => handleStartRename(w, e)}
                    className="rounded p-1 hover:bg-slate-200 hover:text-slate-900 dark:hover:bg-zinc-700 dark:hover:text-white"
                  >
                    ✏️
                  </button>
                  <button
                    type="button"
                    title="Duplicate Preset"
                    disabled={disabled}
                    onClick={() => onDuplicateWheel(w.id)}
                    className="rounded p-1 hover:bg-slate-200 hover:text-slate-900 dark:hover:bg-zinc-700 dark:hover:text-white"
                  >
                    📑
                  </button>
                  <button
                    type="button"
                    title="Export this Wheel to JSON"
                    disabled={disabled}
                    onClick={() => handleDownloadJSON(w)}
                    className="rounded p-1 hover:bg-slate-200 hover:text-slate-900 dark:hover:bg-zinc-700 dark:hover:text-white"
                  >
                    📤
                  </button>
                  <button
                    type="button"
                    title="Delete Preset"
                    disabled={disabled}
                    onClick={() => onDeleteWheel(w.id)}
                    className="rounded p-1 text-rose-600 hover:bg-rose-100 dark:text-rose-400 dark:hover:bg-rose-950/60"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Restore Defaults button if empty or customized */}
      <div className="mt-4 flex justify-end">
        <button
          type="button"
          disabled={disabled}
          onClick={onRestoreDefaults}
          className="text-[11px] font-bold text-slate-400 hover:text-indigo-600 dark:text-zinc-500 dark:hover:text-indigo-400 underline"
        >
          🔄 Restore Example Presets (Weekend, Study, Food, Movies, Date Night)
        </button>
      </div>
    </section>
  );
});

import { memo, FormEvent, KeyboardEvent, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { WheelOption } from '../data/wheelSegments';
import { ControlButton } from './ControlButton';

type OptionResult =
  | { ok: true }
  | { ok: false; reason: 'empty' | 'duplicate' | 'missing' };

type OptionManagerProps = {
  disabled?: boolean;
  options: WheelOption[];
  onAddOption: (label: string) => OptionResult;
  onUpdateOption: (id: string, label: string) => OptionResult;
  onDeleteOption: (id: string) => void;
  onMoveOption: (id: string, direction: -1 | 1) => void;
  onRandomizeColor: (id: string) => void;
};

function getOptionId(option: WheelOption, index: number) {
  return option.id ?? `${option.label}-${index}`;
}

function getErrorMessage(result: OptionResult) {
  if (result.ok) {
    return '';
  }

  if (result.reason === 'empty') {
    return 'Enter an option name first.';
  }

  if (result.reason === 'duplicate') {
    return 'That option already exists.';
  }

  return 'Option no longer exists.';
}

export const OptionManager = memo(function OptionManager({
  disabled = false,
  options,
  onAddOption,
  onUpdateOption,
  onDeleteOption,
  onMoveOption,
  onRandomizeColor,
}: OptionManagerProps) {
  const [newLabel, setNewLabel] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingLabel, setEditingLabel] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [error, setError] = useState('');

  function handleAddOption(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (disabled) {
      return;
    }

    const result = onAddOption(newLabel);

    setError(getErrorMessage(result));

    if (result.ok) {
      setNewLabel('');
    }
  }

  function startEditing(option: WheelOption, index: number) {
    if (disabled) {
      return;
    }

    setPendingDeleteId(null);
    setEditingId(getOptionId(option, index));
    setEditingLabel(option.label);
    setError('');
  }

  function saveEditing() {
    if (!editingId || disabled) {
      return;
    }

    const result = onUpdateOption(editingId, editingLabel);
    setError(getErrorMessage(result));

    if (result.ok) {
      setEditingId(null);
      setEditingLabel('');
    }
  }

  function handleEditKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      saveEditing();
    }

    if (event.key === 'Escape') {
      setEditingId(null);
      setEditingLabel('');
      setError('');
    }
  }

  function confirmDelete(id: string) {
    if (disabled) {
      return;
    }

    onDeleteOption(id);
    setPendingDeleteId(null);
    setError('');

    if (editingId === id) {
      setEditingId(null);
      setEditingLabel('');
    }
  }

  return (
    <section className="rounded-lg border border-white/20 bg-white/75 p-4 shadow-[0_20px_70px_rgba(15,23,42,0.16)] backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/55 sm:p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.24em] text-teal-700 dark:text-teal-300">
            Options
          </p>
          <h3 className="mt-1 text-xl font-semibold text-slate-950 dark:text-white">
            Manage choices
          </h3>
        </div>
        <span className="rounded-md bg-slate-100 px-2.5 py-1 text-sm font-medium text-slate-600 dark:bg-white/10 dark:text-zinc-300">
          {options.length}
        </span>
      </div>

      <form className="mt-5 flex flex-col gap-2 sm:flex-row" onSubmit={handleAddOption}>
        <input
          aria-label="New option"
          className="min-h-11 flex-1 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-950 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/30 dark:border-white/10 dark:bg-zinc-950/70 dark:text-white"
          disabled={disabled}
          onChange={(event) => setNewLabel(event.target.value)}
          placeholder={disabled ? 'Options locked while spinning' : 'Add option'}
          value={newLabel}
        />
        <ControlButton
          type="submit"
          className="min-h-11 border-teal-500 bg-teal-500 text-white hover:bg-teal-600 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
          disabled={disabled || !newLabel.trim()}
          label="Add option"
          onClick={(event) => {
            if (!newLabel.trim() || disabled) {
              event.preventDefault();
            }
          }}
        >
          Add
        </ControlButton>
      </form>

      <AnimatePresence mode="popLayout">
        {error ? (
          <motion.p
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 rounded-md border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-700 dark:text-rose-200"
            exit={{ opacity: 0, y: -6 }}
            initial={{ opacity: 0, y: -6 }}
          >
            {error}
          </motion.p>
        ) : null}
      </AnimatePresence>

      <motion.div className="mt-5 space-y-3" layout>
        <AnimatePresence initial={false}>
          {options.map((option, index) => {
            const id = getOptionId(option, index);
            const isEditing = editingId === id;
            const isPendingDelete = pendingDeleteId === id;

            return (
              <motion.div
                animate={{ opacity: 1, scale: 1, x: 0 }}
                className="rounded-lg border border-slate-200 bg-white/80 p-3 shadow-sm dark:border-white/10 dark:bg-zinc-950/45"
                exit={{ opacity: 0, scale: 0.96, x: 24 }}
                initial={{ opacity: 0, scale: 0.98, x: -12 }}
                key={id}
                layout
                transition={{ duration: 0.2 }}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    aria-label={`Randomize ${option.label} color`}
                    className="h-10 w-full rounded-md border border-white/30 shadow-inner transition hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-teal-300 sm:w-12"
                    disabled={disabled}
                    onClick={() => onRandomizeColor(id)}
                    style={{ backgroundColor: option.color }}
                    title="Randomize color"
                    type="button"
                  />

                  {isEditing ? (
                    <input
                      aria-label={`Edit ${option.label}`}
                      autoFocus
                      className="min-h-10 flex-1 rounded-md border border-slate-200 bg-white px-3 text-sm font-medium text-slate-950 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/30 dark:border-white/10 dark:bg-zinc-900 dark:text-white"
                      disabled={disabled}
                      onChange={(event) => setEditingLabel(event.target.value)}
                      onKeyDown={handleEditKeyDown}
                      value={editingLabel}
                    />
                  ) : (
                    <p className="min-w-0 flex-1 text-sm font-semibold text-slate-800 dark:text-zinc-100">
                      {option.label}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-2">
                    <ControlButton
                      disabled={disabled || index === 0}
                      label={`Move ${option.label} up`}
                      onClick={() => onMoveOption(id, -1)}
                    >
                      Up
                    </ControlButton>
                    <ControlButton
                      disabled={disabled || index === options.length - 1}
                      label={`Move ${option.label} down`}
                      onClick={() => onMoveOption(id, 1)}
                    >
                      Down
                    </ControlButton>
                    {isEditing ? (
                      <ControlButton disabled={disabled} label={`Save ${option.label}`} onClick={saveEditing}>
                        Save
                      </ControlButton>
                    ) : (
                      <ControlButton disabled={disabled} label={`Edit ${option.label}`} onClick={() => startEditing(option, index)}>
                        Edit
                      </ControlButton>
                    )}
                    <ControlButton
                      className="border-rose-500/40 text-rose-700 hover:bg-rose-50 dark:text-rose-200 dark:hover:bg-rose-500/20"
                      disabled={disabled}
                      label={`Delete ${option.label}`}
                      onClick={() => setPendingDeleteId(id)}
                    >
                      Delete
                    </ControlButton>
                  </div>
                </div>

                <AnimatePresence>
                  {isPendingDelete ? (
                    <motion.div
                      animate={{ opacity: 1, height: 'auto', y: 0 }}
                      className="mt-3 overflow-hidden rounded-md border border-rose-500/30 bg-rose-500/10 px-3 py-3"
                      exit={{ opacity: 0, height: 0, y: -8 }}
                      initial={{ opacity: 0, height: 0, y: -8 }}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm font-medium text-rose-800 dark:text-rose-100">
                          Delete this option?
                        </p>
                        <div className="flex gap-2">
                          <ControlButton disabled={disabled} label="Cancel delete" onClick={() => setPendingDeleteId(null)}>
                            Cancel
                          </ControlButton>
                          <ControlButton
                            className="border-rose-600 bg-rose-600 text-white hover:bg-rose-700 dark:border-rose-500 dark:bg-rose-500 dark:text-white"
                            disabled={disabled}
                            label={`Confirm delete ${option.label}`}
                            onClick={() => confirmDelete(id)}
                          >
                            Confirm
                          </ControlButton>
                        </div>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </section>
  );
});

import { memo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { SpinHistoryEntry } from '../hooks/useSpinHistory';
import { ControlButton } from './ControlButton';

type SpinHistoryProps = {
  history: SpinHistoryEntry[];
  onClear: () => void;
  onCopy: () => void;
  copied: boolean;
};

function formatTime(timestamp: number) {
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) +
    ' · ' +
    date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export const SpinHistory = memo(function SpinHistory({ history, onClear, onCopy, copied }: SpinHistoryProps) {
  return (
    <motion.section
      aria-labelledby="spin-history-heading"
      className="mt-8 rounded-2xl border border-slate-200/80 bg-white/80 p-6 shadow-sm backdrop-blur-xl transition-colors duration-300 dark:border-white/10 dark:bg-zinc-900/60"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h3
              id="spin-history-heading"
              className="text-xl font-bold tracking-tight text-slate-900 dark:text-white"
            >
              Spin History
            </h3>
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-zinc-800 dark:text-zinc-300">
              {history.length} / 100 max
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
            Recorded in LocalStorage • Newest first
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <ControlButton
            className="border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 dark:hover:text-white"
            disabled={history.length === 0}
            label="Copy spin history"
            onClick={onCopy}
          >
            {copied ? '✓ Copied!' : '📋 Copy'}
          </ControlButton>
          <ControlButton
            className="border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-900/60"
            disabled={history.length === 0}
            label="Clear spin history"
            onClick={onClear}
          >
            🗑️ Clear
          </ControlButton>
        </div>
      </div>

      {history.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 py-10 text-center dark:border-zinc-800">
          <span className="text-3xl">🎰</span>
          <p className="mt-2 text-sm font-semibold text-slate-600 dark:text-zinc-400">
            No spin records yet
          </p>
          <p className="mt-1 max-w-xs text-xs text-slate-400 dark:text-zinc-500">
            Give the wheel a spin! Every result, timestamp, mode, and option count will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="mt-5 max-h-[400px] space-y-2.5 overflow-y-auto pr-1 sm:pr-2">
          <AnimatePresence initial={false}>
            {history.map((entry, index) => (
              <motion.div
                key={entry.id}
                layout
                initial={{ opacity: 0, scale: 0.96, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="flex flex-col justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 transition-all hover:border-slate-300 dark:border-zinc-800/80 dark:bg-zinc-800/40 dark:hover:border-zinc-700 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-600 dark:bg-zinc-700 dark:text-zinc-300">
                    {index + 1}
                  </span>
                  <div
                    className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/10 shadow-sm dark:border-white/10"
                    style={{ backgroundColor: entry.winner.color || '#38bdf8' }}
                  />
                  <span className="truncate font-bold text-slate-900 dark:text-white text-base">
                    {entry.winner.label}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-zinc-400 sm:justify-end">
                  <span className="inline-flex items-center rounded-md bg-white px-2 py-1 font-medium text-slate-600 shadow-2xs border border-slate-200/60 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700/60">
                    Mode: <strong className="ml-1 text-slate-800 dark:text-white">{entry.mode}</strong>
                  </span>
                  <span className="inline-flex items-center rounded-md bg-white px-2 py-1 font-medium text-slate-600 shadow-2xs border border-slate-200/60 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700/60">
                    🎲 {entry.optionsCount} options
                  </span>
                  <span className="ml-1 whitespace-nowrap text-[11px] font-medium text-slate-400 dark:text-zinc-500">
                    {formatTime(entry.timestamp)}
                  </span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </motion.section>
  );
});

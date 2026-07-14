import { memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { WheelOption } from '../data/wheelSegments';
import { type GameplayMode, gameplayModes, getNormalizedPercentages } from '../utils/modes';

type ModeSelectorProps = {
  mode: GameplayMode;
  onSelectMode: (mode: GameplayMode) => void;
  options: WheelOption[];
  onUpdateWeight: (id: string, weight: number) => void;
  disabled?: boolean;
};

export const ModeSelector = memo(function ModeSelector({
  mode,
  onSelectMode,
  options,
  onUpdateWeight,
  disabled = false,
}: ModeSelectorProps) {
  const normalizedPercentages = getNormalizedPercentages(options);

  return (
    <section aria-labelledby="gameplay-modes-heading" className="space-y-4">
      <div>
        <h3
          id="gameplay-modes-heading"
          className="text-lg font-bold tracking-tight text-slate-900 dark:text-white"
        >
          Gameplay Modes
        </h3>
        <p className="text-xs text-slate-500 dark:text-zinc-400">
          Switch modes anytime to alter spin probabilities and wheel behaviors.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {gameplayModes.map((item) => {
          const isSelected = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelectMode(item.id)}
              className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-all ${
                isSelected
                  ? 'border-teal-500 bg-teal-50/80 shadow-xs dark:border-teal-400 dark:bg-teal-950/40'
                  : 'border-slate-200/80 bg-white/70 hover:border-slate-300 dark:border-white/10 dark:bg-zinc-900/60 dark:hover:border-zinc-700'
              } ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                  <span className="text-lg">{item.icon}</span>
                  <span>{item.label}</span>
                </span>
                {isSelected && (
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-teal-500 text-[10px] font-bold text-white dark:bg-teal-400 dark:text-zinc-950">
                    ✓
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-xs leading-5 text-slate-600 dark:text-zinc-300">
                {item.description}
              </p>
            </button>
          );
        })}
      </div>

      <AnimatePresence>
        {mode === 'Rigged' && options.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="overflow-hidden rounded-xl border border-teal-500/30 bg-teal-50/40 p-4 dark:border-teal-400/20 dark:bg-teal-950/20"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                ⚖️ Custom Rigged Probabilities
              </h4>
              <span className="text-[11px] font-medium text-teal-700 dark:text-teal-300">
                Automatically normalized to 100%
              </span>
            </div>

            <div className="mt-3.5 space-y-3">
              {options.map((option, idx) => {
                const currentWeight = option.weight ?? 20;
                const normalizedPct = normalizedPercentages[idx] ?? 0;
                const optionId = option.id ?? `${option.label}-${idx}`;

                return (
                  <div key={optionId} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <div className="flex items-center gap-2 truncate">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: option.color || '#38bdf8' }}
                        />
                        <span className="truncate text-slate-800 dark:text-zinc-200 font-bold">
                          {option.label}
                        </span>
                      </div>
                      <span className="shrink-0 font-extrabold text-teal-600 dark:text-teal-400">
                        {normalizedPct.toFixed(1)}%
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min="1"
                        max="100"
                        disabled={disabled}
                        value={currentWeight}
                        onChange={(e) => onUpdateWeight(optionId, Number(e.target.value))}
                        className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-teal-500 dark:bg-zinc-700 dark:accent-teal-400"
                      />
                      <span className="w-8 text-right text-[11px] font-semibold text-slate-400 dark:text-zinc-500">
                        {currentWeight}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
});

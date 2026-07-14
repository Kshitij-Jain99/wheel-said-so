import { memo } from 'react';
import { motion } from 'framer-motion';
import { type AppTheme, type ThemeConfig, allThemesList } from '../utils/themes';

type ThemeSelectorProps = {
  currentTheme: AppTheme;
  onSelectTheme: (theme: AppTheme) => void;
  disabled?: boolean;
};

export const ThemeSelector = memo(function ThemeSelector({
  currentTheme,
  onSelectTheme,
  disabled = false,
}: ThemeSelectorProps) {
  return (
    <section className="rounded-xl border border-slate-200/80 bg-white/80 p-5 shadow-sm backdrop-blur dark:border-white/10 dark:bg-zinc-900/60">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            🎨 Visual Theme
          </h2>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-zinc-400">
            Customize colors, wheel, needle, background & typography
          </p>
        </div>
        <span className="rounded-full bg-indigo-500/15 px-2.5 py-1 text-xs font-bold text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-300">
          6 Themes
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {allThemesList.map((t: ThemeConfig) => {
          const isSelected = currentTheme === t.name;
          return (
            <motion.button
              key={t.name}
              type="button"
              disabled={disabled}
              onClick={() => onSelectTheme(t.name)}
              whileHover={{ scale: disabled ? 1 : 1.02 }}
              whileTap={{ scale: disabled ? 1 : 0.97 }}
              className={`relative flex flex-col items-start rounded-xl border p-3 text-left transition-all ${
                isSelected
                  ? 'border-indigo-500 bg-indigo-500/10 shadow-md ring-2 ring-indigo-500/30 dark:border-indigo-400 dark:bg-indigo-400/15'
                  : 'border-slate-200/80 bg-slate-50/70 hover:border-slate-300 dark:border-white/10 dark:bg-zinc-800/50 dark:hover:border-white/20'
              } ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="text-xl">{t.icon}</span>
                {isSelected && (
                  <span className="h-2 w-2 rounded-full bg-indigo-500 ring-4 ring-indigo-500/20 dark:bg-indigo-400" />
                )}
              </div>
              <p
                className={`mt-2 text-xs font-bold tracking-tight ${
                  isSelected
                    ? 'text-indigo-900 dark:text-indigo-200'
                    : 'text-slate-800 dark:text-zinc-200'
                }`}
              >
                {t.name}
              </p>
              <p className="mt-0.5 text-[10px] leading-tight text-slate-500 dark:text-zinc-400 line-clamp-1">
                {t.description}
              </p>

              {/* Mini Color Swatches Preview */}
              <div className="mt-2.5 flex items-center gap-1">
                {t.palette.slice(0, 5).map((color, idx) => (
                  <span
                    key={idx}
                    className="h-2.5 w-2.5 rounded-full shadow-2xs border border-black/10 dark:border-white/10"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
});

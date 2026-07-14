import { memo } from 'react';
import { ControlButton } from './ControlButton';
import { type AppTheme, type ThemeConfig, allThemesList, getThemeConfig } from '../utils/themes';

type HeaderProps = {
  isDark: boolean;
  soundEnabled: boolean;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  currentTheme?: string;
  onSelectTheme?: (theme: AppTheme) => void;
};

export const Header = memo(function Header({
  isDark,
  soundEnabled,
  onToggleTheme,
  onToggleSound,
  currentTheme = 'Glassmorphism',
  onSelectTheme,
}: HeaderProps) {
  const activeConfig = getThemeConfig(currentTheme);

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-white/80 px-4 py-3 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-teal-600 dark:text-teal-400">
          Decision wheel
        </p>
        <h1 className="mt-1 text-xl font-extrabold tracking-normal text-slate-950 dark:text-white flex items-center gap-2">
          <span>Wheel Said So</span>
          <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-slate-200/80 bg-slate-100/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:border-white/10 dark:bg-zinc-800/80 dark:text-zinc-300">
            <span>{activeConfig.icon}</span>
            <span>{activeConfig.name}</span>
          </span>
        </h1>
      </div>
      <div className="flex items-center gap-2">
        {onSelectTheme ? (
          <div className="relative inline-block">
            <select
              aria-label="Select theme"
              value={currentTheme}
              onChange={(e) => onSelectTheme(e.target.value as AppTheme)}
              className="cursor-pointer appearance-none rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2 pr-8 text-xs font-bold text-slate-800 shadow-sm transition-all hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 dark:border-white/15 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
            >
              {allThemesList.map((t: ThemeConfig) => (
                <option key={t.name} value={t.name}>
                  {t.icon} {t.name}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500 dark:text-zinc-400">
              <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 20 20">
                <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
              </svg>
            </div>
          </div>
        ) : (
          <ControlButton
            label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={onToggleTheme}
          >
            {isDark ? 'Light' : 'Dark'}
          </ControlButton>
        )}

        <ControlButton
          label={soundEnabled ? 'Mute audio' : 'Unmute audio'}
          onClick={onToggleSound}
        >
          {soundEnabled ? '🔊 Sound On' : '🔇 Muted'}
        </ControlButton>
      </div>
    </header>
  );
});

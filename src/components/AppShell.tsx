import { memo, type PropsWithChildren } from 'react';
import { Header } from './Header';
import { type AppTheme, getThemeConfig } from '../utils/themes';

type AppShellProps = PropsWithChildren<{
  isDark: boolean;
  soundEnabled: boolean;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  currentTheme?: string;
  onSelectTheme?: (theme: AppTheme) => void;
}>;

export const AppShell = memo(function AppShell({
  children,
  isDark,
  soundEnabled,
  onToggleTheme,
  onToggleSound,
  currentTheme = 'Glassmorphism',
  onSelectTheme,
}: AppShellProps) {
  const activeConfig = getThemeConfig(currentTheme);

  return (
    <div
      className={`min-h-screen transition-all duration-500 ${activeConfig.appBgClass}`}
    >
      {/* Decorative background aura if Glassmorphism or Dark */}
      {currentTheme === 'Glassmorphism' && (
        <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_left,rgba(20,184,166,0.18),transparent_38%),radial-gradient(circle_at_bottom_right,rgba(244,63,94,0.15),transparent_35%)]" />
      )}
      {currentTheme === 'Cyberpunk Neon' && (
        <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_center,rgba(0,229,255,0.08),transparent_60%),linear-gradient(to_right,rgba(255,0,85,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,0,85,0.04)_1px,transparent_1px)] bg-[size:100%_100%,40px_40px,40px_40px]" />
      )}
      {currentTheme === 'Retro Arcade' && (
        <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top,rgba(255,23,68,0.14),transparent_50%),radial-gradient(circle_at_bottom,rgba(41,121,255,0.14),transparent_50%)]" />
      )}

      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-4 sm:px-6 lg:px-8">
        <Header
          currentTheme={currentTheme}
          isDark={isDark}
          onSelectTheme={onSelectTheme}
          onToggleSound={onToggleSound}
          onToggleTheme={onToggleTheme}
          soundEnabled={soundEnabled}
        />
        <main className="flex flex-1 items-center py-8 sm:py-12">
          {children}
        </main>
      </div>
    </div>
  );
});

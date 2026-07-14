import { useCallback, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AppShell } from '../components/AppShell';
import { ControlButton } from '../components/ControlButton';
import { DramaticResultCard } from '../components/DramaticResultCard';
import { ModeSelector } from '../components/ModeSelector';
import { OptionManager } from '../components/OptionManager';
import { SavedWheelsManager } from '../components/SavedWheelsManager';
import { SpinHistory } from '../components/SpinHistory';
import { ThemeSelector } from '../components/ThemeSelector';
import { WheelPreview } from '../components/WheelPreview';
import { useEasterEggs } from '../hooks/useEasterEggs';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useSavedWheels } from '../hooks/useSavedWheels';
import { useSoundPreference } from '../hooks/useSoundPreference';
import { useSpinHistory } from '../hooks/useSpinHistory';
import { type AppTheme, useTheme } from '../hooks/useTheme';
import { useWheelOptions } from '../hooks/useWheelOptions';
import { useWheelSpin } from '../hooks/useWheelSpin';
import { triggerCelebration, triggerFireworksCelebration } from '../utils/confetti';
import { type DramaticCardData, generateDramaticCardData } from '../utils/fakeStats';
import { type GameplayMode, toEmojiLabel } from '../utils/modes';
import { generateRoast } from '../utils/roasts';
import { playTick, playTouchGrassSound, playWinner } from '../utils/sounds';
import { storageKeys } from '../utils/storage';
import { triggerHaptic } from '../utils/haptics';

export function HomePage() {
  const { theme, themeConfig, isDark, setTheme } = useTheme();
  const { soundEnabled, setSoundEnabled } = useSoundPreference();
  const [gameplayMode, setGameplayMode] = useLocalStorage<GameplayMode>(
    storageKeys.gameplayMode,
    'Normal',
  );
  const [touchGrassActive, setTouchGrassActive] = useState(false);
  const [currentRoast, setCurrentRoast] = useState<string | null>(null);
  const [dramaticCard, setDramaticCard] = useState<DramaticCardData | null>(null);
  const {
    history,
    spinMode,
    setSpinMode,
    addEntry,
    clearHistory,
    copyHistory,
    copied,
  } = useSpinHistory();
  const {
    options,
    addOption,
    updateOption,
    updateWeight,
    deleteOption,
    moveOption,
    randomizeColor,
    setWheelOptions,
  } = useWheelOptions();
  const {
    savedWheels,
    saveWheel,
    renameWheel,
    deleteWheel: deleteSavedWheel,
    duplicateWheel,
    exportWheelsJSON,
    importWheelsJSON,
    resetToDefaultPresets,
  } = useSavedWheels();
  const {
    winner,
    isSpinning,
    startRotation,
    rotation,
    duration,
    spin,
    completeSpin,
    setInstantWinner,
  } = useWheelSpin();

  const {
    identicalMessage,
    paralysisMessage,
    canTouchGrass,
    touchGrassCount,
    checkAndTriggerTouchGrass,
    isSingle,
  } = useEasterEggs(options);

  const handleSpinClick = useCallback(() => {
    setTouchGrassActive(false);
    setCurrentRoast(null);
    setDramaticCard(null);

    // Easter egg: If only one option, skip spinning & auto-select
    if (isSingle && options.length === 1) {
      setInstantWinner(options[0]);
      const r = generateRoast(options[0].label);
      setCurrentRoast(r);
      setDramaticCard(generateDramaticCardData(options[0], 1, r));
      playWinner(soundEnabled);
      triggerCelebration();
      addEntry({
        winner: {
          label: gameplayMode === 'Emoji Mode' ? toEmojiLabel(options[0].label) : options[0].label,
          color: options[0].color,
        },
        optionsCount: 1,
        mode: `${gameplayMode} (Auto-Select)`,
      });
      return;
    }

    spin(options, gameplayMode);
  }, [addEntry, gameplayMode, isSingle, options, setInstantWinner, soundEnabled, spin]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag || '') ||
        (e.target as HTMLElement)?.isContentEditable
      ) {
        return;
      }
      if ((e.code === 'Space' || e.code === 'Enter') && !isSpinning && options.length > 0) {
        e.preventDefault();
        triggerHaptic('medium');
        handleSpinClick();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSpinning, options.length, handleSpinClick]);

  const triggerTouchGrassEvent = useCallback(() => {
    setTouchGrassActive(true);
    const touchGrassOption = { label: '🌱 Touch Grass', color: '#22c55e' };
    setInstantWinner(touchGrassOption);
    const r = generateRoast('🌱 Touch Grass', true);
    setCurrentRoast(r);
    setDramaticCard(generateDramaticCardData(touchGrassOption, options.length, r));
    playTouchGrassSound(soundEnabled);
    triggerFireworksCelebration();
    addEntry({
      winner: touchGrassOption,
      optionsCount: options.length,
      mode: `${gameplayMode} (Easter Egg 1/100)`,
    });
  }, [addEntry, gameplayMode, options.length, setInstantWinner, soundEnabled]);

  const handleSpinComplete = useCallback(() => {
    completeSpin();
    const triggeredGrass = checkAndTriggerTouchGrass();

    if (triggeredGrass) {
      triggerTouchGrassEvent();
    } else {
      setTouchGrassActive(false);
      playWinner(soundEnabled);
      triggerCelebration();
      if (winner) {
        const r = generateRoast(winner.label);
        setCurrentRoast(r);
        setDramaticCard(generateDramaticCardData(winner, options.length, r));
        addEntry({
          winner: {
            label: gameplayMode === 'Emoji Mode' ? toEmojiLabel(winner.label) : winner.label,
            color: winner.color,
          },
          optionsCount: options.length,
          mode: `${gameplayMode}${spinMode === 'Elimination' ? ' (Elimination)' : ''}`,
        });
      }
    }
  }, [
    completeSpin,
    checkAndTriggerTouchGrass,
    triggerTouchGrassEvent,
    soundEnabled,
    winner,
    addEntry,
    options.length,
    gameplayMode,
    spinMode,
  ]);

  const handleToggleSound = useCallback(() => {
    const nextState = !soundEnabled;
    setSoundEnabled(nextState);
    if (nextState) {
      playTick({ velocity: 600, soundEnabled: true });
    }
  }, [soundEnabled, setSoundEnabled]);

  const handleSelectTheme = useCallback((t: AppTheme) => {
    setTheme(t);
  }, [setTheme]);

  const handleToggleTheme = useCallback(() => {
    setTheme(isDark ? 'light' : 'dark');
  }, [isDark, setTheme]);

  const handleToggleSpinMode = useCallback(() => {
    setSpinMode((prev) => (prev === 'Classic' ? 'Elimination' : 'Classic'));
  }, [setSpinMode]);

  return (
    <AppShell
      currentTheme={theme}
      isDark={isDark}
      onSelectTheme={handleSelectTheme}
      onToggleSound={handleToggleSound}
      onToggleTheme={handleToggleTheme}
      soundEnabled={soundEnabled}
    >
      <section className="grid w-full items-start gap-8 lg:grid-cols-[minmax(360px,0.9fr)_minmax(380px,1fr)]">
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
          initial={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <div className="max-w-2xl">
            <p className="text-sm font-medium uppercase tracking-[0.28em] text-rose-700 dark:text-rose-300">
              Setup preview
            </p>
            <h2 className="mt-4 text-4xl font-semibold tracking-normal text-slate-950 dark:text-white sm:text-5xl">
              Wheel Said So
            </h2>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 dark:text-zinc-300">
              Manage the choices that appear on the wheel, customize gameplay modes, and spin for your destiny.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ControlButton
                className={themeConfig.buttonStyle.spin}
                disabled={isSpinning || options.length === 0}
                label={isSingle ? 'Auto-Select Option' : winner ? 'Spin wheel again' : 'Spin wheel'}
                onClick={handleSpinClick}
              >
                {isSpinning
                  ? 'Spinning...'
                  : isSingle
                    ? '⚡ Auto-Select (1 Option)'
                    : winner
                      ? 'Spin Again'
                      : 'Spin'}
              </ControlButton>
              <ControlButton
                className="border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                disabled={isSpinning}
                label="Toggle elimination rule"
                onClick={handleToggleSpinMode}
              >
                Rule: {spinMode} {spinMode === 'Classic' ? '🎲' : '⚡'}
              </ControlButton>
            </div>
          </div>

          {/* Easter Eggs Banners */}
          <AnimatePresence>
            {(identicalMessage || paralysisMessage || canTouchGrass || touchGrassCount > 0) && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-2"
              >
                {identicalMessage && (
                  <div className="flex items-center justify-between rounded-xl border border-amber-500/40 bg-amber-50/80 px-4 py-3 text-amber-900 shadow-sm dark:border-amber-400/30 dark:bg-amber-950/40 dark:text-amber-200">
                    <span className="flex items-center gap-2 text-sm font-bold">
                      <span className="text-lg">🎭</span>
                      <span>{identicalMessage}</span>
                    </span>
                  </div>
                )}
                {paralysisMessage && (
                  <div className="flex items-center justify-between rounded-xl border border-purple-500/40 bg-purple-50/80 px-4 py-3 text-purple-900 shadow-sm dark:border-purple-400/30 dark:bg-purple-950/40 dark:text-purple-200">
                    <span className="flex items-center gap-2 text-sm font-bold">
                      <span className="text-lg">🌀</span>
                      <span>{paralysisMessage}</span>
                    </span>
                  </div>
                )}
                {canTouchGrass && (
                  <div className="flex items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-50/80 px-4 py-3 text-emerald-900 shadow-sm dark:border-emerald-400/30 dark:bg-emerald-950/40 dark:text-emerald-200">
                    <div className="flex items-center gap-2 text-xs font-bold sm:text-sm">
                      <span className="text-lg">🌿</span>
                      <span>Easter Egg Combo Active: Sleep + Work + Anime! (1 in 100 spins unlock Touch Grass)</span>
                    </div>
                    <button
                      type="button"
                      disabled={isSpinning}
                      onClick={() => {
                        checkAndTriggerTouchGrass(true);
                        triggerTouchGrassEvent();
                      }}
                      className="shrink-0 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-extrabold text-white shadow hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400"
                    >
                      ✨ Trigger 1/100 Now
                    </button>
                  </div>
                )}
                {touchGrassCount > 0 && (
                  <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-100/60 px-3 py-1 text-xs font-bold text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-950/60 dark:text-emerald-300">
                    <span>🌱 Touch Grass discovered:</span>
                    <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-white dark:bg-emerald-400 dark:text-zinc-950">
                      {touchGrassCount} {touchGrassCount === 1 ? 'time' : 'times'}
                    </span>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <SavedWheelsManager
            activeOptions={options}
            disabled={isSpinning}
            onDeleteWheel={deleteSavedWheel}
            onDuplicateWheel={duplicateWheel}
            onExportJSON={exportWheelsJSON}
            onImportJSON={importWheelsJSON}
            onLoadWheel={setWheelOptions}
            onRenameWheel={renameWheel}
            onRestoreDefaults={resetToDefaultPresets}
            onSaveWheel={saveWheel}
            savedWheels={savedWheels}
          />

          <ThemeSelector
            currentTheme={theme as AppTheme}
            disabled={isSpinning}
            onSelectTheme={handleSelectTheme}
          />

          <ModeSelector
            disabled={isSpinning}
            mode={gameplayMode}
            onSelectMode={setGameplayMode}
            onUpdateWeight={updateWeight}
            options={options}
          />

          <OptionManager
            disabled={isSpinning}
            onAddOption={addOption}
            onDeleteOption={deleteOption}
            onMoveOption={moveOption}
            onRandomizeColor={randomizeColor}
            onUpdateOption={updateOption}
            options={options}
          />

          <SpinHistory
            copied={copied}
            history={history}
            onClear={clearHistory}
            onCopy={copyHistory}
          />
        </motion.div>

        <div className="lg:sticky lg:top-6">
          <WheelPreview
            duration={duration}
            isSpinning={isSpinning}
            mode={gameplayMode}
            onSpinComplete={handleSpinComplete}
            options={options}
            rotation={rotation}
            soundEnabled={soundEnabled}
            startRotation={startRotation}
            theme={theme}
            winner={winner}
          />
          <motion.div
            aria-live="polite"
            className="mx-auto mt-6 max-w-[520px] rounded-xl border px-6 py-4 text-center shadow-[0_20px_50px_rgba(15,23,42,0.12)] backdrop-blur-xl transition-all duration-700 dark:border-white/10 dark:bg-zinc-900/55"
            animate={{
              scale: !isSpinning && winner ? 1.04 : 1,
              borderColor: !isSpinning && winner?.color ? `${winner.color}88` : 'rgba(255, 255, 255, 0.2)',
              backgroundColor: !isSpinning && winner?.color ? `${winner.color}10` : 'rgba(255, 255, 255, 0.75)',
            }}
          >
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500 dark:text-zinc-400">
              {isSpinning ? 'Selecting...' : 'Winner'}
            </p>
            <motion.p
              key={isSpinning ? 'spinning' : winner?.label ?? 'idle'}
              initial={{ opacity: 0, scale: 0.85, y: 5 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', damping: 12, stiffness: 180 }}
              className="mt-2 text-3xl font-extrabold text-slate-950 dark:text-white flex items-center justify-center gap-2"
            >
              {!isSpinning && winner && (
                <span className="text-2xl">{touchGrassActive ? '✨' : '🏆'}</span>
              )}
              {isSpinning
                ? 'Choosing...'
                : winner
                  ? touchGrassActive
                    ? '🌱 Touch Grass'
                    : gameplayMode === 'Emoji Mode'
                      ? toEmojiLabel(winner.label)
                      : winner.label
                  : 'Ready'}
            </motion.p>
            {!isSpinning && winner && currentRoast && (
              <motion.div
                key={currentRoast}
                initial={{ opacity: 0, scale: 0.95, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: 'spring', damping: 14, stiffness: 200, delay: 0.1 }}
                className="mt-3.5 mx-auto max-w-[440px] rounded-lg border border-amber-500/30 bg-amber-500/15 px-4 py-2.5 text-sm font-semibold italic text-amber-950 shadow-sm dark:border-amber-400/30 dark:bg-amber-400/15 dark:text-amber-200"
              >
                🔥 "{currentRoast}"
              </motion.div>
            )}
            {!isSpinning && winner && (
              <div className="mt-2.5 space-y-1">
                {touchGrassActive && (
                  <p className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                    🎆 Secret 1/100 Easter Egg Unlocked: Touch Grass!
                  </p>
                )}
                {identicalMessage && (
                  <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                    🎭 {identicalMessage}
                  </p>
                )}
                {paralysisMessage && (
                  <p className="text-xs font-semibold text-purple-600 dark:text-purple-400">
                    🌀 {paralysisMessage}
                  </p>
                )}
                {spinMode === 'Elimination' && !touchGrassActive && (
                  <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                    ⚡ Elimination Rule: Option recorded in history as Elimination spin.
                  </p>
                )}
              </div>
            )}
          </motion.div>

          <DramaticResultCard cardData={!isSpinning && winner ? dramaticCard : null} />
        </div>
      </section>
    </AppShell>
  );
}

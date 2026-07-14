import { useCallback, useMemo } from 'react';
import type { WheelOption } from '../data/wheelSegments';
import { normalizeLabel } from '../utils/options';
import { storageKeys } from '../utils/storage';
import { useLocalStorage } from './useLocalStorage';

export function isIdenticalOptions(options: WheelOption[]): boolean {
  if (options.length <= 1) return false;
  const firstLabel = normalizeLabel(options[0].label);
  return options.every((opt) => normalizeLabel(opt.label) === firstLabel);
}

export function isSingleOption(options: WheelOption[]): boolean {
  return options.length === 1;
}

export function isDecisionParalysis(options: WheelOption[]): boolean {
  return options.length > 50;
}

export function hasTouchGrassCombo(options: WheelOption[]): boolean {
  const hasSleep = options.some((o) => o.label.toLowerCase().includes('sleep'));
  const hasWork = options.some((o) => o.label.toLowerCase().includes('work'));
  const hasAnime = options.some((o) => o.label.toLowerCase().includes('anime'));
  return hasSleep && hasWork && hasAnime;
}

export function useEasterEggs(options: WheelOption[]) {
  const [touchGrassCount, setTouchGrassCount] = useLocalStorage<number>(
    storageKeys.touchGrassCount,
    0,
  );

  const identicalMessage = useMemo(() => {
    if (isIdenticalOptions(options)) {
      return "You're clearly decided already.";
    }
    return null;
  }, [options]);

  const paralysisMessage = useMemo(() => {
    if (isDecisionParalysis(options)) {
      return 'Decision paralysis unlocked.';
    }
    return null;
  }, [options]);

  const canTouchGrass = useMemo(() => hasTouchGrassCombo(options), [options]);

  const checkAndTriggerTouchGrass = useCallback(
    (force = false): boolean => {
      if (!canTouchGrass && !force) return false;
      // 1 in 100 spins (or forced test)
      if (force || Math.random() < 0.01) {
        setTouchGrassCount((prev) => prev + 1);
        return true;
      }
      return false;
    },
    [canTouchGrass, setTouchGrassCount],
  );

  const isSingle = useMemo(() => isSingleOption(options), [options]);

  return {
    identicalMessage,
    paralysisMessage,
    canTouchGrass,
    touchGrassCount,
    checkAndTriggerTouchGrass,
    isSingle,
  };
}

import { useCallback, useState } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { storageKeys } from '../utils/storage';

export type SpinMode = 'Classic' | 'Elimination';

export interface SpinHistoryEntry {
  id: string;
  winner: {
    label: string;
    color?: string;
  };
  timestamp: number;
  optionsCount: number;
  mode: SpinMode | string;
}

export function useSpinHistory() {
  const [history, setHistory] = useLocalStorage<SpinHistoryEntry[]>(
    storageKeys.spinHistory,
    [],
  );
  const [spinMode, setSpinMode] = useLocalStorage<SpinMode>(
    storageKeys.spinMode,
    'Classic',
  );
  const [copied, setCopied] = useState(false);

  const addEntry = useCallback(
    (entry: {
      winner: { label: string; color?: string };
      optionsCount: number;
      mode: SpinMode | string;
    }) => {
      setHistory((currentHistory) => {
        const newEntry: SpinHistoryEntry = {
          id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
          winner: entry.winner,
          timestamp: Date.now(),
          optionsCount: entry.optionsCount,
          mode: entry.mode,
        };
        return [newEntry, ...currentHistory].slice(0, 100);
      });
    },
    [setHistory],
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, [setHistory]);

  const copyHistory = useCallback(async () => {
    if (history.length === 0) return false;

    const formattedText = [
      '=== Wheel Said So - Spin History ===',
      ...history.map((entry, idx) => {
        const dateStr = new Date(entry.timestamp).toLocaleString();
        return `${idx + 1}. Winner: "${entry.winner.label}" | Mode: ${entry.mode} | Options: ${entry.optionsCount} | Time: ${dateStr}`;
      }),
    ].join('\n');

    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(formattedText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
        return true;
      }
    } catch {
      // Fallback or ignore if clipboard permission denied
    }
    return false;
  }, [history]);

  return {
    history,
    spinMode,
    setSpinMode,
    addEntry,
    clearHistory,
    copyHistory,
    copied,
  };
}

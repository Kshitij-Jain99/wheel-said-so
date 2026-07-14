import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { storageKeys } from '../utils/storage';
import { type SavedWheel, defaultSavedWheels } from '../data/presetWheels';
import type { WheelOption } from '../data/wheelSegments';

export function useSavedWheels() {
  const [savedWheels, setSavedWheels] = useLocalStorage<SavedWheel[]>(
    storageKeys.savedWheels,
    defaultSavedWheels,
  );

  const saveWheel = useCallback(
    (name: string, options: WheelOption[], icon = '🎡'): SavedWheel => {
      const cleanName = name.trim() || 'My Custom Wheel';
      const newWheelId = `wheel-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      let nextWheel: SavedWheel = {
        id: newWheelId,
        name: cleanName,
        icon,
        options: options.map((o, idx) => ({
          ...o,
          id: o.id ?? `opt-${Date.now()}-${idx}`,
        })),
        updatedAt: Date.now(),
      };

      setSavedWheels((prev) => {
        const existingIdx = prev.findIndex(
          (w) => w.name.toLowerCase() === cleanName.toLowerCase(),
        );

        if (existingIdx >= 0) {
          nextWheel = {
            ...nextWheel,
            id: prev[existingIdx].id,
            icon: prev[existingIdx].icon || icon,
          };
          const copy = [...prev];
          copy[existingIdx] = nextWheel;
          return copy;
        }

        return [nextWheel, ...prev];
      });

      return nextWheel;
    },
    [setSavedWheels],
  );

  const renameWheel = useCallback(
    (id: string, newName: string, newIcon?: string) => {
      const cleanName = newName.trim();
      if (!cleanName) return false;

      setSavedWheels((prev) =>
        prev.map((w) =>
          w.id === id
            ? {
                ...w,
                name: cleanName,
                icon: newIcon !== undefined ? newIcon : w.icon,
                updatedAt: Date.now(),
              }
            : w,
        ),
      );
      return true;
    },
    [setSavedWheels],
  );

  const deleteWheel = useCallback(
    (id: string) => {
      setSavedWheels((prev) => prev.filter((w) => w.id !== id));
    },
    [setSavedWheels],
  );

  const duplicateWheel = useCallback(
    (id: string): SavedWheel | null => {
      let dup: SavedWheel | null = null;
      setSavedWheels((prev) => {
        const target = prev.find((w) => w.id === id);
        if (!target) return prev;

        dup = {
          id: `wheel-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: `${target.name} (Copy)`,
          icon: target.icon || '🎡',
          options: target.options.map((o, idx) => ({
            ...o,
            id: `opt-${Date.now()}-${idx}`,
          })),
          updatedAt: Date.now(),
        };

        return [dup, ...prev];
      });
      return dup;
    },
    [setSavedWheels],
  );

  const exportWheelsJSON = useCallback(
    (targetId?: string): string => {
      const dataToExport = targetId
        ? savedWheels.filter((w) => w.id === targetId)
        : savedWheels;
      return JSON.stringify(
        {
          version: '1.0',
          exportedAt: new Date().toISOString(),
          wheels: dataToExport,
        },
        null,
        2,
      );
    },
    [savedWheels],
  );

  const importWheelsJSON = useCallback(
    (jsonString: string): { ok: true; count: number } | { ok: false; error: string } => {
      try {
        const parsed = JSON.parse(jsonString) as unknown;
        let listToImport: Record<string, unknown>[] = [];

        if (Array.isArray(parsed)) {
          listToImport = parsed as Record<string, unknown>[];
        } else if (parsed && typeof parsed === 'object' && 'wheels' in parsed && Array.isArray((parsed as Record<string, unknown>).wheels)) {
          listToImport = (parsed as Record<string, unknown>).wheels as Record<string, unknown>[];
        } else if (parsed && typeof parsed === 'object' && 'options' in parsed && Array.isArray((parsed as Record<string, unknown>).options) && typeof (parsed as Record<string, unknown>).name === 'string') {
          // Single saved wheel object
          listToImport = [parsed as Record<string, unknown>];
        } else {
          return { ok: false, error: 'Invalid JSON structure: missing wheels or options array.' };
        }

        const validWheels: SavedWheel[] = [];
        for (const item of listToImport) {
          if (!item || typeof item !== 'object' || !('options' in item) || !Array.isArray(item.options) || item.options.length === 0) {
            continue;
          }
          validWheels.push({
            id: typeof item.id === 'string' && item.id ? item.id : `wheel-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name: typeof item.name === 'string' && item.name.trim() ? item.name.trim() : 'Imported Wheel',
            icon: typeof item.icon === 'string' ? item.icon : '🎡',
            options: item.options.map((o: unknown, idx: number) => {
              const opt = (o && typeof o === 'object' ? o : {}) as Record<string, unknown>;
              return {
                id: typeof opt.id === 'string' ? opt.id : `opt-${Date.now()}-${idx}`,
                label: typeof opt.label === 'string' ? opt.label : `Option ${idx + 1}`,
                color: typeof opt.color === 'string' ? opt.color : '#38bdf8',
                weight: typeof opt.weight === 'number' ? opt.weight : 20,
              };
            }),
            updatedAt: typeof item.updatedAt === 'number' ? item.updatedAt : Date.now(),
          });
        }

        if (validWheels.length === 0) {
          return { ok: false, error: 'No valid wheel presets found inside JSON data.' };
        }

        setSavedWheels((prev) => {
          // Merge imported with existing, avoiding exact id collisions by generating new IDs if collision
          const existingIds = new Set(prev.map((w) => w.id));
          const toAdd = validWheels.map((w) => {
            if (existingIds.has(w.id)) {
              return { ...w, id: `wheel-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` };
            }
            return w;
          });
          return [...toAdd, ...prev];
        });

        return { ok: true, count: validWheels.length };
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to parse JSON file.';
        return { ok: false, error: errorMsg };
      }
    },
    [setSavedWheels],
  );

  const resetToDefaultPresets = useCallback(() => {
    setSavedWheels(defaultSavedWheels);
  }, [setSavedWheels]);

  return {
    savedWheels,
    saveWheel,
    renameWheel,
    deleteWheel,
    duplicateWheel,
    exportWheelsJSON,
    importWheelsJSON,
    resetToDefaultPresets,
  };
}

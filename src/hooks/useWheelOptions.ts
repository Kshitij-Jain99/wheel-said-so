import { useCallback, useMemo } from 'react';
import { defaultOptions, type WheelOption } from '../data/wheelSegments';
import { useLocalStorage } from './useLocalStorage';
import { storageKeys } from '../utils/storage';
import { createOption, hasDuplicateLabel } from '../utils/options';
import { createRandomColor } from '../utils/colors';

type OptionResult =
  | { ok: true }
  | { ok: false; reason: 'empty' | 'duplicate' | 'missing' };

function ensureOptionsHaveIds(list: WheelOption[]): Required<WheelOption>[] {
  return list.map((opt, index) => ({
    id: opt.id ?? `${opt.label}-${index}`,
    label: opt.label,
    color: opt.color ?? createRandomColor(),
    weight: opt.weight ?? 20,
  }));
}

export function useWheelOptions() {
  const [rawOptions, setRawOptions] = useLocalStorage<WheelOption[]>(
    storageKeys.wheelSegments,
    defaultOptions,
  );

  const options = useMemo(() => ensureOptionsHaveIds(rawOptions), [rawOptions]);

  const addOption = useCallback((label: string): OptionResult => {
    const nextLabel = label.trim();

    if (!nextLabel) {
      return { ok: false, reason: 'empty' };
    }

    let isDuplicate = false;
    setRawOptions((prev) => {
      const currentList = ensureOptionsHaveIds(prev);
      if (hasDuplicateLabel(currentList, nextLabel)) {
        isDuplicate = true;
        return prev;
      }
      return [...currentList, createOption(nextLabel)];
    });

    if (isDuplicate || hasDuplicateLabel(options, nextLabel)) {
      return { ok: false, reason: 'duplicate' };
    }

    return { ok: true };
  }, [options, setRawOptions]);

  const updateOption = useCallback((id: string, label: string): OptionResult => {
    const nextLabel = label.trim();

    if (!nextLabel) {
      return { ok: false, reason: 'empty' };
    }

    if (hasDuplicateLabel(options, nextLabel, id)) {
      return { ok: false, reason: 'duplicate' };
    }

    const targetExists = options.some(
      (option, index) => (option.id ?? `${option.label}-${index}`) === id || option.id === id
    );

    if (!targetExists) {
      return { ok: false, reason: 'missing' };
    }

    setRawOptions((prev) =>
      ensureOptionsHaveIds(prev).map((option, index) => {
        const optId = option.id ?? `${option.label}-${index}`;
        return optId === id || option.id === id
          ? { ...option, label: nextLabel }
          : option;
      }),
    );
    return { ok: true };
  }, [options, setRawOptions]);

  const deleteOption = useCallback((id: string) => {
    setRawOptions((prev) =>
      ensureOptionsHaveIds(prev).filter((option, index) => {
        const optId = option.id ?? `${option.label}-${index}`;
        return optId !== id && option.id !== id;
      }),
    );
  }, [setRawOptions]);

  const moveOption = useCallback((id: string, direction: -1 | 1) => {
    setRawOptions((prev) => {
      const currentList = ensureOptionsHaveIds(prev);
      const currentIndex = currentList.findIndex(
        (option, index) => (option.id ?? `${option.label}-${index}`) === id || option.id === id
      );
      const nextIndex = currentIndex + direction;

      if (currentIndex < 0 || nextIndex < 0 || nextIndex >= currentList.length) {
        return prev;
      }

      const nextOptions = [...currentList];
      const [movedOption] = nextOptions.splice(currentIndex, 1);
      nextOptions.splice(nextIndex, 0, movedOption);
      return nextOptions;
    });
  }, [setRawOptions]);

  const randomizeColor = useCallback((id: string) => {
    setRawOptions((prev) =>
      ensureOptionsHaveIds(prev).map((option, index) => {
        const optId = option.id ?? `${option.label}-${index}`;
        return optId === id || option.id === id
          ? { ...option, color: createRandomColor() }
          : option;
      }),
    );
  }, [setRawOptions]);

  const updateWeight = useCallback((id: string, weight: number) => {
    const nextWeight = Math.max(1, Math.min(100, Math.round(weight)));
    setRawOptions((prev) =>
      ensureOptionsHaveIds(prev).map((option, index) => {
        const optId = option.id ?? `${option.label}-${index}`;
        return optId === id || option.id === id
          ? { ...option, weight: nextWeight }
          : option;
      }),
    );
  }, [setRawOptions]);

  const setWheelOptions = useCallback((nextList: WheelOption[]) => {
    setRawOptions(nextList);
  }, [setRawOptions]);

  return {
    options,
    addOption,
    updateOption,
    updateWeight,
    deleteOption,
    moveOption,
    randomizeColor,
    setWheelOptions,
  };
}


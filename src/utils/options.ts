import type { WheelOption } from '../data/wheelSegments';
import { createRandomColor } from './colors';

export function createOption(label: string): Required<WheelOption> {
  return {
    id: createOptionId(),
    label: label.trim(),
    color: createRandomColor(),
    weight: 20,
  };
}

export function hasDuplicateLabel(
  options: WheelOption[],
  label: string,
  ignoredId?: string,
) {
  const normalizedLabel = normalizeLabel(label);

  return options.some((option) => {
    if (option.id === ignoredId) {
      return false;
    }

    return normalizeLabel(option.label) === normalizedLabel;
  });
}

export function normalizeLabel(label: string) {
  return label.trim().replace(/\s+/g, ' ').toLowerCase();
}

function createOptionId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }

  return `option-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

import type { WheelOption } from '../data/wheelSegments';

export type GameplayMode = 'Normal' | "I'm Feeling Evil" | 'Rigged' | 'Emoji Mode';

export const gameplayModes: { id: GameplayMode; label: string; icon: string; description: string }[] = [
  {
    id: 'Normal',
    label: 'Normal',
    icon: '🎲',
    description: 'Equal probability.',
  },
  {
    id: "I'm Feeling Evil",
    label: "I'm Feeling Evil",
    icon: '😈',
    description: 'Attempt to choose the least desirable option (e.g., Work, Taxes, Study, Laundry, Wake Up, Gym). Fallback: Random.',
  },
  {
    id: 'Rigged',
    label: 'Rigged Mode',
    icon: '⚖️',
    description: 'Each option gets custom probability. Provide sliders to normalize percentages automatically.',
  },
  {
    id: 'Emoji Mode',
    label: 'Emoji Mode',
    icon: '😎',
    description: 'Replace text with emoji only (e.g., 😴, 💼, 📺, 📱).',
  },
];

const evilKeywords = [
  'work',
  'taxes',
  'study',
  'laundry',
  'wake up',
  'gym',
  'chores',
  'clean',
  'exercise',
  'homework',
  'bill',
  'alarm',
  'diet',
  'run',
  'meeting',
  'email',
];

export function getEvilWinnerIndex(options: WheelOption[]): number {
  if (options.length === 0) return -1;

  const evilIndices: number[] = [];
  options.forEach((option, idx) => {
    const labelLower = option.label.toLowerCase();
    if (evilKeywords.some((kw) => labelLower.includes(kw))) {
      evilIndices.push(idx);
    }
  });

  if (evilIndices.length > 0) {
    const randomIdx = Math.floor(Math.random() * evilIndices.length);
    return evilIndices[randomIdx];
  }

  // Fallback: Random
  return Math.floor(Math.random() * options.length);
}

export function getNormalizedPercentages(options: WheelOption[]): number[] {
  if (options.length === 0) return [];
  const totalWeight = options.reduce((sum, opt) => sum + Math.max(1, opt.weight ?? 20), 0);
  return options.map((opt) => ((Math.max(1, opt.weight ?? 20) / totalWeight) * 100));
}

export function getRiggedAngles(options: WheelOption[]): { startAngle: number; endAngle: number; midAngle: number }[] {
  if (options.length === 0) return [];
  const percentages = getNormalizedPercentages(options);
  let currentAngle = 0;
  return percentages.map((pct) => {
    const angleSpan = (pct / 100) * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angleSpan;
    const midAngle = startAngle + angleSpan / 2;
    currentAngle = endAngle;
    return { startAngle, endAngle, midAngle };
  });
}

export function getRiggedWinnerIndex(options: WheelOption[]): number {
  if (options.length === 0) return -1;
  const percentages = getNormalizedPercentages(options);
  const randomVal = Math.random() * 100;
  let cumulative = 0;
  for (let i = 0; i < percentages.length; i++) {
    cumulative += percentages[i];
    if (randomVal <= cumulative) {
      return i;
    }
  }
  return options.length - 1;
}

const keywordToEmojiMap: Record<string, string> = {
  sleep: '😴',
  work: '💼',
  anime: '📺',
  watch: '📺',
  doomscroll: '📱',
  scroll: '📱',
  phone: '📱',
  study: '📚',
  read: '📖',
  book: '📚',
  gym: '🏋️',
  workout: '🏋️',
  exercise: '🏋️',
  taxes: '💸',
  money: '💰',
  bill: '🧾',
  laundry: '👕',
  clean: '🧹',
  chores: '🧹',
  wake: '⏰',
  alarm: '⏰',
  eat: '🍕',
  food: '🍔',
  coffee: '☕',
  drink: '🥤',
  game: '🎮',
  gaming: '🎮',
  music: '🎧',
  listen: '🎧',
  party: '🎉',
  travel: '✈️',
  drive: '🚗',
  shop: '🛍️',
  nap: '🛌',
};

export function toEmojiLabel(label: string): string {
  // If label already has emojis only (or contains emojis), check existing emojis first
  const emojiMatches = label.match(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu);
  if (emojiMatches && emojiMatches.length > 0) {
    return emojiMatches.join('');
  }

  const labelLower = label.toLowerCase();
  for (const [keyword, emoji] of Object.entries(keywordToEmojiMap)) {
    if (labelLower.includes(keyword)) {
      return emoji;
    }
  }

  // Smart fallback based on first character hash or default option emoji
  const fallbackEmojis = ['🎯', '🎲', '🎡', '🎪', '🎱', '💎', '⭐', '🔥', '🚀', '🔮'];
  let charSum = 0;
  for (let i = 0; i < label.length; i++) {
    charSum += label.charCodeAt(i);
  }
  return fallbackEmojis[charSum % fallbackEmojis.length];
}

export type WheelOption = {
  id?: string;
  label: string;
  color?: string;
  weight?: number;
};

export const defaultOptions: WheelOption[] = [
  { id: 'sleep', label: 'Sleep', color: '#14b8a6', weight: 5 },
  { id: 'work', label: 'Work', color: '#f97316', weight: 60 },
  { id: 'watch-anime', label: 'Watch Anime', color: '#8b5cf6', weight: 25 },
  { id: 'doomscroll', label: 'Doomscroll', color: '#f43f5e', weight: 10 },
];

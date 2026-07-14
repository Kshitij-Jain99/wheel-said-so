import type { WheelOption } from './wheelSegments';

export type SavedWheel = {
  id: string;
  name: string;
  icon?: string;
  options: WheelOption[];
  updatedAt: number;
};

export const defaultSavedWheels: SavedWheel[] = [
  {
    id: 'wheel-weekend',
    name: 'Weekend',
    icon: '🏖️',
    updatedAt: Date.now() - 100000,
    options: [
      { id: 'wk-1', label: 'Sleep In Until Noon', color: '#38bdf8', weight: 20 },
      { id: 'wk-2', label: 'Beach Day & Swimming', color: '#14b8a6', weight: 20 },
      { id: 'wk-3', label: 'Gaming Marathon', color: '#8b5cf6', weight: 20 },
      { id: 'wk-4', label: 'Brunch with Friends', color: '#f97316', weight: 20 },
      { id: 'wk-5', label: 'Nature Hike', color: '#22c55e', weight: 20 },
      { id: 'wk-6', label: 'Netflix & Chill', color: '#f43f5e', weight: 20 },
    ],
  },
  {
    id: 'wheel-study',
    name: 'Study',
    icon: '📚',
    updatedAt: Date.now() - 80000,
    options: [
      { id: 'st-1', label: 'Math & Physics Drill', color: '#3b82f6', weight: 20 },
      { id: 'st-2', label: 'Coding Practice (Algo)', color: '#10b981', weight: 20 },
      { id: 'st-3', label: 'Read 1 Chapter', color: '#f59e0b', weight: 20 },
      { id: 'st-4', label: 'Pomodoro 50min Focus', color: '#ef4444', weight: 20 },
      { id: 'st-5', label: 'Flashcards & Review', color: '#8b5cf6', weight: 20 },
      { id: 'st-6', label: 'Take a 20min Walk Break', color: '#06b6d4', weight: 20 },
    ],
  },
  {
    id: 'wheel-food',
    name: 'Food',
    icon: '🍕',
    updatedAt: Date.now() - 60000,
    options: [
      { id: 'fd-1', label: 'Woodfired Pizza', color: '#ef4444', weight: 20 },
      { id: 'fd-2', label: 'Fresh Sushi & Ramen', color: '#f97316', weight: 20 },
      { id: 'fd-3', label: 'Street Tacos & Salsa', color: '#10b981', weight: 20 },
      { id: 'fd-4', label: 'Juicy Smash Burgers', color: '#f59e0b', weight: 20 },
      { id: 'fd-5', label: 'Spicy Thai Green Curry', color: '#8b5cf6', weight: 20 },
      { id: 'fd-6', label: 'Homemade Pasta Night', color: '#ec4899', weight: 20 },
    ],
  },
  {
    id: 'wheel-movies',
    name: 'Movies',
    icon: '🎬',
    updatedAt: Date.now() - 40000,
    options: [
      { id: 'mv-1', label: 'Mind-Bending Sci-Fi', color: '#38bdf8', weight: 20 },
      { id: 'mv-2', label: '90s Action Blockbuster', color: '#ef4444', weight: 20 },
      { id: 'mv-3', label: 'Studio Ghibli Animation', color: '#10b981', weight: 20 },
      { id: 'mv-4', label: 'Classic Laugh-Out-Loud Comedy', color: '#f59e0b', weight: 20 },
      { id: 'mv-5', label: 'Late Night Horror / Thriller', color: '#8b5cf6', weight: 20 },
      { id: 'mv-6', label: 'Indie Award-Winning Drama', color: '#6366f1', weight: 20 },
    ],
  },
  {
    id: 'wheel-datenight',
    name: 'Date Night',
    icon: '🍷',
    updatedAt: Date.now() - 20000,
    options: [
      { id: 'dn-1', label: 'Fancy Candlelight Dinner', color: '#e11d48', weight: 20 },
      { id: 'dn-2', label: 'Stargazing & Hot Cocoa', color: '#4f46e5', weight: 20 },
      { id: 'dn-3', label: 'Competitive Board Game Night', color: '#059669', weight: 20 },
      { id: 'dn-4', label: 'Bowling & Arcade Drinks', color: '#d97706', weight: 20 },
      { id: 'dn-5', label: 'Sunset Scenic Walk', color: '#0284c7', weight: 20 },
      { id: 'dn-6', label: 'Cook a 3-Course Meal Together', color: '#9333ea', weight: 20 },
    ],
  },
];

export type AppTheme =
  | 'Glassmorphism'
  | 'Cyberpunk Neon'
  | 'Retro Arcade'
  | 'Wood Casino'
  | 'Minimal'
  | 'Dark';

export type ThemeConfig = {
  name: AppTheme;
  icon: string;
  description: string;
  palette: string[];
  appBgClass: string;
  headerClass: string;
  buttonStyle: {
    primary: string;
    secondary: string;
    spin: string;
  };
  wheelDesign: {
    rimColor: string;
    rimWidth: string;
    innerRimColor: string;
    hubOuterFill: string;
    hubMiddleFill: string;
    hubInnerFill: string;
    sliceStrokeColor: string;
    sliceStrokeWidth: string;
  };
  needleDesign: {
    path: string;
    fill: string;
    stroke: string;
    strokeWidth: string;
  };
  typographyClass: string;
  isDark: boolean;
};

export const THEMES: Record<AppTheme, ThemeConfig> = {
  Glassmorphism: {
    name: 'Glassmorphism',
    icon: '🔮',
    description: 'Frosted glass UI, jewel tones & glowing aura',
    palette: ['#14b8a6', '#f97316', '#8b5cf6', '#f43f5e', '#38bdf8', '#22c55e'],
    appBgClass:
      'bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white relative overflow-hidden',
    headerClass: 'border-white/15 bg-white/10 backdrop-blur-2xl shadow-lg',
    buttonStyle: {
      primary:
        'bg-white/15 hover:bg-white/25 border border-white/20 backdrop-blur-xl text-white shadow-lg transition-all',
      secondary:
        'bg-white/5 hover:bg-white/15 border border-white/10 backdrop-blur-md text-slate-200 transition-all',
      spin: 'bg-gradient-to-r from-teal-500/90 via-indigo-500/90 to-rose-500/90 hover:from-teal-400 hover:to-rose-400 border border-white/30 backdrop-blur-2xl text-white shadow-[0_0_40px_rgba(20,184,166,0.35)] transition-all font-black uppercase tracking-wider',
    },
    wheelDesign: {
      rimColor: 'rgba(255,255,255,0.85)',
      rimWidth: '4',
      innerRimColor: 'rgba(255,255,255,0.25)',
      hubOuterFill: 'url(#hubGradient)',
      hubMiddleFill: 'rgba(15,23,42,0.92)',
      hubInnerFill: '#f8fafc',
      sliceStrokeColor: 'rgba(255,255,255,0.38)',
      sliceStrokeWidth: '2',
    },
    needleDesign: {
      path: 'M160 11 L177 48 Q160 39 143 48 Z',
      fill: '#f8fafc',
      stroke: '#0f172a',
      strokeWidth: '3',
    },
    typographyClass: 'font-sans',
    isDark: true,
  },
  'Cyberpunk Neon': {
    name: 'Cyberpunk Neon',
    icon: '⚡',
    description: 'High-contrast neon magenta, cyan & dark grid',
    palette: ['#ff0055', '#00e5ff', '#ffea00', '#7000ff', '#00ff66', '#ff00a0'],
    appBgClass: 'bg-[#05050a] text-[#00e5ff]',
    headerClass:
      'border-2 border-[#ff0055]/60 bg-black/85 shadow-[0_0_25px_rgba(255,0,85,0.4)]',
    buttonStyle: {
      primary:
        'bg-black/80 hover:bg-[#ff0055]/20 border-2 border-[#ff0055] text-[#ff0055] shadow-[0_0_15px_rgba(255,0,85,0.5)] transition-all tracking-widest uppercase font-mono',
      secondary:
        'bg-black/60 hover:bg-[#00e5ff]/15 border border-[#00e5ff] text-[#00e5ff] shadow-[0_0_10px_rgba(0,229,255,0.3)] transition-all tracking-wider font-mono',
      spin: 'bg-gradient-to-r from-[#ff0055] via-[#7000ff] to-[#00e5ff] hover:opacity-95 border-2 border-[#ffea00] text-black font-black shadow-[0_0_40px_rgba(0,229,255,0.6)] uppercase tracking-[0.2em] transition-all',
    },
    wheelDesign: {
      rimColor: '#00e5ff',
      rimWidth: '5',
      innerRimColor: '#ff0055',
      hubOuterFill: '#05050a',
      hubMiddleFill: '#ff0055',
      hubInnerFill: '#00e5ff',
      sliceStrokeColor: '#05050a',
      sliceStrokeWidth: '3',
    },
    needleDesign: {
      path: 'M160 8 L180 52 L160 42 L140 52 Z',
      fill: '#ffea00',
      stroke: '#ff0055',
      strokeWidth: '3',
    },
    typographyClass: 'font-mono tracking-tight',
    isDark: true,
  },
  'Retro Arcade': {
    name: 'Retro Arcade',
    icon: '🕹️',
    description: '8-bit punchy colors & blocky arcade aesthetics',
    palette: ['#ff1744', '#00e676', '#2979ff', '#ffea00', '#ff9100', '#d500f9'],
    appBgClass: 'bg-[#1a0933] text-[#ffea00]',
    headerClass: 'border-4 border-[#ffea00] bg-[#2979ff]/90 shadow-[6px_6px_0px_#000000]',
    buttonStyle: {
      primary:
        'bg-[#ff1744] hover:bg-[#ff1744]/90 border-4 border-[#ffea00] text-white font-extrabold uppercase shadow-[4px_4px_0px_#000000] active:translate-x-1 active:translate-y-1 active:shadow-none transition-transform',
      secondary:
        'bg-[#2979ff] hover:bg-[#2979ff]/90 border-4 border-white text-white font-bold uppercase shadow-[4px_4px_0px_#000000] active:translate-x-1 active:translate-y-1 active:shadow-none transition-transform',
      spin: 'bg-[#ffea00] hover:bg-[#ffea00]/90 border-4 border-[#ff1744] text-[#1a0933] font-black uppercase shadow-[6px_6px_0px_#ff1744] active:translate-x-1 active:translate-y-1 active:shadow-[2px_2px_0px_#ff1744] tracking-widest transition-transform',
    },
    wheelDesign: {
      rimColor: '#ffea00',
      rimWidth: '6',
      innerRimColor: '#ff1744',
      hubOuterFill: '#2979ff',
      hubMiddleFill: '#ffea00',
      hubInnerFill: '#ff1744',
      sliceStrokeColor: '#1a0933',
      sliceStrokeWidth: '4',
    },
    needleDesign: {
      path: 'M160 8 L182 48 L160 48 L138 48 Z',
      fill: '#ffea00',
      stroke: '#ff1744',
      strokeWidth: '4',
    },
    typographyClass: 'font-mono tracking-wider font-extrabold',
    isDark: true,
  },
  'Wood Casino': {
    name: 'Wood Casino',
    icon: '🎰',
    description: 'Mahogany crimson, felt green & gold casino elegance',
    palette: ['#990000', '#1b4d3e', '#b8860b', '#2f4f4f', '#8b0000', '#006400'],
    appBgClass:
      'bg-[radial-gradient(ellipse_at_center,#1b4d3e,#0c231c,#050f0c)] text-[#f5deb3]',
    headerClass:
      'border-2 border-[#b8860b] bg-[#14382d]/95 shadow-[0_10px_30px_rgba(0,0,0,0.7)]',
    buttonStyle: {
      primary:
        'bg-gradient-to-b from-[#b8860b] to-[#8b6508] hover:from-[#d4af37] hover:to-[#b8860b] border border-[#f5deb3] text-[#1a0d00] font-serif font-bold shadow-[0_4px_10px_rgba(0,0,0,0.6)] transition-all',
      secondary:
        'bg-[#14382d]/90 hover:bg-[#1b4d3e] border border-[#b8860b]/60 text-[#f5deb3] font-serif shadow-md transition-all',
      spin: 'bg-gradient-to-b from-[#990000] via-[#800000] to-[#4d0000] hover:from-[#b30000] hover:to-[#660000] border-2 border-[#d4af37] text-[#f5deb3] font-serif font-black shadow-[0_0_30px_rgba(212,175,55,0.45)] tracking-widest uppercase transition-all',
    },
    wheelDesign: {
      rimColor: '#d4af37',
      rimWidth: '8',
      innerRimColor: '#8b6508',
      hubOuterFill: '#4d0000',
      hubMiddleFill: '#d4af37',
      hubInnerFill: '#1b4d3e',
      sliceStrokeColor: '#d4af37',
      sliceStrokeWidth: '3',
    },
    needleDesign: {
      path: 'M160 10 L178 50 Q160 44 142 50 Z',
      fill: '#d4af37',
      stroke: '#4d0000',
      strokeWidth: '3',
    },
    typographyClass: 'font-serif tracking-normal',
    isDark: true,
  },
  Minimal: {
    name: 'Minimal',
    icon: '✨',
    description: 'Clean monochrome slate & high legibility simplicity',
    palette: ['#334155', '#475569', '#64748b', '#94a3b8', '#1e293b', '#0f172a'],
    appBgClass: 'bg-slate-100 text-slate-900',
    headerClass: 'border-slate-200 bg-white/95 shadow-sm',
    buttonStyle: {
      primary:
        'bg-slate-900 hover:bg-slate-800 text-white border border-transparent shadow-sm font-sans font-medium transition-all',
      secondary:
        'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-sm font-sans font-medium transition-all',
      spin: 'bg-slate-950 hover:bg-slate-800 text-white border border-slate-300 shadow-xl font-sans font-extrabold tracking-widest uppercase transition-all',
    },
    wheelDesign: {
      rimColor: '#334155',
      rimWidth: '2.5',
      innerRimColor: '#cbd5e1',
      hubOuterFill: '#1e293b',
      hubMiddleFill: '#64748b',
      hubInnerFill: '#f8fafc',
      sliceStrokeColor: '#ffffff',
      sliceStrokeWidth: '1.5',
    },
    needleDesign: {
      path: 'M160 14 L173 45 L160 40 L147 45 Z',
      fill: '#0f172a',
      stroke: '#ffffff',
      strokeWidth: '2',
    },
    typographyClass: 'font-sans',
    isDark: false,
  },
  Dark: {
    name: 'Dark',
    icon: '🌙',
    description: 'Deep charcoal slate with sleek jewel accents',
    palette: ['#0284c7', '#7c3aed', '#db2777', '#059669', '#ea580c', '#4f46e5'],
    appBgClass: 'bg-zinc-950 text-zinc-100',
    headerClass: 'border-white/10 bg-zinc-900/90 backdrop-blur-xl shadow-md',
    buttonStyle: {
      primary:
        'bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white shadow-md transition-all',
      secondary:
        'bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-800 text-zinc-300 shadow-sm transition-all',
      spin: 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 border border-indigo-400/30 text-white font-extrabold shadow-[0_0_35px_rgba(79,70,229,0.35)] tracking-wider uppercase transition-all',
    },
    wheelDesign: {
      rimColor: 'rgba(255,255,255,0.45)',
      rimWidth: '4',
      innerRimColor: 'rgba(255,255,255,0.15)',
      hubOuterFill: '#090d16',
      hubMiddleFill: '#3b82f6',
      hubInnerFill: '#e2e8f0',
      sliceStrokeColor: '#090d16',
      sliceStrokeWidth: '2.5',
    },
    needleDesign: {
      path: 'M160 11 L177 48 Q160 39 143 48 Z',
      fill: '#e2e8f0',
      stroke: '#1e293b',
      strokeWidth: '3',
    },
    typographyClass: 'font-sans',
    isDark: true,
  },
};

export const allThemesList: ThemeConfig[] = [
  THEMES.Glassmorphism,
  THEMES['Cyberpunk Neon'],
  THEMES['Retro Arcade'],
  THEMES['Wood Casino'],
  THEMES.Minimal,
  THEMES.Dark,
];

export function getThemeConfig(themeName: string): ThemeConfig {
  if (themeName in THEMES) {
    return THEMES[themeName as AppTheme];
  }
  if (themeName === 'light') {
    return THEMES.Minimal;
  }
  return THEMES.Dark;
}

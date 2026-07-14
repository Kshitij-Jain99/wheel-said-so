import type { WheelOption } from '../data/wheelSegments';

export type FakeStat = {
  label: string;
  value: string;
  colorClass?: string;
};

export type DramaticCardData = {
  tagline: string;
  winnerLabel: string;
  winnerColor?: string;
  stats: FakeStat[];
  roast?: string | null;
  footerQuote: string;
};

const taglines = [
  'THE WHEEL HAS SPOKEN',
  'DESTINY HAS BEEN SEALED',
  'JUDGMENT IS DELIVERED',
  'THE ORACLE HAS DECIDED',
  'NO TURNING BACK NOW',
  'FATE INTERVENES',
  'THE ALGORITHM COMMANDS IT',
  'CHAOS REIGNS SUPREME',
  'AVERAGE EFFORT DEPLOYED',
  'BEHOLD YOUR NEW REALITY',
  'THE COIN OF FATE HAS LANDED',
  'PROBABILITY WAVES COLLAPSED',
  'THE COSMIC VERDICT IS IN',
  'UNIVERSE APPROVED DECISION',
  'ABSOLUTE MEDIOCRITY ACHIEVED',
  'THE INEVITABLE HAS OCCURRED',
  'FUTURE YOU IS ALREADY CRYING',
  'SIMULATION PARAMETERS LOCKED',
  'RANDOMNESS AT ITS FINEST',
  'THE GREAT SPIN CONTINUES',
  'YOUR TIMELINE HAS BRANCHED',
  'THE PROPHECY IS FULFILLED',
  'DIRECTIVES AUTHORIZED',
  'FATE ACCEPTS NO REFUNDS',
  'THE WHEEL GIVES NO APOLOGIES',
];

const footerQuotes = [
  'Better luck tomorrow.',
  'Proceed with caution.',
  'May the odds be ever in your favor.',
  'No refunds on fate.',
  'The universe takes no responsibility.',
  'Enjoy your new reality.',
  'Embrace the chaos.',
  'Your future self is watching.',
  'Mission accepted.',
  'Buckle up for the ride.',
];

let previousTagline: string | null = null;

export function generateDramaticCardData(
  winner: WheelOption,
  optionsCount: number,
  roast?: string | null,
): DramaticCardData {
  // 1. Different tagline every spin
  const availableTaglines = taglines.filter((t) => t !== previousTagline);
  const tagline = availableTaglines[Math.floor(Math.random() * availableTaglines.length)];
  previousTagline = tagline;

  // 2. Footer quote
  const footerQuote = footerQuotes[Math.floor(Math.random() * footerQuotes.length)];

  // 3. Random fake statistics
  const probPercentage =
    optionsCount > 0 ? Math.round((1 / optionsCount) * 1000) / 10 : Math.floor(Math.random() * 90) + 10;

  const productivityValues = [
    '-85% (Catastrophic)',
    '-37%',
    '-12%',
    '-99% (Total Shutdown)',
    '0% (Neutral)',
    '+5% (Accidental)',
    '-50% (Standard)',
    '-72%',
    '+15% (Surprising)',
  ];

  const moodValues = [
    '+80%',
    '+140% (Spike)',
    '+999% (Euphoric)',
    '-20% (Regretful)',
    '+65%',
    'Cautiously Optimistic',
    '10/10 Immaculate',
    'Vibe Overload',
    '+30% (Steady)',
  ];

  const regretValues = [
    'Pending...',
    'Imminent',
    'Guaranteed (100%)',
    '0% (Shameless)',
    'Scheduled for 3 AM',
    'Low to Moderate',
    'Critical Warning',
    'Already Kicking In',
    'Non-Existent',
  ];

  const bonusStatsPool: FakeStat[] = [
    { label: 'Dopamine Spike', value: '+140%', colorClass: 'text-amber-400' },
    { label: 'Snooze Index', value: 'Extreme', colorClass: 'text-rose-400' },
    { label: 'Career Impact', value: '-8.5%', colorClass: 'text-purple-400' },
    { label: 'Social Credit', value: '+12 pts', colorClass: 'text-emerald-400' },
    { label: 'Vibe Check', value: 'Passed With Flying Colors', colorClass: 'text-teal-400' },
    { label: 'Energy Cost', value: 'High', colorClass: 'text-orange-400' },
    { label: 'Fate Index', value: 'Level 9 Chaotic', colorClass: 'text-sky-400' },
    { label: 'Procrastination Rating', value: 'S-Tier', colorClass: 'text-yellow-400' },
  ];

  const stats: FakeStat[] = [
    { label: 'Probability', value: `${probPercentage}%`, colorClass: 'text-sky-400' },
    {
      label: 'Productivity',
      value: productivityValues[Math.floor(Math.random() * productivityValues.length)],
      colorClass: 'text-rose-400',
    },
    {
      label: 'Mood',
      value: moodValues[Math.floor(Math.random() * moodValues.length)],
      colorClass: 'text-emerald-400',
    },
    {
      label: 'Regret',
      value: regretValues[Math.floor(Math.random() * regretValues.length)],
      colorClass: 'text-amber-400',
    },
  ];

  // Randomly add 1 bonus stat
  const bonus = bonusStatsPool[Math.floor(Math.random() * bonusStatsPool.length)];
  if (bonus && !stats.some((s) => s.label === bonus.label)) {
    stats.push(bonus);
  }

  return {
    tagline,
    winnerLabel: winner.label,
    winnerColor: winner.color,
    stats,
    roast,
    footerQuote,
  };
}

export function formatAsTextCard(data: DramaticCardData): string {
  const line = '════════════════════════════════════════';
  const statsFormatted = data.stats.map((s) => `   • ${s.label.padEnd(14)} : ${s.value}`).join('\n');

  return `${line}
    ${data.tagline}
${line}

🏆 Winner:
   ${data.winnerLabel.toUpperCase()}

📊 Statistics:
${statsFormatted}
${
  data.roast
    ? `
🔥 Roast:
   "${data.roast}"
`
    : ''
}
✨ ${data.footerQuote}
${line}`;
}

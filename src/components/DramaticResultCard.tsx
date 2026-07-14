import { useState, useRef, useEffect, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toPng } from 'html-to-image';
import { type DramaticCardData, formatAsTextCard } from '../utils/fakeStats';

type DramaticResultCardProps = {
  cardData: DramaticCardData | null;
};

export const DramaticResultCard = memo(function DramaticResultCard({ cardData }: DramaticResultCardProps) {
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!cardData) {
    return null;
  }

  const handleCopyText = async () => {
    try {
      const text = formatAsTextCard(cardData);
      await navigator.clipboard.writeText(text);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback or ignore if clipboard denied
    }
  };

  const handleShareAsImage = async () => {
    if (!cardRef.current || isExporting) {
      return;
    }
    try {
      setIsExporting(true);
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#0f172a', // Clean slate-900 background for exported PNG
        style: {
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.55)',
        },
      });

      // Try native Web Share API with file if supported
      const safeName = cardData.winnerLabel.toLowerCase().replace(/[^a-z0-9]/g, '-') || 'result';
      const fileName = `wheel-result-${safeName}.png`;

      if (navigator.canShare && navigator.share) {
        try {
          const res = await fetch(dataUrl);
          const blob = await res.blob();
          const file = new File([blob], fileName, { type: blob.type });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: cardData.tagline,
              text: `The Wheel has spoken: ${cardData.winnerLabel}!`,
              files: [file],
            });
            setIsExporting(false);
            return;
          }
        } catch {
          // If native share fails or canceled, fall through to download
        }
      }

      // Standard download trigger
      const link = document.createElement('a');
      link.download = fileName;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to export image:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={cardData.tagline + cardData.winnerLabel}
        initial={{ opacity: 0, y: 18, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, scale: 0.94 }}
        transition={{ type: 'spring', damping: 16, stiffness: 180 }}
        className="mx-auto mt-6 max-w-[520px] rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-[0_25px_60px_-15px_rgba(15,23,42,0.18)] backdrop-blur-2xl dark:border-white/10 dark:bg-zinc-900/85"
      >
        {/* Printable/Screenshot Target Area */}
        <div
          ref={cardRef}
          className="relative overflow-hidden rounded-xl border border-slate-200/60 bg-gradient-to-b from-slate-900 via-slate-900/95 to-slate-950 p-6 text-white shadow-inner dark:border-white/10"
        >
          {/* Subtle decorative background glow */}
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full blur-3xl opacity-25"
            style={{ backgroundColor: cardData.winnerColor || '#38bdf8' }}
          />
          <div className="pointer-events-none absolute -left-16 -bottom-16 h-48 w-48 rounded-full blur-3xl opacity-20 bg-amber-500" />

          {/* Top Divider & Tagline */}
          <div className="relative z-10 text-center">
            <p className="font-mono text-xs text-slate-400 tracking-widest select-none">
              ══════════════════════════════
            </p>
            <motion.h3
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="my-2 font-mono text-xs font-extrabold tracking-[0.3em] text-amber-400 uppercase"
            >
              {cardData.tagline}
            </motion.h3>
            <p className="font-mono text-xs text-slate-400 tracking-widest select-none">
              ══════════════════════════════
            </p>
          </div>

          {/* Winner Section */}
          <motion.div
            initial={{ scale: 0.88, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, type: 'spring', damping: 14 }}
            className="relative z-10 my-5 rounded-xl border border-white/15 bg-white/5 py-4 px-6 text-center backdrop-blur-md"
            style={{
              borderColor: cardData.winnerColor ? `${cardData.winnerColor}66` : 'rgba(255, 255, 255, 0.15)',
              boxShadow: cardData.winnerColor ? `0 0 30px ${cardData.winnerColor}22` : 'none',
            }}
          >
            <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
              🏆 Winner
            </p>
            <p className="mt-1 text-3xl font-black tracking-tight text-white drop-shadow-md">
              {cardData.winnerLabel}
            </p>
          </motion.div>

          {/* Random Fake Statistics */}
          <div className="relative z-10 grid grid-cols-2 gap-3 my-5">
            {cardData.stats.map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, x: idx % 2 === 0 ? -10 : 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 + idx * 0.08, duration: 0.3 }}
                className="rounded-lg border border-white/10 bg-slate-800/60 p-3"
              >
                <p className="text-xs font-medium text-slate-400">{stat.label}</p>
                <p className={`mt-0.5 text-base font-extrabold ${stat.colorClass || 'text-white'}`}>
                  {stat.value}
                </p>
              </motion.div>
            ))}
          </div>

          {/* Roast Block if available */}
          {cardData.roast && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 }}
              className="relative z-10 my-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-center"
            >
              <p className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                🔥 Roast
              </p>
              <p className="mt-1 text-sm font-medium italic text-amber-200">
                "{cardData.roast}"
              </p>
            </motion.div>
          )}

          {/* Footer Quote */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.65 }}
            className="relative z-10 mt-5 pt-3 border-t border-white/10 text-center font-mono text-xs text-slate-400"
          >
            <p>✨ {cardData.footerQuote}</p>
            <p className="mt-1.5 text-[10px] text-slate-500 tracking-widest uppercase">
              wheel-said-so • verified destiny
            </p>
          </motion.div>
        </div>

        {/* Action Controls Outside Screenshot Area */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleCopyText}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-100 px-4 py-2.5 text-xs font-bold text-slate-800 shadow-sm transition-all hover:bg-slate-200 hover:scale-[1.02] active:scale-95 dark:border-white/15 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
          >
            <span>{copied ? '✅' : '📋'}</span>
            <span>{copied ? 'Copied Text Card!' : 'Copy Text Card'}</span>
          </button>

          <button
            type="button"
            disabled={isExporting}
            onClick={handleShareAsImage}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-teal-500/20 transition-all hover:from-teal-400 hover:to-emerald-500 hover:scale-[1.02] active:scale-95 disabled:opacity-50"
          >
            <span>{isExporting ? '⏳' : '📸'}</span>
            <span>{isExporting ? 'Exporting Image...' : 'Share as Image (PNG)'}</span>
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
});

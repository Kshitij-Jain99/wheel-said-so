import { useEffect, useRef, useMemo, memo } from 'react';
import { motion, useAnimation } from 'framer-motion';
import type { WheelOption } from '../data/wheelSegments';
import { type GameplayMode, getRiggedAngles, toEmojiLabel } from '../utils/modes';
import { playTick } from '../utils/sounds';
import { getThemeConfig } from '../utils/themes';
import { triggerHaptic } from '../utils/haptics';

type WheelPreviewProps = {
  options?: WheelOption[];
  duration?: number;
  isSpinning?: boolean;
  onSpinComplete?: () => void;
  rotation?: number;
  startRotation?: number;
  soundEnabled?: boolean;
  winner?: WheelOption | null;
  mode?: GameplayMode;
  theme?: string;
};

type RenderOption = Required<WheelOption>;

const defaultPalette = ['#14b8a6', '#f97316', '#8b5cf6', '#f43f5e', '#38bdf8', '#22c55e'];
const center = 160;
const radius = 138;

function polarToCartesian(angle: number, distance: number) {
  const angleInRadians = ((angle - 90) * Math.PI) / 180;

  return {
    x: center + distance * Math.cos(angleInRadians),
    y: center + distance * Math.sin(angleInRadians),
  };
}

function createSlicePath(startAngle: number, endAngle: number) {
  const start = polarToCartesian(startAngle, radius);
  const end = polarToCartesian(endAngle, radius);
  const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;

  return [
    `M ${center} ${center}`,
    `L ${start.x} ${start.y}`,
    `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`,
    'Z',
  ].join(' ');
}

function normalizeOptions(options: WheelOption[], themeName?: string) {
  const activePalette = themeName ? getThemeConfig(themeName).palette : defaultPalette;
  return options.map((option, index): RenderOption => ({
    id: option.id ?? `${option.label}-${index}`,
    label: option.label,
    color: option.color ?? activePalette[index % activePalette.length],
    weight: option.weight ?? 20,
  }));
}

function splitLabel(label: string) {
  const words = label.split(' ');

  if (words.length === 1) {
    return [label];
  }

  const midpoint = Math.ceil(words.length / 2);
  return [words.slice(0, midpoint).join(' '), words.slice(midpoint).join(' ')];
}

export const WheelPreview = memo(function WheelPreview({
  duration = 0,
  isSpinning = false,
  onSpinComplete,
  options = [],
  rotation = 0,
  startRotation = rotation,
  soundEnabled = true,
  winner = null,
  mode = 'Normal',
  theme = 'Glassmorphism',
}: WheelPreviewProps) {
  const activeConfig = useMemo(() => getThemeConfig(theme), [theme]);
  const renderOptions = useMemo(() => normalizeOptions(options, theme), [options, theme]);
  const riggedAngles = useMemo(() => getRiggedAngles(renderOptions), [renderOptions]);

  const winningIndex = useMemo(() => {
    if (!winner) return -1;
    return renderOptions.findIndex(
      (opt) => opt.id === winner.id || opt.label === winner.label
    );
  }, [winner, renderOptions]);

  const radialParticles = useMemo(() => {
    return Array.from({ length: 14 }).map((_, i) => {
      const angle = (i * 360) / 14 + (Math.sin(i * 12.34) * 8);
      const angleRad = (angle * Math.PI) / 180;
      const delay = Math.abs(Math.sin(i * 56.78)) * 0.3;
      const duration = 1.2 + Math.abs(Math.cos(i * 90.12)) * 0.6;
      const scale = 0.4 + Math.abs(Math.sin(i * 34.56)) * 0.5;
      return {
        cos: Math.cos(angleRad),
        sin: Math.sin(angleRad),
        delay,
        duration,
        scale,
      };
    });
  }, []);
  const segmentAngle = renderOptions.length > 0 ? 360 / renderOptions.length : 360;
  const accelerationRotation = Math.min(rotation - startRotation, 260);
  const spinRotationPath = isSpinning
    ? [
        startRotation,
        startRotation + accelerationRotation,
        rotation - 10,
        rotation + 4,
        rotation,
      ]
    : rotation;

  const lastSegmentIndexRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const lastRotationRef = useRef<number>(startRotation);
  const wasSpinningRef = useRef<boolean>(false);
  const pegControls = useAnimation();

  useEffect(() => {
    if (isSpinning && !wasSpinningRef.current) {
      const segmentAngleVal = renderOptions.length > 0 ? 360 / renderOptions.length : 360;
      lastSegmentIndexRef.current = Math.floor(startRotation / segmentAngleVal);
      lastTimeRef.current = performance.now();
      lastRotationRef.current = startRotation;
    } else if (!isSpinning && wasSpinningRef.current) {
      pegControls.start({ rotate: 0 });
    }
    wasSpinningRef.current = isSpinning;
  }, [isSpinning, startRotation, renderOptions.length, pegControls]);

  const winningColor = useMemo(() => {
    if (winningIndex === -1) return '';
    return renderOptions[winningIndex].color;
  }, [winningIndex, renderOptions]);

  return (
    <motion.div
      animate={{ opacity: 1, scale: 1 }}
      className="relative mx-auto w-full max-w-[520px] rounded-lg border border-white/20 bg-white/75 p-4 shadow-[0_24px_80px_rgba(15,23,42,0.18)] backdrop-blur-xl transition-all duration-700 dark:border-white/10 dark:bg-zinc-900/55 dark:shadow-[0_28px_90px_rgba(0,0,0,0.42)] sm:p-6"
      initial={{ opacity: 0, scale: 0.96 }}
      style={{
        boxShadow: !isSpinning && winner && winningColor
          ? `0 0 50px -5px ${winningColor}66, 0 24px 80px rgba(15,23,42,0.18)`
          : undefined,
      }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
    >
      {!isSpinning && winner && winningColor && (
        <motion.div
          animate={{
            opacity: [0.15, 0.35, 0.15],
            scale: [0.97, 1.03, 0.97],
          }}
          className="absolute inset-0 -z-10 rounded-lg blur-3xl pointer-events-none"
          style={{
            background: `radial-gradient(circle, ${winningColor} 0%, transparent 70%)`,
          }}
          transition={{
            duration: 3,
            ease: 'easeInOut',
            repeat: Infinity,
          }}
        />
      )}
      <motion.div
        animate={
          isSpinning
            ? {
                opacity: [0.26, 0.42, 0.34, 0.3],
                scaleX: [1, 1.12, 1.04, 1],
                y: [0, 6, 3, 0],
              }
            : { opacity: 0.26, scaleX: 1, y: 0 }
        }
        className="absolute inset-x-14 bottom-2 h-8 rounded-[999px] bg-black/25 blur-2xl dark:bg-black/60"
        transition={{
          duration: isSpinning ? duration : 0.35,
          ease: 'easeOut',
          times: isSpinning ? [0, 0.16, 0.72, 1] : undefined,
        }}
      />
      <svg
        aria-label="Spinning wheel preview"
        className="relative z-10 aspect-square h-auto w-full"
        role="img"
        viewBox="0 0 320 320"
      >
        <defs>
          <filter id="wheelShadow" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="14" floodColor="#000000" floodOpacity="0.32" stdDeviation="10" />
          </filter>
          <radialGradient id="hubGradient" cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#334155" />
          </radialGradient>
          {renderOptions.map((option, index) => (
            <linearGradient
              gradientTransform="rotate(35)"
              id={`sliceGradient-${index}`}
              key={option.id}
              x1="0%"
              x2="100%"
              y1="0%"
              y2="100%"
            >
              <stop offset="0%" stopColor={option.color} stopOpacity="1" />
              <stop offset="100%" stopColor={option.color} stopOpacity="0.68" />
            </linearGradient>
          ))}
        </defs>

        <ellipse cx={center} cy={center + 14} fill="rgba(0,0,0,0.22)" rx="130" ry="118" />
        <motion.g
          animate={{
            filter: isSpinning
              ? [
                  'url(#wheelShadow) blur(0px)',
                  'url(#wheelShadow) blur(1.2px)',
                  'url(#wheelShadow) blur(0.8px)',
                  'url(#wheelShadow) blur(0px)',
                ]
              : 'url(#wheelShadow) blur(0px)',
            rotate: spinRotationPath,
          }}
          filter="url(#wheelShadow)"
          onAnimationComplete={() => {
            if (isSpinning) {
              onSpinComplete?.();
            }
          }}
          onUpdate={(latest) => {
            if (!isSpinning || typeof latest.rotate !== 'number') return;
            const currentRotation = latest.rotate;
            const now = performance.now();
            const timeDelta = (now - lastTimeRef.current) / 1000;
            const rotationDelta = Math.abs(currentRotation - lastRotationRef.current);

            const velocity = timeDelta > 0.001 ? rotationDelta / timeDelta : 500;
            const currentSegmentIndex = Math.floor(currentRotation / segmentAngle);

            if (
              lastSegmentIndexRef.current !== null &&
              currentSegmentIndex !== lastSegmentIndexRef.current
            ) {
              playTick({ velocity, soundEnabled });
              triggerHaptic('tick');
              pegControls.start({
                rotate: [-14, 3, 0],
                transition: { duration: Math.min(0.14, 80 / Math.max(velocity, 150)), ease: 'easeOut' },
              });
            }

            lastSegmentIndexRef.current = currentSegmentIndex;
            lastTimeRef.current = now;
            lastRotationRef.current = currentRotation;
          }}
          style={{ transformBox: 'view-box', transformOrigin: '50% 50%', willChange: isSpinning ? 'transform' : 'auto' }}
          transition={{
            duration,
            ease: ['easeIn', [0.12, 0.92, 0.18, 1], 'easeOut', [0.2, 1.4, 0.4, 1]],
            times: isSpinning ? [0, 0.14, 0.88, 0.96, 1] : undefined,
          }}
        >
          <circle cx={center} cy={center} fill="#111827" r="144" />
          {renderOptions.map((option, index) => {
            const startAngle = mode === 'Rigged' && riggedAngles[index] ? riggedAngles[index].startAngle : index * segmentAngle;
            const endAngle = mode === 'Rigged' && riggedAngles[index] ? riggedAngles[index].endAngle : startAngle + segmentAngle;
            const midAngle = mode === 'Rigged' && riggedAngles[index] ? riggedAngles[index].midAngle : startAngle + segmentAngle / 2;
            const isLeftHalf = midAngle > 90 && midAngle < 270;
            const groupRotation = isLeftHalf ? midAngle + 90 : midAngle - 90;
            const displayLabel = mode === 'Emoji Mode' ? toEmojiLabel(option.label) : option.label;
            const labelLines = splitLabel(displayLabel);

            const isWinner = !isSpinning && winningIndex === index;
            const isDimmed = !isSpinning && winningIndex !== -1 && winningIndex !== index;

            const baseFontSize =
              renderOptions.length > 16
                ? displayLabel.length > 12
                  ? 9.5
                  : 11
                : renderOptions.length > 8
                  ? displayLabel.length > 12
                    ? 11
                    : 13
                  : displayLabel.length > 12
                    ? 13
                    : 15;
            const fontSize = isWinner ? baseFontSize + 1.5 : baseFontSize;
            const textX = isLeftHalf ? center - radius + 16 : center + radius - 16;
            const textAnchor = isLeftHalf ? 'start' : 'end';

            return (
              <g key={option.id}>
                <path
                  d={createSlicePath(startAngle, endAngle)}
                  fill={`url(#sliceGradient-${index})`}
                  stroke={isWinner ? '#ffffff' : activeConfig.wheelDesign.sliceStrokeColor}
                  strokeWidth={isWinner ? '4' : activeConfig.wheelDesign.sliceStrokeWidth}
                  style={{
                    opacity: isDimmed ? 0.35 : 1,
                    transition: 'opacity 0.6s ease-in-out, stroke 0.6s ease-in-out, stroke-width 0.6s ease-in-out',
                  }}
                />
                <g transform={`rotate(${groupRotation}, ${center}, ${center})`}>
                  <text
                    dominantBaseline="central"
                    fill="white"
                    fontSize={fontSize}
                    fontWeight="800"
                    letterSpacing="0"
                    paintOrder="stroke"
                    stroke={isWinner ? 'rgba(0,0,0,0.85)' : 'rgba(15,23,42,0.55)'}
                    strokeLinejoin="round"
                    strokeWidth={isWinner ? '5.5' : '4'}
                    textAnchor={textAnchor}
                    style={{
                      opacity: isDimmed ? 0.4 : 1,
                      transition: 'opacity 0.6s ease-in-out, font-size 0.6s ease-in-out',
                    }}
                    x={textX}
                    y={center}
                  >
                    {labelLines.length === 1 ? (
                      displayLabel
                    ) : (
                      <>
                        <tspan dy="-6" x={textX}>
                          {labelLines[0]}
                        </tspan>
                        <tspan dy="13" x={textX}>
                          {labelLines[1]}
                        </tspan>
                      </>
                    )}
                  </text>
                </g>
              </g>
            );
          })}
          {renderOptions.length === 0 && (
            <g pointerEvents="none">
              <circle cx={center} cy={center} r="130" fill="rgba(15, 23, 42, 0.45)" />
              <text dominantBaseline="central" fill="white" fontSize="16" fontWeight="bold" textAnchor="middle" x={center} y={center - 12}>
                🎡 Wheel is Empty!
              </text>
              <text dominantBaseline="central" fill="#cbd5e1" fontSize="12" textAnchor="middle" x={center} y={center + 14}>
                Add choices or load a preset
              </text>
            </g>
          )}
          <circle
            cx={center}
            cy={center}
            fill="none"
            r="144"
            stroke={activeConfig.wheelDesign.rimColor}
            strokeWidth={activeConfig.wheelDesign.rimWidth}
          />
          <circle
            cx={center}
            cy={center}
            fill="none"
            r="128"
            stroke={activeConfig.wheelDesign.innerRimColor}
            strokeWidth="1.5"
          />
        </motion.g>

        {!isSpinning && winner && winningColor && (
          <g pointerEvents="none">
            {radialParticles.map((p, idx) => {
              const startDist = 138;
              const endDist = 188;
              return (
                <motion.circle
                  key={idx}
                  cx={center + p.cos * startDist}
                  cy={center + p.sin * startDist}
                  r={3.5 * p.scale}
                  fill={winningColor}
                  initial={{ opacity: 0.9, scale: 0.2 }}
                  animate={{
                    cx: center + p.cos * endDist,
                    cy: center + p.sin * endDist,
                    opacity: 0,
                    scale: [0.2, 1.1 * p.scale, 0],
                  }}
                  transition={{
                    duration: p.duration,
                    delay: p.delay,
                    ease: 'easeOut',
                    repeat: Infinity,
                    repeatDelay: 0.7,
                  }}
                />
              );
            })}
          </g>
        )}

        <motion.g
          animate={pegControls}
          filter="url(#wheelShadow)"
          style={{ transformBox: 'view-box', transformOrigin: '50% 6.875%' }}
        >
          <path
            d={activeConfig.needleDesign.path}
            fill={activeConfig.needleDesign.fill}
            stroke={activeConfig.needleDesign.stroke}
            strokeLinejoin="round"
            strokeWidth={activeConfig.needleDesign.strokeWidth}
          />
        </motion.g>
        <g filter="url(#wheelShadow)">
          <circle cx={center} cy={center} fill={activeConfig.wheelDesign.hubOuterFill} r="38" />
          <circle cx={center} cy={center} fill={activeConfig.wheelDesign.hubMiddleFill} r="25" />
          <circle cx={center} cy={center} fill={activeConfig.wheelDesign.hubInnerFill} r="8" />
        </g>
      </svg>
    </motion.div>
  );
});

import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { content } from '../../config/content';

interface LoveNoteSceneProps {
  onComplete: () => void;
}

interface StrokeSpec {
  d: string;
  delay: number;
  duration: number;
}

// Hand-crafted cursive SVG strokes for "I Love You"
const SCRIPT_STROKES: StrokeSpec[] = [
  // "I"
  { d: 'M 52 38 C 62 34, 76 34, 84 38', delay: 0.7, duration: 0.35 },
  { d: 'M 68 37 C 64 56, 60 76, 56 92', delay: 1.0, duration: 0.45 },
  { d: 'M 42 94 C 54 96, 68 95, 78 90', delay: 1.4, duration: 0.35 },

  // "L"
  { d: 'M 118 36 C 112 58, 106 78, 104 92 C 114 94, 128 92, 138 86', delay: 1.85, duration: 0.6 },
  // "o"
  { d: 'M 148 76 C 140 76, 136 86, 142 91 C 149 95, 158 88, 156 80 C 155 75, 149 75, 146 78', delay: 2.45, duration: 0.45 },
  // "v"
  { d: 'M 162 76 C 166 86, 170 92, 174 92 C 179 92, 184 82, 188 74', delay: 2.9, duration: 0.4 },
  // "e"
  { d: 'M 192 84 C 202 82, 208 76, 204 72 C 198 69, 190 76, 192 86 C 194 94, 206 94, 214 86', delay: 3.3, duration: 0.45 },

  // "Y"
  { d: 'M 238 56 C 242 70, 248 78, 254 78 C 262 78, 268 64, 272 48 C 268 72, 262 96, 250 112 C 244 118, 236 114, 240 104', delay: 3.85, duration: 0.75 },
  // "o"
  { d: 'M 278 76 C 270 76, 266 86, 272 91 C 279 95, 288 88, 286 80 C 285 75, 279 75, 276 78', delay: 4.6, duration: 0.4 },
  // "u"
  { d: 'M 294 75 C 292 86, 294 93, 300 93 C 306 93, 312 84, 314 75 C 312 86, 314 93, 324 90', delay: 5.0, duration: 0.5 },
];

const BOKEH_SPOTS = [
  { left: '14%', top: '24%', size: 90, opacity: 0.16 },
  { left: '78%', top: '20%', size: 120, opacity: 0.12 },
  { left: '66%', top: '68%', size: 110, opacity: 0.14 },
  { left: '22%', top: '72%', size: 80, opacity: 0.15 },
];

export function LoveNoteScene({ onComplete }: LoveNoteSceneProps) {
  const shouldReduceMotion = useReducedMotion();
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [readyToAdvance, setReadyToAdvance] = useState(false);
  const [orbGrowing, setOrbGrowing] = useState(false);

  useEffect(() => {
    const totalMs = shouldReduceMotion ? 1600 : Math.round(6700 / speedMultiplier);
    const readyTimer = window.setTimeout(() => {
      setReadyToAdvance(true);
    }, totalMs);
    return () => window.clearTimeout(readyTimer);
  }, [shouldReduceMotion, speedMultiplier]);

  useEffect(() => {
    if (!readyToAdvance) return;
    const autoNext = window.setTimeout(() => {
      setOrbGrowing(true);
      window.setTimeout(() => onComplete(), shouldReduceMotion ? 200 : 650);
    }, 1100);
    return () => window.clearTimeout(autoNext);
  }, [readyToAdvance, onComplete, shouldReduceMotion]);

  const handleTap = () => {
    if (readyToAdvance) {
      setOrbGrowing(true);
      window.setTimeout(() => onComplete(), shouldReduceMotion ? 150 : 500);
      return;
    }
    setSpeedMultiplier(2.6);
  };

  return (
    <div
      onClick={handleTap}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') handleTap();
      }}
      aria-label="Love note scene. Tap to speed up or continue."
      className="relative flex h-full w-full cursor-pointer flex-col items-center justify-center overflow-hidden bg-crimson text-cream select-none"
    >
      {/* Faint grid background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(253,244,238,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(253,244,238,0.22) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* Soft bokeh */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {BOKEH_SPOTS.map((spot, idx) => (
          <motion.span
            key={idx}
            animate={
              shouldReduceMotion
                ? {}
                : { y: [0, -10, 0], scale: [1, 1.06, 1] }
            }
            transition={{ duration: 4 + idx, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute rounded-full bg-blush blur-2xl"
            style={{
              left: spot.left,
              top: spot.top,
              width: spot.size,
              height: spot.size,
              opacity: spot.opacity,
            }}
          />
        ))}
      </div>

      {/* Cinematic letterbox bars */}
      <motion.div
        aria-hidden="true"
        initial={{ y: -64 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="pointer-events-none absolute top-0 right-0 left-0 z-20 h-12 bg-plum sm:h-16"
      />
      <motion.div
        aria-hidden="true"
        initial={{ y: 64 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="pointer-events-none absolute right-0 bottom-0 left-0 z-20 h-12 bg-plum sm:h-16"
      />

      {/* Center Content */}
      <div className="relative z-10 flex w-full max-w-lg flex-col items-center px-6 text-center">
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 0.9, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 / speedMultiplier }}
          className="mb-3 font-body text-lg tracking-wide text-blush sm:text-xl"
        >
          {content.loveNoteLead}
        </motion.p>

        {/* Stroke-by-stroke SVG calligraphy */}
        <svg
          viewBox="0 0 365 135"
          className="w-full max-w-[360px] overflow-visible"
          role="img"
          aria-label={content.loveNoteScript}
        >
          {SCRIPT_STROKES.map((stroke, idx) => (
            <motion.path
              key={idx}
              d={stroke.d}
              fill="none"
              stroke="#FDF4EE"
              strokeWidth="4.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: shouldReduceMotion ? 1 : 0, opacity: 0.2 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                pathLength: {
                  delay: shouldReduceMotion ? 0 : stroke.delay / speedMultiplier,
                  duration: shouldReduceMotion ? 0.2 : stroke.duration / speedMultiplier,
                  ease: 'easeInOut',
                },
                opacity: {
                  delay: shouldReduceMotion ? 0 : stroke.delay / speedMultiplier,
                  duration: 0.15,
                },
              }}
            />
          ))}

          {/* Gold underline */}
          <motion.path
            d="M 48 112 Q 185 124 322 108"
            fill="none"
            stroke="#D9A441"
            strokeWidth="4"
            strokeLinecap="round"
            initial={{ pathLength: shouldReduceMotion ? 1 : 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{
              delay: shouldReduceMotion ? 0.2 : 5.55 / speedMultiplier,
              duration: shouldReduceMotion ? 0.2 : 0.65 / speedMultiplier,
              ease: 'easeOut',
            }}
          />
        </svg>

        {/* Subline */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 0.92, y: 0 }}
          transition={{
            delay: shouldReduceMotion ? 0.4 : 6.1 / speedMultiplier,
            duration: 0.6,
          }}
          className="mt-4 max-w-sm font-body text-base text-cream/90 sm:text-lg"
        >
          {content.loveNoteSubline}
        </motion.p>
      </div>

      {/* Subtle tap hint */}
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.65 }}
        transition={{ delay: 1.5 }}
        className="pointer-events-none absolute bottom-16 z-20 font-heading text-xs tracking-[0.2em] text-blush uppercase sm:bottom-20"
      >
        {readyToAdvance ? 'Tap to continue' : 'Tap to speed up'}
      </motion.span>

      {/* Warm orb transition into Scene 3 */}
      {orbGrowing && (
        <motion.div
          aria-hidden="true"
          initial={{ scale: 0, opacity: 0.85 }}
          animate={{ scale: 36, opacity: 1 }}
          transition={{ duration: shouldReduceMotion ? 0.2 : 0.65, ease: 'easeIn' }}
          className="pointer-events-none fixed top-1/2 left-1/2 z-40 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cream"
        />
      )}
    </div>
  );
}

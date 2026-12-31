import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Button } from '../../components/Button';
import { content } from '../../config/content';

interface GiftBoxSceneProps {
  onComplete: () => void;
}

const SPARKLES = [
  { dx: -92, dy: -88, delay: 0.05, size: 14, color: '#D9A441' },
  { dx: 86, dy: -96, delay: 0.1, size: 16, color: '#E5466F' },
  { dx: -116, dy: -32, delay: 0.14, size: 12, color: '#F47296' },
  { dx: 112, dy: -26, delay: 0.08, size: 13, color: '#D9A441' },
  { dx: -44, dy: -124, delay: 0.12, size: 15, color: '#E5466F' },
  { dx: 48, dy: -120, delay: 0.16, size: 12, color: '#D9A441' },
];

export function GiftBoxScene({ onComplete }: GiftBoxSceneProps) {
  const shouldReduceMotion = useReducedMotion();
  const [stage, setStage] = useState<'wrapped' | 'untying' | 'opened'>('wrapped');

  const handleOpen = () => {
    if (stage !== 'wrapped') return;
    setStage('untying');

    const untieDelay = shouldReduceMotion ? 120 : 520;
    window.setTimeout(() => {
      setStage('opened');
      if (!shouldReduceMotion) {
        confetti({
          particleCount: 48,
          spread: 70,
          origin: { y: 0.56 },
          colors: ['#E5466F', '#D9A441', '#FBD9DC', '#C41E56'],
          disableForReducedMotion: true,
        });
      }
    }, untieDelay);
  };

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-6 pt-16 pb-10 text-center text-ink select-none">
      {/* Top prompt */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="z-10 max-w-sm"
      >
        <p className="mb-1.5 font-heading text-xs font-medium tracking-[0.22em] text-rose uppercase">
          A Keepsake Box
        </p>
        <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
          {stage === 'opened'
            ? `For ${content.recipientName}`
            : 'Tap to untie the ribbon'}
        </h1>
      </motion.div>

      {/* Interactive Gift Box Centerpiece */}
      <div className="relative z-10 flex flex-col items-center justify-center">
        {/* Warm glow behind box when opened */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{
            opacity: stage === 'opened' ? 0.75 : 0.25,
            scale: stage === 'opened' ? 1.25 : 0.9,
          }}
          transition={{ duration: 0.6 }}
          className="pointer-events-none absolute h-64 w-64 rounded-full bg-gold/30 blur-3xl"
        />

        {/* Sparkles on open */}
        <AnimatePresence>
          {stage === 'opened' &&
            !shouldReduceMotion &&
            SPARKLES.map((sp, i) => (
              <motion.span
                key={i}
                aria-hidden="true"
                initial={{ opacity: 0, x: 0, y: 10, scale: 0.4 }}
                animate={{
                  opacity: [0, 1, 0],
                  x: sp.dx,
                  y: sp.dy,
                  scale: [0.4, 1.15, 0.7],
                  rotate: [0, 25],
                }}
                transition={{ duration: 1.1, delay: sp.delay, ease: 'easeOut' }}
                className="pointer-events-none absolute"
              >
                <svg
                  width={sp.size}
                  height={sp.size}
                  viewBox="0 0 24 24"
                  fill={sp.color}
                >
                  <path d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z" />
                </svg>
              </motion.span>
            ))}
        </AnimatePresence>

        {/* Rising Keepsake Note Card when opened */}
        <AnimatePresence>
          {stage === 'opened' && (
            <motion.div
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 40, scale: 0.85 }
              }
              animate={{ opacity: 1, y: -14, scale: 1 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="frosted-card mb-3 w-72 max-w-[85vw] px-6 py-5 shadow-lg"
            >
              <p className="font-script text-3xl text-crimson">
                Just for you
              </p>
              <p className="mt-1.5 font-body text-sm leading-relaxed text-ink/85">
                I tucked a few roses, memories, and quiet promises inside.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Box SVG Button */}
        <motion.button
          type="button"
          onClick={handleOpen}
          disabled={stage !== 'wrapped'}
          aria-label={
            stage === 'wrapped'
              ? 'Untie ribbon and open gift box'
              : 'Gift box opened'
          }
          whileHover={stage === 'wrapped' ? { scale: 1.03 } : undefined}
          whileTap={stage === 'wrapped' ? { scale: 0.97 } : undefined}
          animate={
            stage === 'untying' && !shouldReduceMotion
              ? { rotate: [-2, 2.5, -2, 1.5, 0] }
              : {}
          }
          transition={{ duration: 0.45 }}
          className="group relative flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-3xl p-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold disabled:cursor-default"
        >
          <svg
            width="210"
            height="190"
            viewBox="0 0 210 190"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="drop-shadow-[0_14px_24px_rgba(74,24,38,0.18)]"
          >
            {/* Box shadow on parchment */}
            <ellipse
              cx="105"
              cy="176"
              rx="74"
              ry="10"
              fill="rgba(74,24,38,0.12)"
            />

            {/* Box Base */}
            <rect
              x="35"
              y="78"
              width="140"
              height="94"
              rx="12"
              fill="#E5466F"
            />
            {/* Box Base subtle inner shade */}
            <rect
              x="35"
              y="78"
              width="140"
              height="16"
              fill="#C41E56"
              opacity="0.35"
            />
            {/* Vertical gold ribbon on base */}
            <rect x="93" y="78" width="24" height="94" fill="#D9A441" />
            <rect
              x="98"
              y="78"
              width="14"
              height="94"
              fill="#F7E8C8"
              opacity="0.3"
            />

            {/* Box Lid (lifts and tilts when opened) */}
            <motion.g
              animate={
                stage === 'opened'
                  ? shouldReduceMotion
                    ? { opacity: 0.25 }
                    : { y: -42, x: -16, rotate: -14, opacity: 0.9 }
                  : { y: 0, x: 0, rotate: 0, opacity: 1 }
              }
              transition={{ duration: 0.55, ease: 'easeOut' }}
              style={{ originX: '105px', originY: '68px' }}
            >
              <rect
                x="27"
                y="54"
                width="156"
                height="30"
                rx="8"
                fill="#C41E56"
              />
              {/* Horizontal ribbon on lid */}
              <rect x="93" y="54" width="24" height="30" fill="#D9A441" />

              {/* Bow */}
              <motion.g
                animate={
                  stage !== 'wrapped' && !shouldReduceMotion
                    ? { scale: 0.8, opacity: 0 }
                    : { scale: 1, opacity: 1 }
                }
                transition={{ duration: 0.35 }}
                style={{ originX: '105px', originY: '50px' }}
              >
                <path
                  d="M105 54 C 82 26, 56 32, 62 50 C 66 60, 88 58, 105 54 Z"
                  fill="#D9A441"
                  stroke="#F7E8C8"
                  strokeWidth="1.5"
                />
                <path
                  d="M105 54 C 128 26, 154 32, 148 50 C 144 60, 122 58, 105 54 Z"
                  fill="#D9A441"
                  stroke="#F7E8C8"
                  strokeWidth="1.5"
                />
                <circle cx="105" cy="53" r="8" fill="#F7E8C8" />
                <circle cx="105" cy="53" r="5" fill="#D9A441" />
              </motion.g>
            </motion.g>
          </svg>
        </motion.button>
      </div>

      {/* Bottom Action */}
      <div className="z-10 flex min-h-[52px] items-center justify-center">
        {stage === 'wrapped' ? (
          <Button variant="secondary" onClick={handleOpen}>
            Open Gift
          </Button>
        ) : stage === 'opened' ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <Button onClick={onComplete}>See What&apos;s Inside</Button>
          </motion.div>
        ) : (
          <p className="font-body text-sm text-ink/70">Untying…</p>
        )}
      </div>
    </div>
  );
}

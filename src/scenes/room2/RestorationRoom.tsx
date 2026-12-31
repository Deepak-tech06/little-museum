import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Button } from '../../components/Button';
import { PhotoFrame } from '../../components/PhotoFrame';
import { content } from '../../config/content';

interface RestorationRoomProps {
  onComplete: () => void;
}

const TOTAL_STEPS = 3;

export function RestorationRoom({ onComplete }: RestorationRoomProps) {
  const shouldReduceMotion = useReducedMotion();
  const [polishLevel, setPolishLevel] = useState(0);
  const featured = content.photos[1] ?? content.photos[0];
  const restored = polishLevel >= TOTAL_STEPS;

  const handlePolish = () => {
    setPolishLevel((p) => Math.min(TOTAL_STEPS, p + 1));
  };

  const blurPx = shouldReduceMotion ? 0 : Math.max(0, (TOTAL_STEPS - polishLevel) * 4);
  const sepiaPct = Math.max(0, (TOTAL_STEPS - polishLevel) * 28);
  const veilOpacity = Math.max(0, (TOTAL_STEPS - polishLevel) * 0.22);

  return (
    <div className="flex h-full w-full flex-col items-center justify-between overflow-y-auto px-5 pt-14 pb-20 text-center text-ink">
      <div className="max-w-md shrink-0">
        <p className="mb-1 font-heading text-xs font-medium tracking-[0.22em] text-rose uppercase">
          Room 02 · The Restoration Desk
        </p>
        <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
          <span className="gold-underline">
            {restored ? 'Restored to Warmth' : 'Polish the Keepsake'}
          </span>
        </h1>
        <p className="mt-2 font-body text-sm text-ink/75">
          {restored
            ? 'Some memories never fade — they just wait to be revisited.'
            : `Tap the frame to brush away the dust (${polishLevel}/${TOTAL_STEPS})`}
        </p>
      </div>

      {/* Restoration Frame */}
      <div className="my-3 flex w-full max-w-sm flex-col items-center">
        <motion.button
          type="button"
          onClick={handlePolish}
          disabled={restored}
          whileTap={restored ? undefined : { scale: 0.98 }}
          aria-label={
            restored
              ? 'Memory restored'
              : `Polish memory, step ${polishLevel + 1} of ${TOTAL_STEPS}`
          }
          className="relative w-full cursor-pointer overflow-hidden rounded-2xl border-2 border-gold/50 bg-cream p-3.5 shadow-[0_14px_34px_-10px_rgba(74,24,38,0.22)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-default"
        >
          <div
            className="relative aspect-[4/3] w-full overflow-hidden rounded-xl transition-all duration-500"
            style={{
              filter: `blur(${blurPx}px) sepia(${sepiaPct}%)`,
            }}
          >
            <PhotoFrame
              src={featured.src}
              title={featured.title}
              index={1}
              className="h-full w-full"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-parchment transition-opacity duration-500"
              style={{ opacity: veilOpacity }}
            />
          </div>

          <div className="mt-3 rounded-xl bg-parchment/60 px-4 py-2.5">
            <h2 className="font-heading text-lg font-semibold text-ink">
              {featured.title}
            </h2>
            <p className="mt-0.5 font-body text-sm text-ink/80">
              {restored
                ? featured.caption ?? 'Clear as the day it happened.'
                : 'Keep tapping to bring the colour back…'}
            </p>
          </div>
        </motion.button>
      </div>

      <div className="shrink-0">
        {restored ? (
          <Button onClick={onComplete}>Next Room</Button>
        ) : (
          <Button variant="secondary" onClick={handlePolish}>
            Polish ({polishLevel}/{TOTAL_STEPS})
          </Button>
        )}
      </div>
    </div>
  );
}

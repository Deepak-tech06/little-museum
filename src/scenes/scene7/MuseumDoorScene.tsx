import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Button } from '../../components/Button';
import { content } from '../../config/content';

interface MuseumDoorSceneProps {
  onComplete: () => void;
}

export function MuseumDoorScene({ onComplete }: MuseumDoorSceneProps) {
  const shouldReduceMotion = useReducedMotion();
  const [opening, setOpening] = useState(false);

  const handleEnter = () => {
    if (opening) return;
    setOpening(true);
    const delay = shouldReduceMotion ? 260 : 1250;
    window.setTimeout(() => {
      onComplete();
    }, delay);
  };

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-plum px-6 pt-14 pb-10 text-center text-cream select-none">
      {/* Warm sconce/lantern glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-12 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-gold/18 blur-3xl"
      />

      {/* Brass Nameplate */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="z-10 max-w-sm rounded-xl border border-gold/55 bg-plum/85 px-5 py-3 shadow-[0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-xs"
      >
        <p className="font-heading text-[11px] font-medium tracking-[0.24em] text-gold uppercase">
          Private Exhibition
        </p>
        <p className="mt-1 font-body text-sm text-parchment sm:text-base">
          {content.doorNamePlate}
        </p>
      </motion.div>

      {/* Arched Double Doors */}
      <div className="relative z-10 flex flex-col items-center justify-center">
        <button
          type="button"
          onClick={handleEnter}
          disabled={opening}
          aria-label="Open the museum doors"
          className="group relative flex h-72 w-52 cursor-pointer items-end justify-center overflow-hidden rounded-t-full border-2 border-gold/65 bg-gradient-to-b from-parchment via-cream to-blush p-2 shadow-[0_20px_50px_rgba(0,0,0,0.5)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold sm:h-80 sm:w-56"
          style={{ perspective: '900px' }}
        >
          {/* Warm interior light revealed behind the doors */}
          <motion.div
            animate={{
              opacity: opening ? 1 : 0.35,
              scale: opening ? 1.15 : 0.95,
            }}
            transition={{ duration: 0.8 }}
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-parchment via-cream to-blush px-4 text-ink"
          >
            <p className="font-script text-3xl text-crimson">
              {content.doorWelcome}
            </p>
          </motion.div>

          {/* Left Door Panel */}
          <motion.div
            animate={
              opening
                ? shouldReduceMotion
                  ? { opacity: 0 }
                  : { rotateY: -78, opacity: 0.85 }
                : { rotateY: 0, opacity: 1 }
            }
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'left center' }}
            className="relative h-full w-1/2 rounded-tl-full border-r border-gold/40 bg-gradient-to-b from-[#431129] to-[#260716] shadow-inner"
          >
            <div className="absolute inset-3 rounded-tl-full border border-gold/30" />
            {/* Brass handle */}
            <span className="absolute top-1/2 right-2.5 h-6 w-1.5 -translate-y-1/2 rounded-full bg-gold shadow-sm" />
          </motion.div>

          {/* Right Door Panel */}
          <motion.div
            animate={
              opening
                ? shouldReduceMotion
                  ? { opacity: 0 }
                  : { rotateY: 78, opacity: 0.85 }
                : { rotateY: 0, opacity: 1 }
            }
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'right center' }}
            className="relative h-full w-1/2 rounded-tr-full border-l border-gold/40 bg-gradient-to-b from-[#431129] to-[#260716] shadow-inner"
          >
            <div className="absolute inset-3 rounded-tr-full border border-gold/30" />
            {/* Brass handle */}
            <span className="absolute top-1/2 left-2.5 h-6 w-1.5 -translate-y-1/2 rounded-full bg-gold shadow-sm" />
          </motion.div>
        </button>
      </div>

      {/* Bottom CTA */}
      <div className="z-10 flex min-h-[52px] items-center justify-center">
        {opening ? (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="font-script text-3xl text-parchment"
          >
            {content.doorWelcome}
          </motion.p>
        ) : (
          <Button onClick={handleEnter}>Enter the Museum</Button>
        )}
      </div>
    </div>
  );
}

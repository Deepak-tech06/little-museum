import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Button } from '../../components/Button';
import { content } from '../../config/content';

interface ReasonJarRoomProps {
  onComplete: () => void;
}

export function ReasonJarRoom({ onComplete }: ReasonJarRoomProps) {
  const shouldReduceMotion = useReducedMotion();
  const [reasonIndex, setReasonIndex] = useState(0);
  const reasons = content.reasons;
  const currentReason = reasons[reasonIndex];

  const pullNext = () => {
    setReasonIndex((i) => (i + 1) % reasons.length);
  };

  return (
    <div className="flex h-full w-full flex-col items-center justify-between overflow-y-auto px-5 pt-14 pb-20 text-center text-ink">
      <div className="max-w-md shrink-0">
        <p className="mb-1 font-heading text-xs font-medium tracking-[0.22em] text-rose uppercase">
          Room 06 · The Reason Jar
        </p>
        <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
          <span className="gold-underline">Why It&apos;s Always You</span>
        </h1>
        <p className="mt-2 font-body text-sm text-ink/75">
          Tap the jar to pull out another note ({reasonIndex + 1}/{reasons.length})
        </p>
      </div>

      {/* Jar + Active Note */}
      <div className="my-3 flex w-full max-w-sm flex-col items-center gap-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={reasonIndex}
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 18, scale: 0.94 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -12, scale: 0.96 }
            }
            transition={{ duration: 0.25 }}
            className="frosted-card w-full px-6 py-5"
          >
            <p className="font-heading text-xs font-medium tracking-[0.18em] text-gold uppercase">
              Reason #{reasonIndex + 1}
            </p>
            <p className="mt-1.5 font-body text-lg leading-relaxed text-ink">
              &ldquo;{currentReason}&rdquo;
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Illustrated Jar Button */}
        <motion.button
          type="button"
          onClick={pullNext}
          whileHover={shouldReduceMotion ? undefined : { scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          aria-label="Pull another reason from the jar"
          className="cursor-pointer rounded-3xl p-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
        >
          <svg
            width="136"
            height="156"
            viewBox="0 0 136 156"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="drop-shadow-[0_10px_20px_rgba(74,24,38,0.14)]"
          >
            {/* Lid */}
            <rect
              x="36"
              y="12"
              width="64"
              height="16"
              rx="6"
              fill="#D9A441"
            />
            <rect
              x="42"
              y="28"
              width="52"
              height="8"
              rx="3"
              fill="#C41E56"
              opacity="0.25"
            />
            {/* Glass Body */}
            <path
              d="M34 36 H102 C110 36, 114 44, 114 54 V128 C114 140, 104 146, 92 146 H44 C32 146, 22 140, 22 128 V54 C22 44, 26 36, 34 36 Z"
              fill="rgba(253,244,238,0.75)"
              stroke="#D9A441"
              strokeWidth="2.5"
            />
            {/* Folded paper notes inside */}
            <rect
              x="36"
              y="98"
              width="28"
              height="16"
              rx="4"
              transform="rotate(-10 36 98)"
              fill="#FBD9DC"
            />
            <rect
              x="68"
              y="104"
              width="30"
              height="16"
              rx="4"
              transform="rotate(12 68 104)"
              fill="#F7E8C8"
            />
            <rect
              x="48"
              y="116"
              width="32"
              height="16"
              rx="4"
              transform="rotate(-4 48 116)"
              fill="#E5466F"
              opacity="0.75"
            />
            {/* Center heart label */}
            <path
              d="M68 86 C68 86, 52 75, 52 65 C52 59, 57 55, 62 55 C65 55, 67 57, 68 59 C69 57, 71 55, 74 55 C79 55, 84 59, 84 65 C84 75, 68 86, 68 86 Z"
              fill="#E5466F"
            />
          </svg>
        </motion.button>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <Button variant="secondary" onClick={pullNext}>
          Pull a Reason
        </Button>
        <Button onClick={onComplete}>Final Room</Button>
      </div>
    </div>
  );
}

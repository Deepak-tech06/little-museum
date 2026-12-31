import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Button } from '../../components/Button';
import { content } from '../../config/content';
import { useMuseumStore } from '../../store/useMuseumStore';

const STARS = [
  { left: '12%', top: '14%', size: 3, delay: 0 },
  { left: '28%', top: '22%', size: 2, delay: 0.5 },
  { left: '46%', top: '11%', size: 3, delay: 1.1 },
  { left: '68%', top: '18%', size: 2.5, delay: 0.3 },
  { left: '84%', top: '13%', size: 3, delay: 0.8 },
  { left: '18%', top: '38%', size: 2, delay: 1.4 },
  { left: '78%', top: '36%', size: 2.5, delay: 0.7 },
  { left: '90%', top: '52%', size: 2, delay: 1.2 },
  { left: '10%', top: '60%', size: 2.5, delay: 0.4 },
];

export function SkyRoom() {
  const shouldReduceMotion = useReducedMotion();
  const resetJourney = useMuseumStore((s) => s.resetJourney);
  const [copied, setCopied] = useState(false);

  const handleReply = async () => {
    const cleanPhone = content.replyPhone.replace(/[^\d]/g, '');
    if (cleanPhone) {
      const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
        content.replyPrefill
      )}`;
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }

    try {
      await navigator.clipboard.writeText(content.replyPrefill);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-plum px-6 pt-14 pb-20 text-center text-cream">
      {/* Twinkling Stars */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {STARS.map((star, idx) => (
          <motion.span
            key={idx}
            animate={
              shouldReduceMotion ? {} : { opacity: [0.3, 1, 0.3], scale: [1, 1.3, 1] }
            }
            transition={{
              duration: 2.8 + (idx % 3) * 0.6,
              delay: star.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute rounded-full bg-parchment"
            style={{
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
            }}
          />
        ))}
      </div>

      {/* Header */}
      <div className="z-10 max-w-md shrink-0">
        <p className="mb-1 font-heading text-xs font-medium tracking-[0.22em] text-gold uppercase">
          Room 07 · The Sky
        </p>
        <h1 className="font-script text-4xl text-parchment sm:text-5xl">
          Always Us
        </h1>
      </div>

      {/* Constellation Heart & Finale Message */}
      <motion.div
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="z-10 flex w-full max-w-md flex-col items-center rounded-3xl border border-gold/30 bg-plum/65 px-7 py-7 shadow-2xl backdrop-blur-md"
      >
        <svg
          width="110"
          height="96"
          viewBox="0 0 110 96"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="mb-4"
        >
          <path
            d="M55 82 L22 48 L22 28 L38 18 L55 30 L72 18 L88 28 L88 48 Z"
            stroke="#D9A441"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            opacity="0.75"
          />
          {[
            [55, 82],
            [22, 48],
            [22, 28],
            [38, 18],
            [55, 30],
            [72, 18],
            [88, 28],
            [88, 48],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="3.5" fill="#F7E8C8" />
          ))}
        </svg>

        <p className="font-body text-base leading-relaxed text-cream/95 sm:text-lg">
          {content.finaleMessage}
        </p>

        <p className="mt-4 font-script text-2xl text-gold">
          With love, {content.senderName}
        </p>
      </motion.div>

      {/* Finale Actions */}
      <div className="z-10 flex flex-wrap items-center justify-center gap-3">
        <Button onClick={handleReply}>
          {copied
            ? 'Copied Note!'
            : content.replyPhone
              ? `Reply to ${content.senderName}`
              : 'Copy Sweet Reply'}
        </Button>
        <Button
          variant="secondary"
          onClick={resetJourney}
          className="border-gold/50 bg-cream/95 text-ink"
        >
          Visit Again
        </Button>
      </div>
    </div>
  );
}

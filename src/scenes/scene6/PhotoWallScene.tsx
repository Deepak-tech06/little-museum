import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Button } from '../../components/Button';
import { content, type PhotoMemory } from '../../config/content';

interface PhotoWallSceneProps {
  onComplete: () => void;
}

const TILTS = [-2.5, 2, -1.5, 2.5, 1.8, -2.2, 1.5, -1.8];
const FALLBACK_GRADIENTS = [
  'from-blush via-cream to-parchment',
  'from-parchment via-blush to-cream',
  'from-cream via-blush to-rose/20',
  'from-blush via-parchment to-gold/20',
];

function PolaroidImage({
  photo,
  index,
  className = '',
}: {
  photo: PhotoMemory;
  index: number;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    const gradient = FALLBACK_GRADIENTS[index % FALLBACK_GRADIENTS.length];
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br ${gradient} p-3 text-center text-ink/70 ${className}`}
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="#E5466F"
          opacity="0.75"
          aria-hidden="true"
        >
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
        <span className="mt-1.5 font-body text-[11px] leading-tight">
          {photo.title}
        </span>
      </div>
    );
  }

  return (
    <img
      src={photo.src}
      alt={photo.title}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}

export function PhotoWallScene({ onComplete }: PhotoWallSceneProps) {
  const shouldReduceMotion = useReducedMotion();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIndex(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex]);

  const selectedPhoto =
    selectedIndex !== null ? content.photos[selectedIndex] : null;

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-y-auto px-4 pt-14 pb-8 text-center text-ink">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="z-10 mb-3 max-w-md shrink-0"
      >
        <p className="mb-1 font-heading text-xs font-medium tracking-[0.22em] text-rose uppercase">
          Memory Wall
        </p>
        <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
          <span className="gold-underline">{content.photoWallCaption}</span>
        </h1>
        <p className="mt-2 font-body text-xs text-ink/70 sm:text-sm">
          Tap any frame to take a closer look
        </p>
      </motion.div>

      {/* Polaroid Grid */}
      <div className="z-10 my-2 grid w-full max-w-2xl grid-cols-2 gap-3.5 sm:grid-cols-4 sm:gap-4">
        {content.photos.map((photo, idx) => {
          const tilt = shouldReduceMotion ? 0 : TILTS[idx % TILTS.length];
          return (
            <motion.button
              key={`${photo.title}-${idx}`}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 16, rotate: tilt }
              }
              animate={{ opacity: 1, y: 0, rotate: tilt }}
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : { scale: 1.05, rotate: 0, zIndex: 20 }
              }
              whileTap={{ scale: 0.97 }}
              transition={{
                duration: 0.35,
                delay: shouldReduceMotion ? 0 : idx * 0.05,
              }}
              aria-label={`View memory: ${photo.title}`}
              className="group relative flex min-h-[44px] cursor-pointer flex-col rounded-md bg-cream p-2 pb-3 text-left shadow-[0_8px_20px_-6px_rgba(74,24,38,0.2)] ring-1 ring-ink/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              {/* Washi tape accent */}
              <span
                aria-hidden="true"
                className="absolute -top-2 left-1/2 h-3.5 w-10 -translate-x-1/2 rounded-xs bg-gold/45 backdrop-blur-xs"
              />
              <div className="aspect-square w-full overflow-hidden rounded-xs bg-blush/35">
                <PolaroidImage
                  photo={photo}
                  index={idx}
                  className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <p className="mt-2 truncate font-body text-xs font-medium text-ink">
                {photo.title}
              </p>
            </motion.button>
          );
        })}
      </div>

      {/* Bottom CTA */}
      <div className="z-10 mt-3 shrink-0">
        <Button onClick={onComplete}>Approach the Door</Button>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedPhoto && selectedIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={selectedPhoto.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-plum/60 px-6 backdrop-blur-xs"
          >
            <motion.div
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.9, y: 12 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.92, y: 8 }
              }
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl bg-cream p-4 pb-5 text-center shadow-2xl ring-1 ring-gold/30"
            >
              <div className="aspect-square w-full overflow-hidden rounded-lg bg-blush/30">
                <PolaroidImage
                  photo={selectedPhoto}
                  index={selectedIndex}
                  className="h-full w-full"
                />
              </div>
              <h2 className="mt-3.5 font-heading text-xl font-semibold text-ink">
                {selectedPhoto.title}
              </h2>
              {selectedPhoto.caption && (
                <p className="mt-1 font-body text-sm text-ink/75">
                  {selectedPhoto.caption}
                </p>
              )}
              <div className="mt-4">
                <Button
                  variant="secondary"
                  onClick={() => setSelectedIndex(null)}
                >
                  Close
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

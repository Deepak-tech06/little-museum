import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Button } from '../../components/Button';
import { PhotoFrame } from '../../components/PhotoFrame';
import { content } from '../../config/content';

interface GalleryRoomProps {
  onComplete: () => void;
}

export function GalleryRoom({ onComplete }: GalleryRoomProps) {
  const shouldReduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const photos = content.photos;
  const current = photos[index];

  const prev = () => setIndex((i) => (i - 1 + photos.length) % photos.length);
  const next = () => setIndex((i) => (i + 1) % photos.length);

  return (
    <div className="flex h-full w-full flex-col items-center justify-between overflow-y-auto px-5 pt-14 pb-20 text-center text-ink">
      <div className="max-w-md shrink-0">
        <p className="mb-1 font-heading text-xs font-medium tracking-[0.22em] text-rose uppercase">
          Room 01 · The Gallery
        </p>
        <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
          <span className="gold-underline">Our Framed Moments</span>
        </h1>
      </div>

      {/* Exhibit Frame */}
      <div className="my-3 flex w-full max-w-sm flex-col items-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={
              shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: 18 }
            }
            animate={{ opacity: 1, x: 0 }}
            exit={
              shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: -18 }
            }
            transition={{ duration: 0.25 }}
            className="w-full rounded-2xl border-2 border-gold/45 bg-cream p-3.5 shadow-[0_14px_34px_-10px_rgba(74,24,38,0.22)]"
          >
            <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-blush/30">
              <PhotoFrame
                src={current.src}
                title={current.title}
                index={index}
                className="h-full w-full"
              />
            </div>

            {/* Museum Plaque */}
            <div className="mt-3 rounded-xl bg-parchment/60 px-4 py-2.5 text-center">
              <p className="font-heading text-[11px] tracking-[0.18em] text-ink/55 uppercase">
                Exhibit {String(index + 1).padStart(2, '0')} of{' '}
                {String(photos.length).padStart(2, '0')}
              </p>
              <h2 className="mt-0.5 font-heading text-lg font-semibold text-ink">
                {current.title}
              </h2>
              {current.caption && (
                <p className="mt-0.5 font-body text-sm text-ink/80">
                  {current.caption}
                </p>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Controls */}
        <div className="mt-3.5 flex items-center gap-3">
          <Button variant="secondary" onClick={prev} aria-label="Previous photo">
            ← Prev
          </Button>
          <Button variant="secondary" onClick={next} aria-label="Next photo">
            Next →
          </Button>
        </div>
      </div>

      <div className="shrink-0">
        <Button onClick={onComplete}>Next Room</Button>
      </div>
    </div>
  );
}

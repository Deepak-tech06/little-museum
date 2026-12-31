import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Button } from '../../components/Button';
import { PhotoFrame } from '../../components/PhotoFrame';
import { content } from '../../config/content';

interface TimelineRoomProps {
  onComplete: () => void;
}

export function TimelineRoom({ onComplete }: TimelineRoomProps) {
  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const chapters = content.timeline;
  const active = chapters[activeIndex];

  return (
    <div className="flex h-full w-full flex-col items-center justify-between overflow-y-auto px-5 pt-14 pb-20 text-center text-ink">
      <div className="max-w-md shrink-0">
        <p className="mb-1 font-heading text-xs font-medium tracking-[0.22em] text-rose uppercase">
          Room 03 · The Timeline
        </p>
        <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
          <span className="gold-underline">How We Got Here</span>
        </h1>
      </div>

      {/* Chapter Stepper */}
      <div className="my-3 flex w-full max-w-md flex-col items-center gap-4">
        <div
          role="tablist"
          aria-label="Timeline chapters"
          className="flex flex-wrap items-center justify-center gap-2"
        >
          {chapters.map((chapter, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={chapter.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveIndex(idx)}
                className={`min-h-[44px] cursor-pointer rounded-full px-4 py-2 font-heading text-xs font-medium tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                  isSelected
                    ? 'bg-rose text-cream shadow-sm'
                    : 'border border-gold/35 bg-cream/80 text-ink hover:bg-parchment'
                }`}
              >
                {chapter.date}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            role="tabpanel"
            initial={
              shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={
              shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }
            }
            transition={{ duration: 0.25 }}
            className="frosted-card w-full p-4 text-left"
          >
            <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-blush/30">
              <PhotoFrame
                src={active.src}
                title={active.label}
                index={activeIndex}
                className="h-full w-full"
              />
            </div>
            <p className="mt-3 font-heading text-xs font-medium tracking-[0.18em] text-rose uppercase">
              {active.date}
            </p>
            <h2 className="mt-0.5 font-heading text-xl font-semibold text-ink">
              {active.label}
            </h2>
            <p className="mt-1.5 font-body text-sm leading-relaxed text-ink/85">
              {active.story}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        {activeIndex < chapters.length - 1 ? (
          <Button
            variant="secondary"
            onClick={() => setActiveIndex((i) => i + 1)}
          >
            Next Chapter
          </Button>
        ) : null}
        <Button onClick={onComplete}>Next Room</Button>
      </div>
    </div>
  );
}

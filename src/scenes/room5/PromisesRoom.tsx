import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Button } from '../../components/Button';
import { content } from '../../config/content';

interface PromisesRoomProps {
  onComplete: () => void;
}

export function PromisesRoom({ onComplete }: PromisesRoomProps) {
  const shouldReduceMotion = useReducedMotion();
  const [sealed, setSealed] = useState<number[]>([]);

  const togglePromise = (idx: number) => {
    setSealed((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const allSealed = sealed.length === content.promises.length;

  const sealAll = () => {
    setSealed(content.promises.map((_, i) => i));
  };

  return (
    <div className="flex h-full w-full flex-col items-center justify-between overflow-y-auto px-5 pt-14 pb-20 text-center text-ink">
      <div className="max-w-md shrink-0">
        <p className="mb-1 font-heading text-xs font-medium tracking-[0.22em] text-rose uppercase">
          Room 05 · The Promises
        </p>
        <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
          <span className="gold-underline">Quiet Promises</span>
        </h1>
        <p className="mt-2 font-body text-sm text-ink/75">
          Tap each promise to seal it ({sealed.length}/{content.promises.length})
        </p>
      </div>

      {/* Promise List */}
      <ul className="my-3 flex w-full max-w-md flex-col gap-2.5 text-left">
        {content.promises.map((promise, idx) => {
          const isSealed = sealed.includes(idx);
          return (
            <motion.li
              key={idx}
              initial={
                shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.3,
                delay: shouldReduceMotion ? 0 : idx * 0.05,
              }}
            >
              <button
                type="button"
                onClick={() => togglePromise(idx)}
                aria-pressed={isSealed}
                className={`flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                  isSealed
                    ? 'border-gold/60 bg-parchment/85 shadow-sm'
                    : 'border-gold/25 bg-cream/75 hover:bg-cream'
                }`}
              >
                <span className="font-body text-sm font-medium text-ink sm:text-base">
                  {promise}
                </span>
                <span
                  aria-hidden="true"
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm transition-colors ${
                    isSealed
                      ? 'bg-rose text-cream'
                      : 'border border-gold/45 bg-cream text-ink/35'
                  }`}
                >
                  ♥
                </span>
              </button>
            </motion.li>
          );
        })}
      </ul>

      <div className="flex shrink-0 items-center gap-3">
        {!allSealed && (
          <Button variant="secondary" onClick={sealAll}>
            Seal All
          </Button>
        )}
        <Button onClick={onComplete}>Next Room</Button>
      </div>
    </div>
  );
}

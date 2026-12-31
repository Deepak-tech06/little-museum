import { useEffect } from 'react';
import { Howler } from 'howler';
import { motion } from 'framer-motion';
import { useMuseumStore } from '../store/useMuseumStore';

interface SoundToggleProps {
  darkSurface?: boolean;
}

export function SoundToggle({ darkSurface = false }: SoundToggleProps) {
  const muted = useMuseumStore((s) => s.muted);
  const toggleMute = useMuseumStore((s) => s.toggleMute);

  useEffect(() => {
    Howler.mute(muted);
  }, [muted]);

  return (
    <motion.button
      type="button"
      onClick={toggleMute}
      whileTap={{ scale: 0.92 }}
      aria-label={muted ? 'Unmute sound' : 'Mute sound'}
      aria-pressed={!muted}
      className={`fixed top-4 right-4 z-50 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border backdrop-blur-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
        darkSurface
          ? 'border-cream/25 bg-plum/55 text-cream hover:bg-plum/75'
          : 'border-gold/35 bg-cream/80 text-ink shadow-sm hover:bg-cream'
      }`}
      style={{
        marginTop: 'env(safe-area-inset-top)',
        marginRight: 'env(safe-area-inset-right)',
      }}
    >
      {muted ? (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M11 5L6 9H2v6h4l5 4V5z" />
          <line x1="23" y1="9" x2="17" y2="15" />
          <line x1="17" y1="9" x2="23" y2="15" />
        </svg>
      ) : (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M11 5L6 9H2v6h4l5 4V5z" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
      )}
    </motion.button>
  );
}

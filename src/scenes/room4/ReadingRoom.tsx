import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Button } from '../../components/Button';
import { content } from '../../config/content';

interface ReadingRoomProps {
  onComplete: () => void;
}

export function ReadingRoom({ onComplete }: ReadingRoomProps) {
  const shouldReduceMotion = useReducedMotion();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioStatus, setAudioStatus] = useState<'idle' | 'playing' | 'unavailable'>('idle');

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const toggleVoiceNote = () => {
    if (audioStatus === 'unavailable') return;

    if (!audioRef.current) {
      const audio = new Audio(content.voiceNote);
      audio.addEventListener('ended', () => setAudioStatus('idle'));
      audio.addEventListener('error', () => setAudioStatus('unavailable'));
      audioRef.current = audio;
    }

    const audio = audioRef.current;
    if (audioStatus === 'playing') {
      audio.pause();
      setAudioStatus('idle');
    } else {
      audio
        .play()
        .then(() => setAudioStatus('playing'))
        .catch(() => setAudioStatus('unavailable'));
    }
  };

  return (
    <div className="flex h-full w-full flex-col items-center justify-between overflow-y-auto px-5 pt-14 pb-20 text-center text-ink">
      <div className="max-w-md shrink-0">
        <p className="mb-1 font-heading text-xs font-medium tracking-[0.22em] text-rose uppercase">
          Room 04 · The Reading Room
        </p>
        <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
          <span className="gold-underline">A Letter for You</span>
        </h1>
      </div>

      {/* Letter Card */}
      <motion.article
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="frosted-card my-3 w-full max-w-md px-6 py-6 text-left"
      >
        <div className="mb-4 flex items-center justify-between border-b border-gold/25 pb-3">
          <span className="font-script text-3xl text-crimson">
            Dear {content.recipientName}
          </span>
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-crimson/15 text-crimson"
          >
            ♥
          </span>
        </div>

        <div className="space-y-3 font-body text-base leading-relaxed text-ink/90">
          {content.letter.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        <p className="mt-4 text-right font-script text-2xl text-crimson">
          — {content.senderName}
        </p>

        {/* Optional Voice Note */}
        {content.voiceNote && (
          <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-gold/30 bg-parchment/55 px-4 py-2.5">
            <div className="text-left">
              <p className="font-heading text-xs font-semibold text-ink">
                Voice Note from {content.senderName}
              </p>
              <p className="font-body text-xs text-ink/70">
                {audioStatus === 'unavailable'
                  ? 'Add /media/voice.mp3 to enable playback'
                  : audioStatus === 'playing'
                    ? 'Playing…'
                    : 'Tap to listen'}
              </p>
            </div>
            <Button
              variant="secondary"
              onClick={toggleVoiceNote}
              disabled={audioStatus === 'unavailable'}
              className="px-4 py-2 text-sm"
            >
              {audioStatus === 'playing' ? 'Pause' : 'Play'}
            </Button>
          </div>
        )}
      </motion.article>

      <div className="shrink-0">
        <Button onClick={onComplete}>Next Room</Button>
      </div>
    </div>
  );
}

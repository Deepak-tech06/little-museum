import { useEffect, useRef } from 'react';
import { Howl, Howler } from 'howler';
import { content } from '../config/content';
import { useMuseumStore } from '../store/useMuseumStore';

/**
 * Starts looping background music on the first user interaction
 * when `content.backgroundMusic` is configured.
 */
export function BackgroundMusic() {
  const audioStarted = useMuseumStore((s) => s.audioStarted);
  const muted = useMuseumStore((s) => s.muted);
  const howlRef = useRef<Howl | null>(null);
  const loadedRef = useRef(false);

  useEffect(() => {
    if (!audioStarted || !content.backgroundMusic || howlRef.current) return;

    const howl = new Howl({
      src: [content.backgroundMusic],
      loop: true,
      volume: 0.35,
      html5: true,
      onload: () => {
        loadedRef.current = true;
        if (!useMuseumStore.getState().muted && !howl.playing()) {
          howl.play();
        }
      },
      onloaderror: () => {
        loadedRef.current = false;
      },
    });

    howlRef.current = howl;
    if (Howler.ctx && Howler.ctx.state === 'suspended') {
      void Howler.ctx.resume();
    }
    if (!muted) {
      howl.play();
    }
  }, [audioStarted, muted]);

  useEffect(() => {
    const howl = howlRef.current;
    if (!howl || !loadedRef.current) return;
    if (!muted && audioStarted && !howl.playing()) {
      howl.play();
    }
  }, [muted, audioStarted]);

  useEffect(() => {
    return () => {
      if (howlRef.current) {
        howlRef.current.unload();
        howlRef.current = null;
      }
    };
  }, []);

  return null;
}

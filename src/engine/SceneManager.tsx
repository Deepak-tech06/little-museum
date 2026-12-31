import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Particles } from '../components/Particles';
import { BackgroundMusic } from '../components/BackgroundMusic';
import { ProgressDots } from '../components/ProgressDots';
import { SoundToggle } from '../components/SoundToggle';
import { CupidsArrowScene } from '../scenes/scene1/CupidsArrowScene';
import { LoveNoteScene } from '../scenes/scene2/LoveNoteScene';
import { BloomingTreeScene } from '../scenes/scene3/BloomingTreeScene';
import { GiftBoxScene } from '../scenes/scene4/GiftBoxScene';
import { RoseShowerScene } from '../scenes/scene5/RoseShowerScene';
import { PhotoWallScene } from '../scenes/scene6/PhotoWallScene';
import { MuseumDoorScene } from '../scenes/scene7/MuseumDoorScene';
import { GalleryRoom } from '../scenes/room1/GalleryRoom';
import { RestorationRoom } from '../scenes/room2/RestorationRoom';
import { TimelineRoom } from '../scenes/room3/TimelineRoom';
import { ReadingRoom } from '../scenes/room4/ReadingRoom';
import { PromisesRoom } from '../scenes/room5/PromisesRoom';
import { ReasonJarRoom } from '../scenes/room6/ReasonJarRoom';
import { SkyRoom } from '../scenes/room7/SkyRoom';
import {
  isValidSceneId,
  SCENE_META,
  type SceneId,
  useMuseumStore,
} from '../store/useMuseumStore';

export function SceneManager() {
  const currentSceneId = useMuseumStore((s) => s.currentSceneId);
  const goToScene = useMuseumStore((s) => s.goToScene);
  const completeCurrentScene = useMuseumStore((s) => s.completeCurrentScene);
  const startAudio = useMuseumStore((s) => s.startAudio);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedScene = params.get('scene');
    if (isValidSceneId(requestedScene)) {
      goToScene(requestedScene);
    }
  }, [goToScene]);

  const meta = SCENE_META[currentSceneId];

  const handleFirstTouch = () => {
    startAudio();
  };

  const renderScene = (id: SceneId) => {
    switch (id) {
      case 'scene1':
        return <CupidsArrowScene onComplete={completeCurrentScene} />;
      case 'scene2':
        return <LoveNoteScene onComplete={completeCurrentScene} />;
      case 'scene3':
        return <BloomingTreeScene onComplete={completeCurrentScene} />;
      case 'scene4':
        return <GiftBoxScene onComplete={completeCurrentScene} />;
      case 'scene5':
        return <RoseShowerScene onComplete={completeCurrentScene} />;
      case 'scene6':
        return <PhotoWallScene onComplete={completeCurrentScene} />;
      case 'scene7':
        return <MuseumDoorScene onComplete={completeCurrentScene} />;
      case 'room1':
        return <GalleryRoom onComplete={completeCurrentScene} />;
      case 'room2':
        return <RestorationRoom onComplete={completeCurrentScene} />;
      case 'room3':
        return <TimelineRoom onComplete={completeCurrentScene} />;
      case 'room4':
        return <ReadingRoom onComplete={completeCurrentScene} />;
      case 'room5':
        return <PromisesRoom onComplete={completeCurrentScene} />;
      case 'room6':
        return <ReasonJarRoom onComplete={completeCurrentScene} />;
      case 'room7':
        return <SkyRoom />;
    }
  };

  return (
    <main
      onPointerDown={handleFirstTouch}
      className={`scene-shell paper-grain transition-colors duration-500 ${meta.bgClass}`}
    >
      <Particles count={meta.kind === 'story' ? 10 : 6} />
      <BackgroundMusic />
      <SoundToggle darkSurface={meta.darkSurface} />

      <AnimatePresence mode="wait">
        <motion.section
          key={currentSceneId}
          aria-label={meta.label}
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0.2 : 0.4, ease: 'easeOut' }}
          className="relative z-10 h-full w-full"
        >
          {renderScene(currentSceneId)}
        </motion.section>
      </AnimatePresence>

      {meta.kind === 'room' && (
        <ProgressDots
          currentSceneId={currentSceneId}
          onSelectRoom={goToScene}
        />
      )}
    </main>
  );
}

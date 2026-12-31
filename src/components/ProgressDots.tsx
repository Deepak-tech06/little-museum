import { ROOM_IDS, SCENE_META, type SceneId } from '../store/useMuseumStore';

interface ProgressDotsProps {
  currentSceneId: SceneId;
  onSelectRoom?: (id: SceneId) => void;
}

export function ProgressDots({ currentSceneId, onSelectRoom }: ProgressDotsProps) {
  const currentIndex = ROOM_IDS.indexOf(currentSceneId);
  if (currentIndex === -1) return null;

  const isDark = SCENE_META[currentSceneId]?.darkSurface;

  return (
    <nav
      aria-label="Museum rooms progress"
      className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border border-gold/25 bg-cream/70 px-4 py-2 backdrop-blur-md"
      style={{
        marginBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      {ROOM_IDS.map((roomId, index) => {
        const isCurrent = roomId === currentSceneId;
        const isPast = index < currentIndex;
        const label = SCENE_META[roomId].label;

        return (
          <button
            key={roomId}
            type="button"
            onClick={() => onSelectRoom?.(roomId)}
            aria-label={`Room ${index + 1}: ${label}`}
            aria-current={isCurrent ? 'step' : undefined}
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-gold"
          >
            <span
              className={`block rounded-full transition-all duration-300 ${
                isCurrent
                  ? 'h-3 w-3 bg-rose ring-4 ring-rose/25'
                  : isPast
                    ? 'h-2.5 w-2.5 bg-gold'
                    : isDark
                      ? 'h-2 w-2 bg-ink/35'
                      : 'h-2 w-2 bg-ink/25'
              }`}
            />
          </button>
        );
      })}
    </nav>
  );
}

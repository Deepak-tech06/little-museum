import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const SCENE_ORDER = [
  'scene1',
  'scene2',
  'scene3',
  'scene4',
  'scene5',
  'scene6',
  'scene7',
  'room1',
  'room2',
  'room3',
  'room4',
  'room5',
  'room6',
  'room7',
] as const;

export type SceneId = (typeof SCENE_ORDER)[number];

export const ROOM_IDS: SceneId[] = [
  'room1',
  'room2',
  'room3',
  'room4',
  'room5',
  'room6',
  'room7',
];

export interface SceneMeta {
  id: SceneId;
  label: string;
  kind: 'story' | 'room';
  bgClass: string;
  darkSurface?: boolean;
}

export const SCENE_META: Record<SceneId, SceneMeta> = {
  scene1: { id: 'scene1', label: "Cupid's Arrow", kind: 'story', bgClass: 'bg-cream' },
  scene2: { id: 'scene2', label: 'Love Note', kind: 'story', bgClass: 'bg-crimson text-cream', darkSurface: true },
  scene3: { id: 'scene3', label: 'Blooming Tree', kind: 'story', bgClass: 'bg-cream' },
  scene4: { id: 'scene4', label: 'Gift Box', kind: 'story', bgClass: 'bg-parchment' },
  scene5: { id: 'scene5', label: 'Rose Shower', kind: 'story', bgClass: 'bg-parchment' },
  scene6: { id: 'scene6', label: 'Photo Wall', kind: 'story', bgClass: 'bg-parchment' },
  scene7: { id: 'scene7', label: 'Museum Door', kind: 'story', bgClass: 'bg-plum text-cream', darkSurface: true },
  room1: { id: 'room1', label: 'The Gallery', kind: 'room', bgClass: 'bg-gradient-to-b from-cream to-blush' },
  room2: { id: 'room2', label: 'The Restoration Desk', kind: 'room', bgClass: 'bg-gradient-to-b from-cream to-blush' },
  room3: { id: 'room3', label: 'The Timeline', kind: 'room', bgClass: 'bg-gradient-to-b from-cream to-blush' },
  room4: { id: 'room4', label: 'The Reading Room', kind: 'room', bgClass: 'bg-gradient-to-b from-cream to-parchment' },
  room5: { id: 'room5', label: 'The Promises', kind: 'room', bgClass: 'bg-gradient-to-b from-cream to-blush' },
  room6: { id: 'room6', label: 'The Reason Jar', kind: 'room', bgClass: 'bg-gradient-to-b from-cream to-blush' },
  room7: { id: 'room7', label: 'The Sky', kind: 'room', bgClass: 'bg-plum text-cream', darkSurface: true },
};

export function isValidSceneId(value: string | null): value is SceneId {
  return value !== null && (SCENE_ORDER as readonly string[]).includes(value);
}

interface MuseumState {
  currentSceneId: SceneId;
  muted: boolean;
  audioStarted: boolean;
  completedScenes: SceneId[];
  goToScene: (id: SceneId) => void;
  completeCurrentScene: () => void;
  toggleMute: () => void;
  startAudio: () => void;
  resetJourney: () => void;
}

export const useMuseumStore = create<MuseumState>()(
  persist(
    (set, get) => ({
      currentSceneId: 'scene1',
      muted: false,
      audioStarted: false,
      completedScenes: [],
      goToScene: (id) => set({ currentSceneId: id }),
      completeCurrentScene: () => {
        const { currentSceneId, completedScenes } = get();
        const currentIndex = SCENE_ORDER.indexOf(currentSceneId);
        const nextScene =
          currentIndex >= 0 && currentIndex < SCENE_ORDER.length - 1
            ? SCENE_ORDER[currentIndex + 1]
            : currentSceneId;
        const updatedCompleted = completedScenes.includes(currentSceneId)
          ? completedScenes
          : [...completedScenes, currentSceneId];
        set({
          currentSceneId: nextScene,
          completedScenes: updatedCompleted,
        });
      },
      toggleMute: () => set((state) => ({ muted: !state.muted })),
      startAudio: () => set({ audioStarted: true }),
      resetJourney: () => set({ currentSceneId: 'scene1', completedScenes: [] }),
    }),
    {
      name: 'little-museum-of-us-state',
      partialize: (state) => ({
        currentSceneId: state.currentSceneId,
        muted: state.muted,
        completedScenes: state.completedScenes,
      }),
    }
  )
);

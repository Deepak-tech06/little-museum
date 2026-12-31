import { MotionConfig } from 'framer-motion';
import { SceneManager } from './engine/SceneManager';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SceneManager />
    </MotionConfig>
  );
}

export default App;

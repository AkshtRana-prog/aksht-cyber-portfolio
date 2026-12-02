import { InteractionSystem } from './InteractionSystem';
import { AudioManager } from '../../audio/proceduralAudio';

// Scene state machine — exterior swamp ↔ 5-room connected mansion interior.
export type SceneName = 'swamp' | 'entrance' | 'certificate' | 'laboratory' | 'archive' | 'contact';

type TransitionListener = (scene: SceneName, transitioning: boolean, teleportToken: number) => void;

class SceneTransitionClass {
  private current: SceneName = 'swamp';
  private transitioning = false;
  private teleportToken = 0;
  private listeners: Set<TransitionListener> = new Set();

  get currentScene() { return this.current; }
  get isTransitioning() { return this.transitioning; }
  get isInterior() { return this.current !== 'swamp'; }

  subscribe(fn: TransitionListener) {
    this.listeners.add(fn);
    fn(this.current, this.transitioning, this.teleportToken);
    return () => this.listeners.delete(fn);
  }

  private emit() {
    for (const fn of this.listeners) fn(this.current, this.transitioning, this.teleportToken);
  }

  /** Instant update when player walks seamlessly between interior rooms */
  setActiveRoom(room: Exclude<SceneName, 'swamp'>) {
    if (this.transitioning || this.current === 'swamp' || this.current === room) return;
    this.current = room;
    AudioManager.play('door-pass');
    this.emit();
  }

  /** Fade transition + player reposition (for Swamp <-> Mansion or quick room warp) */
  async transition(to: SceneName) {
    if (this.transitioning) return;
    this.transitioning = true;
    InteractionSystem.clear();
    this.emit();
    await new Promise((r) => setTimeout(r, 420));
    this.current = to;
    this.teleportToken += 1;
    this.transitioning = false;
    this.emit();
  }
}

export const SceneTransition = new SceneTransitionClass();

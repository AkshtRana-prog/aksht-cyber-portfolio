// Proximity-based interaction system.
// Tracks interactive objects in the world and surfaces the nearest one.
// Works with keyboard (E), mouse click, and touch (interact button).

import { Vector3 } from 'three';

export type InteractionKind =
  | 'dialogue'
  | 'project'
  | 'certificate'
  | 'blog'
  | 'contact'
  | 'toggle'
  | 'scene';

export interface WorldInteraction {
  id: string;
  label: string;
  prompt: string;
  kind: InteractionKind;
  targetId?: string;
  position: Vector3;
  radius: number; // interaction trigger radius
  onActivate: () => void;
  onEnterRange?: () => void;
  onExitRange?: () => void;
}

class InteractionSystemClass {
  private objects: Map<string, WorldInteraction> = new Map();
  private activeId: string | null = null;
  private listeners: Set<(active: WorldInteraction | null) => void> = new Set();

  register(obj: WorldInteraction) {
    this.objects.set(obj.id, obj);
  }

  unregister(id: string) {
    this.objects.delete(id);
    if (this.activeId === id) {
      this.activeId = null;
      this.notify(null);
    }
  }

  clear() {
    this.objects.clear();
    if (this.activeId !== null) {
      this.activeId = null;
      this.notify(null);
    }
  }

  update(playerPosition: Vector3) {
    let nearest: WorldInteraction | null = null;
    let nearestDist = Infinity;

    for (const obj of this.objects.values()) {
      const dist = playerPosition.distanceTo(obj.position);
      if (dist < obj.radius && dist < nearestDist) {
        nearest = obj;
        nearestDist = dist;
      }
    }

    const newId = nearest?.id ?? null;
    if (newId !== this.activeId) {
      if (this.activeId) this.objects.get(this.activeId)?.onExitRange?.();
      this.activeId = newId;
      if (nearest) nearest.onEnterRange?.();
      this.notify(nearest);
    }
  }

  activate() {
    if (this.activeId) this.objects.get(this.activeId)?.onActivate();
  }

  getActive(): WorldInteraction | null {
    return this.activeId ? (this.objects.get(this.activeId) ?? null) : null;
  }

  subscribe(fn: (active: WorldInteraction | null) => void) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private notify(active: WorldInteraction | null) {
    for (const fn of this.listeners) fn(active);
  }
}

export const InteractionSystem = new InteractionSystemClass();

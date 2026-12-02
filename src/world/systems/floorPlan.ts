// Shared terrain heightmap, 5-room non-overlapping mansion + underground cyber dungeon coordinates,
// walk-height ramps (including dungeon stairs), room detection, and AABB / camera-ray collisions.

import * as THREE from 'three';

export interface AABB2D {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export type InteriorRoomId = 'entrance' | 'certificate' | 'laboratory' | 'archive' | 'contact';

export const LAB_FLOOR_Y = -4.2;

export const INTERIOR_BOUNDS: Record<InteriorRoomId, AABB2D> = {
  entrance:    { minX: -5.3,  maxX: 5.3,   minZ: -5.3,  maxZ: 5.1 },
  certificate: { minX: -16.2, maxX: -5.65, minZ: -5.3,  maxZ: 5.1 },
  laboratory:  { minX: -7.2,  maxX: 7.2,   minZ: -26.5, maxZ: -12.6 },
  archive:     { minX: 5.65,  maxX: 17.2,  minZ: -5.3,  maxZ: 5.1 },
  contact:     { minX: 7.7,   maxX: 17.2,  minZ: -14.2, maxZ: -5.65 },
};

export const ROOM_SPAWNS: Record<InteriorRoomId, { pos: [number, number, number]; yaw: number }> = {
  entrance:    { pos: [0, 0, 1.5],            yaw: 0 },
  certificate: { pos: [-9.8, 0, 0],           yaw: Math.PI / 2 },
  laboratory:  { pos: [0, LAB_FLOOR_Y, -16.8], yaw: 0 },
  archive:     { pos: [9.8, 0, 0],            yaw: -Math.PI / 2 },
  contact:     { pos: [12.0, 0, -9.8],        yaw: 0 },
};

export function detectInteriorRoom(x: number, z: number): InteriorRoomId {
  if (x < -5.45) return 'certificate';
  if (z < -7.5 && x < 7.35) return 'laboratory';
  if (x >= 7.35 && z < -5.45) return 'contact';
  if (x > 5.45) return 'archive';
  return 'entrance';
}

/**
 * Computes exact floor elevation anywhere inside the mansion, including the
 * underground Cyber Dungeon staircase descending from z = -5.5 (y=0) to z = -12.5 (y=-4.2).
 */
export function getInteriorWalkHeight(x: number, z: number): number {
  if (x >= -2.1 && x <= 2.1 && z <= -5.5 && z >= -12.5) {
    const t = THREE.MathUtils.clamp((-5.5 - z) / 7.0, 0, 1);
    return t * LAB_FLOOR_Y;
  }
  if (z < -12.5 && x < 7.45) {
    return LAB_FLOOR_Y;
  }
  return 0;
}

function gauss2(x: number, z: number, cx: number, cz: number, rx: number, rz: number, h: number): number {
  const dx = (x - cx) / rx;
  const dz = (z - cz) / rz;
  const d2 = dx * dx + dz * dz;
  return d2 > 6 ? 0 : h * Math.exp(-d2);
}

/**
 * Deterministic terrain elevation in SwampScene. Water level sits at y = 0.0.
 */
export function getSwampGroundHeight(x: number, z: number): number {
  let h = -0.45;
  h += gauss2(x, z, 0, 14, 14, 7.5, 0.78);       // Arrival bank
  h += gauss2(x, z, -8.5, 11.5, 4.5, 3.5, 0.48); // Boat shore spit
  h += gauss2(x, z, 0, -11.5, 12.5, 9.5, 0.85);  // Mansion plateau
  h += gauss2(x, z, -14, 2, 4.2, 3.8, 0.65);     // Islets
  h += gauss2(x, z, 14, -1, 4.5, 4.0, 0.68);
  h += gauss2(x, z, -12, -13, 4.5, 4.2, 0.7);
  h += gauss2(x, z, 15, 10, 4.8, 4.2, 0.62);
  h += gauss2(x, z, 13, -15, 4.0, 4.0, 0.58);
  h += gauss2(x, z, -19, -4, 4.2, 4.5, 0.65);

  const onPath = Math.abs(x) < 2.2 && z > -6 && z < 15;
  if (!onPath) {
    h += Math.sin(x * 0.45) * Math.cos(z * 0.42) * 0.07;
  }
  return h;
}

export function getSwampWalkHeight(x: number, z: number): number {
  if (Math.abs(x) <= 1.75 && z >= -4.8 && z <= 10.5) {
    if (z <= -1.2) return 0.38;
    return 0.22;
  }
  const g = getSwampGroundHeight(x, z);
  return Math.max(0.02, g);
}

export function getSwampSurface(x: number, z: number): 'wood' | 'mud' {
  const onWalkway = Math.abs(x) <= 1.75 && z >= -4.8 && z <= 10.5;
  const onCaretakerDock = x >= -3.6 && x <= -1.2 && z >= 5.5 && z <= 9.2;
  const onPorch = Math.abs(x) <= 4.2 && z >= -4.8 && z <= -1.2;
  return onWalkway || onCaretakerDock || onPorch ? 'wood' : 'mud';
}

const SWAMP_WALKABLE: AABB2D[] = [
  { minX: -12, maxX: 12, minZ: 8.6, maxZ: 20 },
  { minX: -1.55, maxX: 1.55, minZ: -5.2, maxZ: 10.2 },
  { minX: -3.6, maxX: -1.2, minZ: 5.5, maxZ: 9.2 },
  { minX: -4.2, maxX: 4.2, minZ: -4.8, maxZ: -1.2 },
];

const SWAMP_SOLIDS: AABB2D[] = [
  { minX: -2.85, maxX: -2.05, minZ: 6.8, maxZ: 7.6 },
  { minX: -1.9, maxX: -1.45, minZ: -2.1, maxZ: -1.6 },
  { minX: 1.45, maxX: 1.9, minZ: -2.1, maxZ: -1.6 },
];

// Connected 5-room floor plan + Underground Cyber Dungeon Stairwell
const INTERIOR_WALKABLE: AABB2D[] = [
  { minX: -5.0,  maxX: 5.0,   minZ: -5.0,  maxZ: 4.9 },    // Room 1: Entrance Study
  { minX: -6.2,  maxX: -4.6,  minZ: -1.35, maxZ: 1.35 },   // Arch: Study <-> Certificates
  { minX: -16.0, maxX: -5.8,  minZ: -5.0,  maxZ: 4.9 },    // Room 2: Certificate Gallery
  { minX: -1.35, maxX: 1.35,  minZ: -12.9, maxZ: -4.6 },   // Stairwell: Study <-> Underground Cyber Dungeon
  { minX: -7.0,  maxX: 7.0,   minZ: -26.2, maxZ: -12.7 },  // Room 3: Underground Cyber Dungeon Lab
  { minX: 4.6,   maxX: 6.2,   minZ: -1.35, maxZ: 1.35 },   // Arch: Study <-> Library
  { minX: 5.8,   maxX: 16.9,  minZ: -5.0,  maxZ: 4.9 },    // Room 4: Blog Library
  { minX: 10.7,  maxX: 13.7,  minZ: -6.2,  maxZ: -4.6 },   // Arch: Library <-> Contact
  { minX: 7.8,   maxX: 16.9,  minZ: -13.9, maxZ: -5.8 },   // Room 5: Contact Conservatory
];

const INTERIOR_SOLIDS: AABB2D[] = [
  // Room 1: Study Desk & Chair, flush West bookshelf, armchair
  { minX: 1.2,   maxX: 3.9,   minZ: -3.65, maxZ: -2.05 },
  { minX: -5.3,  maxX: -4.9,  minZ: -4.6,  maxZ: -2.3 },
  { minX: -3.9,  maxX: -2.5,  minZ: 1.7,   maxZ: 3.1 },
  // Room 2: Certificate center display pedestal & corner bookcases
  { minX: -12.75, maxX: -10.85, minZ: -0.95, maxZ: 0.95 },
  { minX: -16.0,  maxX: -15.0,  minZ: -4.9,  maxZ: -3.1 },
  // Room 3 (Underground Cyber Dungeon): Central holo reactor, 3 project bays, twin server cages, Dr. Cyber
  { minX: -1.15, maxX: 1.15,  minZ: -22.2, maxZ: -20.2 },
  { minX: -5.2,  maxX: -3.7,  minZ: -19.0, maxZ: -17.4 },
  { minX: 3.7,   maxX: 5.2,   minZ: -19.0, maxZ: -17.4 },
  { minX: 3.0,   maxX: 4.7,   minZ: -23.6, maxZ: -22.0 },
  { minX: -7.1,  maxX: -5.9,  minZ: -23.2, maxZ: -18.5 },
  { minX: 5.9,   maxX: 7.1,   minZ: -23.2, maxZ: -18.5 },
  { minX: -2.95, maxX: -1.9,  minZ: -22.5, maxZ: -21.3 },
  // Room 4: Library reading table & east fireplace hearth
  { minX: 9.75,  maxX: 12.25, minZ: -1.15, maxZ: 1.15 },
  { minX: 15.8,  maxX: 17.0,  minZ: -1.7,  maxZ: 1.7 },
  // Room 5: Owl perch & messenger writing desk
  { minX: 14.0,  maxX: 15.2,  minZ: -11.4, maxZ: -10.2 },
  { minX: 9.1,   maxX: 11.4,  minZ: -11.2, maxZ: -9.3 },
];

function isInsideAny(x: number, z: number, boxes: AABB2D[]): boolean {
  return boxes.some((b) => x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ);
}

function hitsAnySolid(x: number, z: number, radius: number, solids: AABB2D[]): boolean {
  return solids.some(
    (b) => x >= b.minX - radius && x <= b.maxX + radius && z >= b.minZ - radius && z <= b.maxZ + radius
  );
}

export function resolveMovementCollision(
  prev: THREE.Vector3,
  nextX: number,
  nextZ: number,
  mode: 'swamp' | 'interior',
  radius = 0.35
): { x: number; z: number } {
  const walkable = mode === 'swamp' ? SWAMP_WALKABLE : INTERIOR_WALKABLE;
  const solids = mode === 'swamp' ? SWAMP_SOLIDS : INTERIOR_SOLIDS;
  const valid = (x: number, z: number) =>
    isInsideAny(x, z, walkable) && !hitsAnySolid(x, z, radius, solids);

  if (valid(nextX, nextZ)) return { x: nextX, z: nextZ };
  if (valid(nextX, prev.z)) return { x: nextX, z: prev.z };
  if (valid(prev.x, nextZ)) return { x: prev.x, z: nextZ };
  return { x: prev.x, z: prev.z };
}

const INTERIOR_CAMERA_VOLUMES: AABB2D[] = [
  { minX: -5.05,  maxX: 5.05,   minZ: -5.05,  maxZ: 4.95 },    // Study
  { minX: -16.05, maxX: -5.65,  minZ: -5.05,  maxZ: 4.95 },    // Certificate Gallery
  { minX: -1.35,  maxX: 1.35,   minZ: -12.9,  maxZ: -4.8 },    // Stairwell to Cyber Dungeon
  { minX: -7.05,  maxX: 7.05,   minZ: -26.25, maxZ: -12.65 },  // Underground Cyber Dungeon
  { minX: 5.65,   maxX: 16.95,  minZ: -5.05,  maxZ: 4.95 },    // Blog Library
  { minX: 7.75,   maxX: 16.95,  minZ: -13.95, maxZ: -5.65 },   // Contact Conservatory
  // Open doorways
  { minX: -6.2,   maxX: -4.8,   minZ: -1.15,  maxZ: 1.15 },
  { minX: 4.8,    maxX: 6.2,    minZ: -1.15,  maxZ: 1.15 },
  { minX: 10.95,  maxX: 13.45,  minZ: -6.2,   maxZ: -4.8 },
];

/**
 * Pulls camera inward along the view ray from player -> desired position
 * so walls never obscure the player while handling stairwell & underground elevations cleanly.
 */
export function clampInteriorCamera(desired: THREE.Vector3, playerPos: THREE.Vector3, out?: THREE.Vector3): THREE.Vector3 {
  const pivotX = playerPos.x;
  const pivotZ = playerPos.z;
  const chosen = out ? out.copy(desired) : desired.clone();

  if (!isInsideAny(desired.x, desired.z, INTERIOR_CAMERA_VOLUMES)) {
    const steps = 14;
    chosen.set(pivotX, desired.y, pivotZ);
    for (let i = steps; i >= 3; i--) {
      const t = i / steps;
      const sx = THREE.MathUtils.lerp(pivotX, desired.x, t);
      const sz = THREE.MathUtils.lerp(pivotZ, desired.z, t);
      if (isInsideAny(sx, sz, INTERIOR_CAMERA_VOLUMES)) {
        chosen.x = sx;
        chosen.z = sz;
        break;
      }
    }
  }

  const floorY = getInteriorWalkHeight(chosen.x, chosen.z);
  const inStairs = Math.abs(chosen.x) < 1.8 && chosen.z < -5.5 && chosen.z > -12.6;
  const maxRelY = inStairs ? 3.05 : 3.55;
  chosen.y = THREE.MathUtils.clamp(chosen.y, floorY + 1.45, floorY + maxRelY);
  return chosen;
}

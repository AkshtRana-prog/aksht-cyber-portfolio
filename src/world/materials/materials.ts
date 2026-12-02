// Procedural material factories — zero external photos, calibrated for Three.js r155+ lighting.
// Combines CanvasTexture maps + balanced roughness/metalness so silhouettes and warm/cool contrasts read clearly.

import * as THREE from 'three';
import {
  getWoodTextures,
  getStoneTextures,
  getMudGroundTexture,
  getInteriorWallTexture,
} from './proceduralTextures';

export const PALETTE = {
  swampGreen:    new THREE.Color('#223D32'),
  wetMoss:       new THREE.Color('#63854F'),
  darkPine:      new THREE.Color('#1B3729'),
  mudBrown:      new THREE.Color('#5A4634'),
  weatheredWood: new THREE.Color('#7B6148'),
  fogGrey:       new THREE.Color('#9AAFA4'),
  interiorAmber: new THREE.Color('#F2BA6D'),
  glassGreen:    new THREE.Color('#9BC4BA'),
  stone:         new THREE.Color('#666B62'),
  mossLight:     new THREE.Color('#7FA368'),
  cyanAccent:    new THREE.Color('#42D6C8'),
};

export function createMossMaterial(opacity = 1): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: PALETTE.wetMoss,
    roughness: 0.92,
    metalness: 0.0,
    transparent: opacity < 1,
    opacity,
  });
}

export function createWoodMaterial(
  variant: 'aged' | 'dark' | 'deck' | 'floor' = 'aged',
  repeatX = 2,
  repeatY = 2
): THREE.MeshStandardMaterial {
  const { map, bumpMap } = getWoodTextures(variant, repeatX, repeatY);
  return new THREE.MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale: 0.035,
    roughness: variant === 'floor' ? 0.68 : 0.84,
    metalness: 0.04,
  });
}

export function createStoneMaterial(repeatX = 2, repeatY = 2): THREE.MeshStandardMaterial {
  const { map, bumpMap } = getStoneTextures(repeatX, repeatY);
  return new THREE.MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale: 0.045,
    roughness: 0.88,
    metalness: 0.05,
  });
}

export function createWaterMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color('#173832'),
    roughness: 0.12,
    metalness: 0.35,
    transparent: true,
    opacity: 0.86,
  });
}

export function createGlassMaterial(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#A7D2C8'),
    roughness: 0.08,
    metalness: 0.05,
    transmission: 0.55,
    transparent: true,
    opacity: 0.52,
    reflectivity: 0.75,
    thickness: 0.2,
  });
}

export function createInteriorWallMaterial(style: 'warm' | 'library' | 'lab' = 'warm'): THREE.MeshStandardMaterial {
  const map = getInteriorWallTexture(style);
  return new THREE.MeshStandardMaterial({
    map,
    roughness: style === 'lab' ? 0.58 : 0.82,
    metalness: style === 'lab' ? 0.25 : 0.04,
  });
}

export function createMetalMaterial(oxidised = false): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: oxidised ? new THREE.Color('#516859') : new THREE.Color('#7B848C'),
    roughness: oxidised ? 0.75 : 0.34,
    metalness: 0.8,
  });
}

export function createGlowMaterial(color: THREE.ColorRepresentation, intensity = 1): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    emissive: new THREE.Color(color),
    emissiveIntensity: intensity,
    roughness: 0.4,
    metalness: 0.0,
  });
}

export function createGroundMaterial(): THREE.MeshStandardMaterial {
  const map = getMudGroundTexture();
  return new THREE.MeshStandardMaterial({
    map,
    roughness: 0.94,
    metalness: 0.02,
  });
}

export function createLabSurfaceMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color('#27333A'),
    roughness: 0.32,
    metalness: 0.55,
  });
}

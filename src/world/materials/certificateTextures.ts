// Shared preloader & singleton cache for Aksht's verified certificate image textures in /public.
// Ensures 3D picture frames across rooms display actual certificate photos immediately without falling back.

import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { certificates } from '../../content/certificates';
import { getCertificateTexture } from './proceduralTextures';

const textureCache = new Map<string, THREE.Texture>();
const listeners = new Set<() => void>();
let startedPreload = false;
let pixelPortraitTex: THREE.Texture | null = null;

function notifyAll() {
  listeners.forEach((fn) => fn());
}

export function preloadCertificateTextures() {
  if (startedPreload || typeof window === 'undefined') return;
  startedPreload = true;

  const loader = new THREE.TextureLoader();

  // Preload Aksht's pixelated home portrait with crisp nearest-neighbor pixel filtering
  loader.load(
    '/aksht-pixel.png',
    (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      tex.generateMipmaps = false;
      tex.needsUpdate = true;
      pixelPortraitTex = tex;
      notifyAll();
    },
    undefined,
    () => {}
  );

  certificates.forEach((cert) => {
    if (!cert.image) return;
    loader.load(
      cert.image,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        tex.needsUpdate = true;
        textureCache.set(cert.id, tex);
        notifyAll();
      },
      undefined,
      () => {
        // Leave fallback active if an image fails to load
      }
    );
  });
}

export function getCertificateDisplayTexture(certId: string): THREE.Texture {
  const cached = textureCache.get(certId);
  if (cached) return cached;
  const cert = certificates.find((c) => c.id === certId);
  return getCertificateTexture(
    certId,
    cert?.name ?? 'Certificate',
    cert?.issuer ?? 'Verified Credential',
    cert?.category ?? 'Cybersecurity'
  );
}

/** React hook that forces re-render as soon as real certificate image textures decode */
export function useCertificateTextures(): Record<string, THREE.Texture> {
  const [, setTick] = useState(0);

  useEffect(() => {
    preloadCertificateTextures();
    const fn = () => setTick((n) => n + 1);
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }, []);

  const out: Record<string, THREE.Texture> = {};
  certificates.forEach((cert) => {
    out[cert.id] = getCertificateDisplayTexture(cert.id);
  });
  return out;
}

/** React hook returning Aksht's preloaded pixelated home portrait texture */
export function usePixelPortraitTexture(): THREE.Texture | null {
  const [, setTick] = useState(0);

  useEffect(() => {
    preloadCertificateTextures();
    const fn = () => setTick((n) => n + 1);
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }, []);

  return pixelPortraitTex;
}

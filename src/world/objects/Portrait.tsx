import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { InteractionSystem } from '../systems/InteractionSystem';
import { getSignTexture } from '../materials/proceduralTextures';
import { usePixelPortraitTexture } from '../materials/certificateTextures';
import { AudioManager } from '../../audio/proceduralAudio';

interface PortraitProps {
  position?: [number, number, number];
  onView: () => void;
}

export default function Portrait({ position = [0, 2.05, -5.32], onView }: PortraitProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const pixelPortraitTex = usePixelPortraitTexture();

  useEffect(() => {
    const wp = new THREE.Vector3(...position);
    if (groupRef.current) groupRef.current.getWorldPosition(wp);
    InteractionSystem.register({
      id: 'portrait',
      label: 'Aksht Rana — Biography',
      prompt: 'Inspect Profile',
      kind: 'dialogue',
      position: wp,
      radius: 3.0,
      onActivate: () => { AudioManager.play('portrait-chime'); onView(); },
    });
    return () => InteractionSystem.unregister('portrait');
  }, [onView, position]);

  const frameMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#5A3E24', roughness: 0.55, metalness: 0.25 }), []);
  const goldMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#C99B48', roughness: 0.35, metalness: 0.8 }), []);
  const backingMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#16272B', roughness: 0.9 }), []);
  const plaqueTex = useMemo(() => getSignTexture('Aksht Rana', 'Cybersecurity & Blue Team', false), []);

  return (
    <group
      ref={groupRef}
      position={position}
      scale={hovered ? 1.04 : 1}
      onClick={(e) => { e.stopPropagation(); AudioManager.play('portrait-chime'); onView(); }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = ''; }}
    >
      {/* Generous invisible hit-box for clicking the Home Portrait */}
      <mesh position={[0, 0, 0.1]}>
        <boxGeometry args={[1.6, 1.5, 0.3]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Ornate Layered Wooden & Brass Frame sized cleanly to /aksht-pixel.png (736x688) */}
      <mesh material={frameMat} castShadow>
        <boxGeometry args={[1.44, 1.34, 0.08]} />
      </mesh>
      <mesh position={[0, 0, 0.032]} material={goldMat}>
        <boxGeometry args={[1.30, 1.21, 0.025]} />
      </mesh>
      <mesh position={[0, 0, 0.045]} material={backingMat}>
        <boxGeometry args={[1.22, 1.13, 0.015]} />
      </mesh>

      {/* Crisp Nearest-Filter Pixelated Photo of Aksht inside Home */}
      {pixelPortraitTex && (
        <mesh position={[0, 0, 0.056]}>
          <planeGeometry args={[1.20, 1.12]} />
          <meshStandardMaterial
            key={pixelPortraitTex.uuid}
            map={pixelPortraitTex}
            color="#FFFFFF"
            emissive="#FFFFFF"
            emissiveMap={pixelPortraitTex}
            emissiveIntensity={hovered ? 0.38 : 0.22}
            roughness={0.6}
          />
        </mesh>
      )}

      {/* Brass Nameplate Below Frame */}
      <mesh position={[0, -0.78, 0.05]}>
        <boxGeometry args={[1.05, 0.22, 0.03]} />
        <meshStandardMaterial map={plaqueTex} roughness={0.45} metalness={0.2} />
      </mesh>

      {/* Brass Picture Light Bar Above Frame */}
      <mesh position={[0, 0.77, 0.12]} rotation={[0, 0, Math.PI / 2]} material={goldMat}>
        <cylinderGeometry args={[0.025, 0.025, 0.68, 6]} />
      </mesh>
      <mesh position={[0, 0.75, 0.14]}>
        <boxGeometry args={[0.60, 0.03, 0.04]} />
        <meshStandardMaterial color="#FFE29E" emissive="#FFBA52" emissiveIntensity={1.65} />
      </mesh>
    </group>
  );
}

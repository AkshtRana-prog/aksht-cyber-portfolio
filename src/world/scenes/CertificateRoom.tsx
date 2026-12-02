import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { InteractionSystem } from '../systems/InteractionSystem';
import { AudioManager } from '../../audio/proceduralAudio';
import { StockedBookshelf, DeskLamp, WallSconce } from '../objects/RoomShell';
import {
  createWoodMaterial,
  createInteriorWallMaterial,
  createGlassMaterial,
} from '../materials/materials';
import { getRugTexture } from '../materials/proceduralTextures';
import { useCertificateTextures } from '../materials/certificateTextures';
import { certificates } from '../../content/certificates';

interface CertificateRoomProps {
  onSelectCertificate: (id: string) => void;
}

// All 6 certificates positioned 2cm clear of walls on North, West & South gallery walls (zero wall Z-fighting!)
const CERT_SLOTS: { pos: [number, number, number]; rotY: number; floorTrigger: [number, number, number] }[] = [
  { pos: [-14.0, 2.02, -5.30], rotY: 0,           floorTrigger: [-14.0, 1.2, -4.1] },
  { pos: [-11.3, 2.02, -5.30], rotY: 0,           floorTrigger: [-11.3, 1.2, -4.1] },
  { pos: [-16.30, 2.02, -1.8], rotY: Math.PI / 2, floorTrigger: [-15.1, 1.2, -1.8] },
  { pos: [-16.30, 2.02,  1.8], rotY: Math.PI / 2, floorTrigger: [-15.1, 1.2,  1.8] },
  { pos: [-14.0, 2.02,  5.30], rotY: Math.PI,     floorTrigger: [-14.0, 1.2,  4.1] },
  { pos: [-11.3, 2.02,  5.30], rotY: Math.PI,     floorTrigger: [-11.3, 1.2,  4.1] },
];

export default function CertificateRoom({ onSelectCertificate }: CertificateRoomProps) {
  const floorMat = useMemo(() => createWoodMaterial('floor', 3, 3), []);
  const woodMat = useMemo(() => createWoodMaterial('aged', 2, 2), []);
  const darkWoodMat = useMemo(() => createWoodMaterial('dark', 1, 2), []);
  const wallMat = useMemo(() => createInteriorWallMaterial('warm'), []);
  const glassMat = useMemo(() => createGlassMaterial(), []);
  const rugTex = useMemo(() => getRugTexture('gallery'), []);
  const goldMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#C99B48', roughness: 0.35, metalness: 0.8 }), []);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const certTextures = useCertificateTextures();

  useEffect(() => {
    certificates.forEach((cert, i) => {
      const slot = CERT_SLOTS[i % CERT_SLOTS.length];
      InteractionSystem.register({
        id: `cert-${cert.id}`,
        label: cert.name,
        prompt: 'Inspect Certificate',
        kind: 'certificate',
        targetId: cert.id,
        position: new THREE.Vector3(...slot.floorTrigger),
        radius: 2.3,
        onActivate: () => { AudioManager.play('cert-chime'); onSelectCertificate(cert.id); },
      });
    });
    return () => {
      certificates.forEach((cert) => InteractionSystem.unregister(`cert-${cert.id}`));
    };
  }, [onSelectCertificate]);

  return (
    <group>
      {/* ── Floor, Gallery Runner Rug & Ceiling (strictly non-overlapping with Study walls) ── */}
      <mesh position={[-11.04, -0.05, 0]} receiveShadow material={floorMat}>
        <boxGeometry args={[10.76, 0.1, 10.76]} />
      </mesh>
      {/* Doorway threshold sill bridge */}
      <mesh position={[-5.52, -0.05, 0]} receiveShadow material={floorMat}>
        <boxGeometry args={[0.3, 0.1, 3.0]} />
      </mesh>
      <mesh position={[-11.0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[7.2, 5.4]} />
        <meshStandardMaterial map={rugTex} roughness={0.92} />
      </mesh>
      <mesh position={[-11.04, 4.25, 0]} material={darkWoodMat}>
        <boxGeometry args={[10.84, 0.14, 10.76]} />
      </mesh>

      {/* Perimeter Walls trimmed clear of EntranceRoom West wall (-5.62) and corners */}
      <mesh position={[-11.13, 2.1, -5.5]} receiveShadow material={wallMat}>
        <boxGeometry args={[10.98, 4.2, 0.24]} />
      </mesh>
      <mesh position={[-11.13, 2.1, 5.5]} receiveShadow material={wallMat}>
        <boxGeometry args={[10.98, 4.2, 0.24]} />
      </mesh>
      <mesh position={[-16.5, 2.1, 0]} receiveShadow material={wallMat}>
        <boxGeometry args={[0.24, 4.2, 10.72]} />
      </mesh>

      {/* Warm Gallery Ceiling Light */}
      <pointLight position={[-11.5, 3.6, 0]} color="#FFD496" intensity={36} distance={18} decay={2} castShadow />

      {/* ── Central Achievement Display Pedestal ───────────────── */}
      <group
        position={[-11.8, 0, 0]}
        onClick={(e) => { AudioManager.play('cert-chime'); onSelectCertificate(certificates[0]?.id ?? 'ceh'); e.stopPropagation(); }}
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = ''; }}
      >
        <mesh position={[0, 0.45, 0]} material={darkWoodMat} castShadow receiveShadow>
          <boxGeometry args={[1.35, 0.90, 1.35]} />
        </mesh>
        <mesh position={[0, 0.93, 0]} material={woodMat} castShadow>
          <boxGeometry args={[1.50, 0.07, 1.50]} />
        </mesh>
        <mesh position={[0, 1.32, 0]} material={glassMat}>
          <boxGeometry args={[0.92, 0.68, 0.92]} />
        </mesh>
        <mesh position={[0, 1.28, 0]} rotation={[0, Math.PI / 4, 0]} material={goldMat}>
          <octahedronGeometry args={[0.20, 0]} />
        </mesh>
        <DeskLamp position={[0.52, 0.97, 0.52]} color="#FFCC66" />
      </group>

      {/* Gallery Wooden Benches */}
      {[-2.4, 2.4].map((bz, i) => (
        <group key={`bench-${i}`} position={[-11.6, 0, bz]}>
          <mesh position={[0, 0.44, 0]} material={woodMat} castShadow receiveShadow>
            <boxGeometry args={[2.2, 0.08, 0.56]} />
          </mesh>
          <mesh position={[-0.9, 0.22, 0]} material={darkWoodMat}>
            <boxGeometry args={[0.12, 0.44, 0.48]} />
          </mesh>
          <mesh position={[0.9, 0.22, 0]} material={darkWoodMat}>
            <boxGeometry args={[0.12, 0.44, 0.48]} />
          </mesh>
        </group>
      ))}

      {/* Archive Shelving */}
      <StockedBookshelf position={[-15.8, 0, -4.1]} rotationY={Math.PI / 2} width={1.5} woodMat={woodMat} seed={11} />
      <StockedBookshelf position={[-15.8, 0, 4.1]} rotationY={Math.PI / 2} width={1.5} woodMat={woodMat} seed={12} />

      {/* ── 6 Framed Interactive Certificates Showcasing Real Certificate Pictures ── */}
      {certificates.map((cert, i) => {
        const slot = CERT_SLOTS[i % CERT_SLOTS.length];
        const isHovered = hoveredId === cert.id;
        const tex = certTextures[cert.id];

        return (
          <group
            key={cert.id}
            position={slot.pos}
            rotation={[0, slot.rotY, 0]}
            scale={isHovered ? 1.06 : 1}
          >
            <mesh
              position={[0, 0, 0.12]}
              onClick={(e) => { e.stopPropagation(); AudioManager.play('cert-chime'); onSelectCertificate(cert.id); }}
              onPointerOver={(e) => { e.stopPropagation(); setHoveredId(cert.id); document.body.style.cursor = 'pointer'; }}
              onPointerOut={() => { setHoveredId(null); document.body.style.cursor = ''; }}
            >
              <boxGeometry args={[2.0, 1.55, 0.35]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>

            {/* Carved outer frame */}
            <mesh material={darkWoodMat} castShadow>
              <boxGeometry args={[1.88, 1.38, 0.08]} />
            </mesh>
            {/* Gold inner trim */}
            <mesh position={[0, 0, 0.032]} material={goldMat}>
              <boxGeometry args={[1.72, 1.24, 0.03]} />
            </mesh>
            {/* Real Certificate Image */}
            <mesh position={[0, 0, 0.05]}>
              <planeGeometry args={[1.64, 1.15]} />
              <meshStandardMaterial
                key={tex.uuid}
                map={tex}
                color="#FFFFFF"
                emissive="#FFFFFF"
                emissiveMap={tex}
                emissiveIntensity={isHovered ? 0.45 : 0.24}
                roughness={0.55}
              />
            </mesh>
            {/* Top gallery spotlight bar */}
            <mesh position={[0, 0.78, 0.14]} rotation={[0, 0, Math.PI / 2]} material={goldMat}>
              <cylinderGeometry args={[0.03, 0.03, 0.78, 6]} />
            </mesh>
            <mesh position={[0, 0.75, 0.16]}>
              <boxGeometry args={[0.7, 0.03, 0.04]} />
              <meshStandardMaterial color="#FFE3A2" emissive="#FFBE55" emissiveIntensity={1.85} />
            </mesh>
          </group>
        );
      })}

      {/* Gallery Wall Sconces */}
      <WallSconce position={[-8.0, 2.4, -5.31]} />
      <WallSconce position={[-8.0, 2.4, 5.31]} rotationY={Math.PI} />
    </group>
  );
}

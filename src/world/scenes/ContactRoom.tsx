import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import Owl from '../characters/Owl';
import { WallSconce } from '../objects/RoomShell';
import {
  createWoodMaterial,
  createInteriorWallMaterial,
  createMetalMaterial,
  createGlassMaterial,
} from '../materials/materials';
import { getRugTexture, getSignTexture } from '../materials/proceduralTextures';
import { InteractionSystem } from '../systems/InteractionSystem';
import { AudioManager } from '../../audio/proceduralAudio';
import { contacts } from '../../content/contacts';

interface ContactRoomProps {
  onContact: () => void;
}

export default function ContactRoom({ onContact }: ContactRoomProps) {
  const floorMat = useMemo(() => createWoodMaterial('floor', 3, 3), []);
  const woodMat = useMemo(() => createWoodMaterial('aged', 2, 2), []);
  const darkWoodMat = useMemo(() => createWoodMaterial('dark', 1, 2), []);
  const wallMat = useMemo(() => createInteriorWallMaterial('library'), []);
  const metalMat = useMemo(() => createMetalMaterial(false), []);
  const glassMat = useMemo(() => createGlassMaterial(), []);
  const rugTex = useMemo(() => getRugTexture('study'), []);
  const paperMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#F3E7CC', roughness: 0.88 }), []);
  const waxMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#A82626', roughness: 0.45 }), []);

  const [hoveredPlaque, setHoveredPlaque] = useState<string | null>(null);

  const plaques = useMemo(
    () => [
      {
        id: 'email',
        pos: [8.55, 2.05, -13.9] as [number, number, number],
        rotY: 0,
        tex: getSignTexture('Email', contacts.email, false),
        action: () => { window.location.href = contacts.mailtoLink; },
      },
      {
        id: 'github',
        pos: [10.3, 2.05, -13.9] as [number, number, number],
        rotY: 0,
        tex: getSignTexture('GitHub', 'AkshtRana-prog', false),
        action: () => { window.open(contacts.github, '_blank', 'noopener,noreferrer'); },
      },
      {
        id: 'linkedin',
        pos: [12.05, 2.05, -13.9] as [number, number, number],
        rotY: 0,
        tex: getSignTexture('LinkedIn', 'aksht-rana', false),
        action: () => { window.open(contacts.linkedin, '_blank', 'noopener,noreferrer'); },
      },
      {
        id: 'phone',
        pos: [13.8, 2.05, -13.9] as [number, number, number],
        rotY: 0,
        tex: getSignTexture('Phone', contacts.phone, false),
        action: onContact,
      },
    ],
    [onContact]
  );

  useEffect(() => {
    InteractionSystem.register({
      id: 'contact-desk',
      label: 'Messenger Writing Desk',
      prompt: 'Open Contact Links',
      kind: 'contact',
      position: new THREE.Vector3(10.2, 1.0, -10.2),
      radius: 2.3,
      onActivate: () => { AudioManager.play('quill-write'); onContact(); },
    });
    return () => InteractionSystem.unregister('contact-desk');
  }, [onContact]);

  return (
    <group>
      {/* ── Conservatory Floor, Rug & Ceiling (strictly south-clear of ArchiveRoom z=-5.5) ── */}
      <mesh position={[12.5, -0.05, -10.02]} receiveShadow material={floorMat}>
        <boxGeometry args={[9.96, 0.1, 8.74]} />
      </mesh>
      <mesh position={[12.2, -0.05, -5.52]} receiveShadow material={floorMat}>
        <boxGeometry args={[3.0, 0.1, 0.3]} />
      </mesh>
      <mesh position={[12.2, 0.015, -9.8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5.2, 4.4]} />
        <meshStandardMaterial map={rugTex} roughness={0.92} />
      </mesh>
      <mesh position={[12.5, 4.25, -10.02]} material={darkWoodMat}>
        <boxGeometry args={[9.96, 0.14, 8.74]} />
      </mesh>

      {/* Perimeter Walls trimmed clear of Archive North wall at z = -5.5 */}
      <mesh position={[7.5, 2.1, -10.07]} receiveShadow material={wallMat}>
        <boxGeometry args={[0.24, 4.2, 8.88]} />
      </mesh>
      <mesh position={[12.5, 2.1, -14.5]} receiveShadow material={wallMat}>
        <boxGeometry args={[10.2, 4.2, 0.24]} />
      </mesh>

      {/* Large East Conservatory Mullioned Window overlooking Moonlit Swamp */}
      <mesh position={[17.5, 0.5, -10.07]} material={wallMat}>
        <boxGeometry args={[0.24, 1.0, 8.88]} />
      </mesh>
      <mesh position={[17.5, 3.85, -10.07]} material={wallMat}>
        <boxGeometry args={[0.24, 0.7, 8.88]} />
      </mesh>
      <mesh position={[17.5, 2.25, -6.5]} material={wallMat}>
        <boxGeometry args={[0.24, 2.6, 1.75]} />
      </mesh>
      <mesh position={[17.5, 2.25, -13.6]} material={wallMat}>
        <boxGeometry args={[0.24, 2.6, 1.8]} />
      </mesh>
      {/* Window Glass + Timber Mullions */}
      <mesh position={[17.48, 2.25, -10.0]} material={glassMat}>
        <boxGeometry args={[0.04, 2.5, 5.4]} />
      </mesh>
      {[-11.8, -10.0, -8.2].map((wz, i) => (
        <mesh key={`cw-${i}`} position={[17.44, 2.25, wz]} material={darkWoodMat}>
          <boxGeometry args={[0.1, 2.55, 0.1]} />
        </mesh>
      ))}

      {/* Conservatory Amber Lantern Light */}
      <pointLight position={[12.4, 3.3, -10.2]} color="#FFCF7C" intensity={26} distance={18} decay={2} castShadow />

      {/* ── Messenger Writing Desk (Letter, Wax-Sealed Envelope, Quill) ── */}
      <group
        position={[10.2, 0, -10.2]}
        rotation={[0, 0.25, 0]}
        onClick={(e) => { e.stopPropagation(); AudioManager.play('quill-write'); onContact(); }}
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = ''; }}
      >
        <mesh position={[0, 0.80, 0]} material={woodMat} castShadow receiveShadow>
          <boxGeometry args={[1.9, 0.08, 1.05]} />
        </mesh>
        {[[-0.82, -0.42], [0.82, -0.42], [-0.82, 0.42], [0.82, 0.42]].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.40, lz]} material={darkWoodMat} castShadow>
            <boxGeometry args={[0.08, 0.80, 0.08]} />
          </mesh>
        ))}

        {/* Writing Letter + Wax-Sealed Envelope */}
        <mesh position={[-0.25, 0.85, 0.1]} rotation={[0, -0.1, 0]} material={paperMat}>
          <boxGeometry args={[0.42, 0.012, 0.55]} />
        </mesh>
        <mesh position={[0.32, 0.855, 0.16]} rotation={[0, 0.22, 0]} material={paperMat}>
          <boxGeometry args={[0.36, 0.02, 0.24]} />
        </mesh>
        <mesh position={[0.32, 0.87, 0.16]} material={waxMat}>
          <cylinderGeometry args={[0.04, 0.04, 0.012, 10]} />
        </mesh>
        {/* Inkwell & Feather Quill */}
        <mesh position={[0.14, 0.89, -0.18]} material={metalMat}>
          <cylinderGeometry args={[0.045, 0.055, 0.09, 8]} />
        </mesh>
        <mesh position={[0.18, 1.05, -0.18]} rotation={[0.15, 0, -0.35]} material={paperMat}>
          <coneGeometry args={[0.035, 0.34, 4]} />
        </mesh>

        {/* Small Desk Lantern */}
        <group position={[-0.68, 0.85, -0.25]}>
          <mesh position={[0, 0.16, 0]} material={metalMat}>
            <cylinderGeometry args={[0.08, 0.1, 0.28, 6]} />
          </mesh>
          <mesh position={[0, 0.16, 0]}>
            <cylinderGeometry args={[0.065, 0.065, 0.2, 6]} />
            <meshStandardMaterial color="#FFE49E" emissive="#FFAE44" emissiveIntensity={2.0} />
          </mesh>
        </group>
      </group>

      {/* ── Perched Messenger Owl on Carved Oak Stand ──────────── */}
      <group position={[14.55, 0, -10.8]} rotation={[0, -0.68, 0]}>
        <mesh position={[0, 0.08, 0]} material={darkWoodMat} castShadow>
          <cylinderGeometry args={[0.28, 0.36, 0.16, 10]} />
        </mesh>
        <mesh position={[0, 0.72, 0]} material={darkWoodMat} castShadow>
          <cylinderGeometry args={[0.055, 0.075, 1.28, 8]} />
        </mesh>
        <mesh position={[0, 1.32, 0]} rotation={[0, 0, Math.PI / 2]} material={woodMat} castShadow>
          <cylinderGeometry args={[0.045, 0.045, 0.92, 8]} />
        </mesh>
        <group position={[0, 1.68, 0]}>
          <Owl onContact={onContact} worldPosition={[14.55, 1.55, -10.8]} />
        </group>
      </group>

      {/* ── Physical Clickable Contact Frames on North Wall ───────── */}
      {plaques.map((p) => {
        const active = hoveredPlaque === p.id;
        return (
          <group
            key={p.id}
            position={p.pos}
            rotation={[0, p.rotY, 0]}
            scale={active ? 1.05 : 1}
            onClick={(e) => { e.stopPropagation(); AudioManager.play('quill-write'); p.action(); }}
            onPointerOver={(e) => { e.stopPropagation(); setHoveredPlaque(p.id); document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { setHoveredPlaque(null); document.body.style.cursor = ''; }}
          >
            <mesh material={darkWoodMat} castShadow>
              <boxGeometry args={[1.72, 0.60, 0.08]} />
            </mesh>
            <mesh position={[0, 0, 0.046]}>
              <planeGeometry args={[1.60, 0.48]} />
              <meshStandardMaterial
                map={p.tex}
                emissive="#FFE8BC"
                emissiveMap={p.tex}
                emissiveIntensity={active ? 0.65 : 0.25}
              />
            </mesh>
          </group>
        );
      })}

      <WallSconce position={[7.66, 2.35, -10.0]} rotationY={Math.PI / 2} />
    </group>
  );
}

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createWoodMaterial, createMetalMaterial, createMossMaterial } from '../materials/materials';
import { InteractionSystem } from '../systems/InteractionSystem';
import { DialogueManager } from '../systems/DialogueManager';
import { AudioManager } from '../../audio/proceduralAudio';

export default function Boat() {
  const boatRef = useRef<THREE.Group>(null);
  const clock = useRef(0);

  const hullMat = useMemo(() => createWoodMaterial('dark', 2, 1), []);
  const deckMat = useMemo(() => createWoodMaterial('deck', 2, 1), []);
  const railMat = useMemo(() => createWoodMaterial('aged', 2, 1), []);
  const ropeMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#7D6A4A', roughness: 0.94 }), []);
  const metalMat = useMemo(() => createMetalMaterial(true), []);
  const mossMat = useMemo(() => createMossMaterial(0.85), []);

  const boatPos = useMemo(() => new THREE.Vector3(-5.1, 0.04, 8.6), []);

  useEffect(() => {
    InteractionSystem.register({
      id: 'swamp-boat',
      label: 'Weathered Skiff',
      prompt: 'Inspect',
      kind: 'dialogue',
      position: new THREE.Vector3(-3.6, 0.3, 8.6),
      radius: 2.4,
      onActivate: () => {
        AudioManager.play('boat-creak');
        DialogueManager.open({
          speaker: 'Weathered Boat',
          text: 'A battered wooden skiff moored with damp hemp rope. Its oars still drip from crossing the black reeds.',
        });
      },
    });
    return () => InteractionSystem.unregister('swamp-boat');
  }, []);

  useFrame((_, delta) => {
    if (!boatRef.current) return;
    clock.current += delta;
    boatRef.current.position.y = 0.04 + Math.sin(clock.current * 0.85) * 0.045;
    boatRef.current.rotation.z = Math.sin(clock.current * 0.65) * 0.032;
    boatRef.current.rotation.x = Math.cos(clock.current * 0.55) * 0.02;
  });

  return (
    <group
      ref={boatRef}
      position={[boatPos.x, boatPos.y, boatPos.z]}
      rotation={[0, 0.52, 0]}
      onClick={(e) => {
        e.stopPropagation();
        AudioManager.play('boat-creak');
        DialogueManager.open({
          speaker: 'Weathered Boat',
          text: 'A battered wooden skiff moored with damp hemp rope. Its oars still drip from crossing the black reeds.',
        });
      }}
      onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = ''; }}
    >
      {/* Flat keel & bottom hull planks */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow material={hullMat}>
        <boxGeometry args={[2.5, 0.14, 1.15]} />
      </mesh>
      {/* Tapered bow bottom */}
      <mesh position={[1.52, 0.14, 0]} rotation={[0, Math.PI / 4, 0]} castShadow material={hullMat}>
        <boxGeometry args={[0.85, 0.14, 0.85]} />
      </mesh>

      {/* Sloped Port & Starboard Side Planks */}
      <mesh position={[0, 0.28, 0.62]} rotation={[0.25, 0, 0]} castShadow receiveShadow material={hullMat}>
        <boxGeometry args={[2.6, 0.42, 0.09]} />
      </mesh>
      <mesh position={[0, 0.28, -0.62]} rotation={[-0.25, 0, 0]} castShadow receiveShadow material={hullMat}>
        <boxGeometry args={[2.6, 0.42, 0.09]} />
      </mesh>

      {/* Bow angled side walls meeting at prow */}
      <mesh position={[1.52, 0.34, 0.32]} rotation={[0.22, -0.58, 0]} castShadow material={hullMat}>
        <boxGeometry args={[1.1, 0.44, 0.09]} />
      </mesh>
      <mesh position={[1.52, 0.34, -0.32]} rotation={[-0.22, 0.58, 0]} castShadow material={hullMat}>
        <boxGeometry args={[1.1, 0.44, 0.09]} />
      </mesh>
      {/* Prow stem post */}
      <mesh position={[1.98, 0.40, 0]} rotation={[0, 0, -0.2]} castShadow material={railMat}>
        <boxGeometry args={[0.12, 0.54, 0.12]} />
      </mesh>

      {/* Flat transom stern board */}
      <mesh position={[-1.26, 0.29, 0]} castShadow material={hullMat}>
        <boxGeometry args={[0.1, 0.44, 1.24]} />
      </mesh>

      {/* Gunwale rails */}
      <mesh position={[0, 0.49, 0.66]} material={railMat} castShadow>
        <boxGeometry args={[2.65, 0.06, 0.1]} />
      </mesh>
      <mesh position={[0, 0.49, -0.66]} material={railMat} castShadow>
        <boxGeometry args={[2.65, 0.06, 0.1]} />
      </mesh>

      {/* Inner floorboards */}
      {[-0.36, -0.12, 0.12, 0.36].map((z, i) => (
        <mesh key={`fb-${i}`} position={[-0.05, 0.16, z]} material={deckMat} receiveShadow>
          <boxGeometry args={[2.2, 0.03, 0.18]} />
        </mesh>
      ))}

      {/* Structural hull ribs */}
      {[-0.8, -0.25, 0.3, 0.85].map((x, i) => (
        <mesh key={`rib-${i}`} position={[x, 0.21, 0]} material={railMat}>
          <boxGeometry args={[0.07, 0.08, 1.12]} />
        </mesh>
      ))}

      {/* Interior seating benches (thwarts) */}
      <mesh position={[-0.65, 0.34, 0]} castShadow receiveShadow material={deckMat}>
        <boxGeometry args={[0.38, 0.055, 1.14]} />
      </mesh>
      <mesh position={[0.45, 0.34, 0]} castShadow receiveShadow material={deckMat}>
        <boxGeometry args={[0.38, 0.055, 1.14]} />
      </mesh>

      {/* Two Wooden Oars resting across benches & gunwale */}
      {[-1, 1].map((side) => (
        <group key={`oar-${side}`} position={[0.1, 0.42, side * 0.36]} rotation={[0.04, side * 0.14, 0.02]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={railMat} castShadow>
            <cylinderGeometry args={[0.025, 0.025, 1.75, 6]} />
          </mesh>
          <mesh position={[-0.85, 0, 0]} material={deckMat} castShadow>
            <boxGeometry args={[0.45, 0.022, 0.13]} />
          </mesh>
        </group>
      ))}

      {/* Brass oarlocks */}
      <mesh position={[0.18, 0.54, 0.66]} material={metalMat}>
        <torusGeometry args={[0.04, 0.012, 5, 8]} />
      </mesh>
      <mesh position={[0.18, 0.54, -0.66]} material={metalMat}>
        <torusGeometry args={[0.04, 0.012, 5, 8]} />
      </mesh>

      {/* Coiled rope & moss touch on stern */}
      <mesh position={[-0.98, 0.2, 0.22]} rotation={[Math.PI / 2, 0, 0]} material={ropeMat}>
        <torusGeometry args={[0.16, 0.035, 6, 12]} />
      </mesh>
      <mesh position={[-1.22, 0.48, -0.35]} material={mossMat}>
        <sphereGeometry args={[0.12, 5, 4]} />
      </mesh>

      {/* Small warm prow lantern on bow */}
      <group position={[1.76, 0.52, 0]}>
        <mesh material={metalMat}>
          <cylinderGeometry args={[0.055, 0.07, 0.14, 6]} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.04, 0.04, 0.09, 6]} />
          <meshStandardMaterial color="#FFDD88" emissive="#FF9E30" emissiveIntensity={1.6} />
        </mesh>
      </group>
    </group>
  );
}

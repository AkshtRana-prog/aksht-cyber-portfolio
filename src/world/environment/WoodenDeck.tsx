import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createWoodMaterial, createMossMaterial, createGlowMaterial } from '../materials/materials';

function PathLantern({ position, phase = 0 }: { position: [number, number, number]; phase?: number }) {
  const glassRef = useRef<THREE.MeshStandardMaterial>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const clock = useRef(phase);
  const postMat = useMemo(() => createWoodMaterial('dark', 1, 2), []);

  useFrame((_, delta) => {
    clock.current += delta;
    const flicker = 1 + Math.sin(clock.current * 6.5) * 0.08 + Math.sin(clock.current * 14.3) * 0.04;
    if (glassRef.current) glassRef.current.emissiveIntensity = 2.2 * flicker;
    if (lightRef.current) lightRef.current.intensity = 6.5 * flicker;
  });

  return (
    <group position={position}>
      {/* Tall corner post */}
      <mesh position={[0, 0.72, 0]} castShadow material={postMat}>
        <cylinderGeometry args={[0.075, 0.095, 1.85, 7]} />
      </mesh>
      {/* Cross-arm bracket */}
      <mesh position={[0, 1.56, 0]} material={postMat} castShadow>
        <boxGeometry args={[0.36, 0.06, 0.07]} />
      </mesh>
      {/* Lantern cap */}
      <mesh position={[position[0] < 0 ? 0.14 : -0.14, 1.50, 0]} material={postMat}>
        <coneGeometry args={[0.12, 0.1, 4]} />
      </mesh>
      {/* Lantern core */}
      <mesh position={[position[0] < 0 ? 0.14 : -0.14, 1.38, 0]}>
        <boxGeometry args={[0.13, 0.16, 0.13]} />
        <meshStandardMaterial
          ref={glassRef}
          color="#FFE39E"
          emissive="#FFAD42"
          emissiveIntensity={2.2}
          roughness={0.25}
        />
      </mesh>
      <pointLight
        ref={lightRef}
        position={[position[0] < 0 ? 0.18 : -0.18, 1.38, 0]}
        color="#FFB85C"
        intensity={6.5}
        distance={8}
        decay={2}
        castShadow={false}
      />
    </group>
  );
}

export default function WoodenDeck() {
  const deckMat = useMemo(() => createWoodMaterial('deck', 1, 1), []);
  const postMat = useMemo(() => createWoodMaterial('dark', 1, 2), []);
  const mossMat = useMemo(() => createMossMaterial(0.92), []);
  const ropeMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#7D6A4A', roughness: 0.95 }), []);
  const accentMat = useMemo(() => createGlowMaterial('#FFAD42', 0.4), []);

  // Main walkway planks extending from shore bank (z = +10.0) straight to porch steps (z = -1.8)
  const mainPlanks = useMemo(() => {
    const arr: { z: number; yOff: number; rotY: number; rotZ: number; w: number; hasMoss: boolean }[] = [];
    const count = 24;
    for (let i = 0; i < count; i++) {
      const z = 9.8 - i * 0.49;
      const seed = Math.sin(i * 19.37) * 43758.5;
      const r1 = seed - Math.floor(seed);
      const r2 = (Math.sin(i * 7.13) * 1234.5) % 1;
      arr.push({
        z,
        yOff: (r1 - 0.5) * 0.025,
        rotY: (r2 - 0.5) * 0.035,
        rotZ: (r1 - 0.5) * 0.018,
        w: 2.95 + (r1 - 0.5) * 0.18,
        hasMoss: i % 3 === 0 || i % 5 === 0,
      });
    }
    return arr;
  }, []);

  // Side landing planks connecting to Caretaker's spot (x: -1.6 to -3.6, z: 5.8 to 8.8)
  const sidePlanks = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => ({
      z: 6.0 + i * 0.52,
      yOff: ((i % 2) - 0.5) * 0.015,
    }));
  }, []);

  const postZs = [9.5, 6.2, 2.9, -0.4];

  return (
    <group>
      {/* ── Main wooden walkway planks ────────────────────────── */}
      {mainPlanks.map((p, i) => (
        <group key={`plank-${i}`} position={[0, 0.20 + p.yOff, p.z]} rotation={[0, p.rotY, p.rotZ]}>
          <mesh castShadow receiveShadow material={deckMat}>
            <boxGeometry args={[p.w, 0.09, 0.42]} />
          </mesh>
          {p.hasMoss && (
            <mesh position={[i % 2 === 0 ? -1.32 : 1.32, 0.05, 0]} material={mossMat}>
              <boxGeometry args={[0.26, 0.025, 0.36]} />
            </mesh>
          )}
        </group>
      ))}

      {/* Underlying stringer beams */}
      {[-1.15, 0, 1.15].map((x, i) => (
        <mesh key={`stringer-${i}`} position={[x, 0.11, 4.1]} receiveShadow material={postMat}>
          <boxGeometry args={[0.16, 0.14, 12.2]} />
        </mesh>
      ))}

      {/* Support pilings plunging into swamp water */}
      {[9.6, 7.2, 4.8, 2.4, 0.0, -1.6].map((z, i) => (
        <group key={`piling-${i}`}>
          <mesh position={[-1.35, -0.18, z]} castShadow material={postMat}>
            <cylinderGeometry args={[0.10, 0.12, 0.95, 7]} />
          </mesh>
          <mesh position={[1.35, -0.18, z]} castShadow material={postMat}>
            <cylinderGeometry args={[0.10, 0.12, 0.95, 7]} />
          </mesh>
        </group>
      ))}

      {/* Caretaker side dock platform */}
      {sidePlanks.map((sp, i) => (
        <mesh key={`side-plank-${i}`} position={[-2.5, 0.19 + sp.yOff, sp.z]} castShadow receiveShadow material={deckMat}>
          <boxGeometry args={[2.1, 0.09, 0.44]} />
        </mesh>
      ))}
      <mesh position={[-2.5, 0.10, 7.3]} material={postMat} receiveShadow>
        <boxGeometry args={[1.9, 0.12, 3.1]} />
      </mesh>
      {/* Mooring post on edge of side dock */}
      <mesh position={[-3.45, 0.42, 8.6]} castShadow material={postMat}>
        <cylinderGeometry args={[0.11, 0.13, 1.25, 7]} />
      </mesh>
      <mesh position={[-3.45, 0.85, 8.6]} rotation={[Math.PI / 2, 0, 0]} material={ropeMat}>
        <torusGeometry args={[0.13, 0.03, 6, 12]} />
      </mesh>

      {/* Guardrail posts & sagging hemp rope rails */}
      {postZs.map((z, i) => (
        <group key={`rail-post-${i}`}>
          {/* Skip left rail at caretaker platform opening */}
          {z !== 6.2 && (
            <mesh position={[-1.48, 0.56, z]} castShadow material={postMat}>
              <cylinderGeometry args={[0.065, 0.08, 1.0, 6]} />
            </mesh>
          )}
          <mesh position={[1.48, 0.56, z]} castShadow material={postMat}>
            <cylinderGeometry args={[0.065, 0.08, 1.0, 6]} />
          </mesh>
        </group>
      ))}

      {/* Right side rope rail segments */}
      {[7.85, 4.55, 1.25].map((midZ, i) => (
        <mesh key={`rope-r-${i}`} position={[1.48, 0.92, midZ]} rotation={[Math.PI / 2, 0, 0]} material={ropeMat}>
          <cylinderGeometry args={[0.025, 0.025, 3.3, 6]} />
        </mesh>
      ))}
      {/* Left side rope rail segment (front section near mansion) */}
      <mesh position={[-1.48, 0.92, 1.25]} rotation={[Math.PI / 2, 0, 0]} material={ropeMat}>
        <cylinderGeometry args={[0.025, 0.025, 3.3, 6]} />
      </mesh>

      {/* Path lanterns (paired on left/right alternating & porch entrance) */}
      <PathLantern position={[-1.62, 0.15, 9.6]} phase={0.2} />
      <PathLantern position={[1.62, 0.15, 9.6]} phase={1.7} />
      <PathLantern position={[1.62, 0.15, 4.6]} phase={3.1} />
      <PathLantern position={[-1.62, 0.15, -0.3]} phase={4.4} />
      <PathLantern position={[1.62, 0.15, -0.3]} phase={5.2} />

      {/* Subtle warm marker stud near shore entry */}
      <mesh position={[0, 0.25, 9.95]} material={accentMat}>
        <boxGeometry args={[0.45, 0.02, 0.08]} />
      </mesh>
    </group>
  );
}

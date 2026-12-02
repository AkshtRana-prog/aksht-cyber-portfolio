import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createWoodMaterial,
  createStoneMaterial,
  createGlassMaterial,
  createMossMaterial,
  createMetalMaterial,
  PALETTE,
} from '../materials/materials';
import { InteractionSystem } from '../systems/InteractionSystem';

interface BuildingProps {
  onDoorClick?: () => void;
}

function MansionWindow({
  position,
  rotation = [0, 0, 0],
  w,
  h,
  woodMat,
  glassMat,
  glowMat,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  w: number;
  h: number;
  woodMat: THREE.Material;
  glassMat: THREE.Material;
  glowMat: THREE.Material;
}) {
  return (
    <group position={position} rotation={rotation}>
      {/* Warm luminous interior room backing sitting cleanly in front of exterior wall */}
      <mesh position={[0, 0, 0.01]} material={glowMat}>
        <planeGeometry args={[w * 0.95, h * 0.95]} />
      </mesh>
      {/* Glass pane */}
      <mesh position={[0, 0, 0.036]} material={glassMat}>
        <boxGeometry args={[w, h, 0.025]} />
      </mesh>
      {/* Window perimeter frame */}
      <mesh position={[0, h / 2 + 0.06, 0.07]} material={woodMat} castShadow>
        <boxGeometry args={[w + 0.24, 0.12, 0.14]} />
      </mesh>
      <mesh position={[0, -h / 2 - 0.06, 0.09]} material={woodMat} castShadow>
        <boxGeometry args={[w + 0.28, 0.14, 0.2]} />
      </mesh>
      <mesh position={[-w / 2 - 0.05, 0, 0.06]} material={woodMat} castShadow>
        <boxGeometry args={[0.1, h + 0.12, 0.12]} />
      </mesh>
      <mesh position={[w / 2 + 0.05, 0, 0.06]} material={woodMat} castShadow>
        <boxGeometry args={[0.1, h + 0.12, 0.12]} />
      </mesh>
      {/* Mullion bars (cross lattice) */}
      <mesh position={[0, 0, 0.065]} material={woodMat}>
        <boxGeometry args={[0.055, h, 0.05]} />
      </mesh>
      <mesh position={[0, 0.2, 0.065]} material={woodMat}>
        <boxGeometry args={[w, 0.055, 0.05]} />
      </mesh>
      <mesh position={[0, -h * 0.22, 0.065]} material={woodMat}>
        <boxGeometry args={[w, 0.055, 0.05]} />
      </mesh>
    </group>
  );
}

export default function Building({ onDoorClick }: BuildingProps) {
  const timberMat = useMemo(() => createWoodMaterial('dark', 2, 2), []);
  const sidingMat = useMemo(() => createWoodMaterial('aged', 4, 2), []);
  const roofWoodMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#282320', roughness: 0.9, metalness: 0.08 }),
    []
  );
  const stoneMat = useMemo(() => createStoneMaterial(4, 1), []);
  const glassMat = useMemo(() => createGlassMaterial(), []);
  const mossMat = useMemo(() => createMossMaterial(0.92), []);
  const metalMat = useMemo(() => createMetalMaterial(false), []);
  const brassMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#C99848', roughness: 0.35, metalness: 0.85 }),
    []
  );
  const windowGlowMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#FFD892',
        emissive: '#FFAA3B',
        emissiveIntensity: 2.35,
        roughness: 0.4,
      }),
    []
  );
  const labHintGlowMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#88E8F0',
        emissive: '#34B4C8',
        emissiveIntensity: 1.4,
        roughness: 0.35,
      }),
    []
  );

  const [doorOpen, setDoorOpen] = useState(false);
  const leftDoorRef = useRef<THREE.Group>(null);
  const rightDoorRef = useRef<THREE.Group>(null);
  const onDoorRef = useRef(onDoorClick);
  onDoorRef.current = onDoorClick;

  const triggerDoor = () => {
    setDoorOpen(true);
    setTimeout(() => {
      onDoorRef.current?.();
    }, 220);
  };

  useEffect(() => {
    InteractionSystem.register({
      id: 'mansion-front-door',
      label: 'House of Aksht',
      prompt: 'Enter Mansion',
      kind: 'scene',
      position: new THREE.Vector3(0, 0.4, -3.5),
      radius: 2.5,
      onActivate: triggerDoor,
    });
    return () => InteractionSystem.unregister('mansion-front-door');
  }, []);

  useFrame((_, delta) => {
    const target = doorOpen ? 1.15 : 0;
    if (leftDoorRef.current) {
      leftDoorRef.current.rotation.y = THREE.MathUtils.lerp(leftDoorRef.current.rotation.y, -target, Math.min(1, delta * 8));
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.rotation.y = THREE.MathUtils.lerp(rightDoorRef.current.rotation.y, target, Math.min(1, delta * 8));
    }
  });

  return (
    <group position={[0, 0, -9.5]}>
      {/* ── Stone Foundation Plinth & Front Entry Steps ─────────── */}
      <mesh position={[0, 0.38, 0]} receiveShadow castShadow material={stoneMat}>
        <boxGeometry args={[13.6, 0.85, 11.4]} />
      </mesh>
      {/* Front Porch Stone Deck + Stairs down to Walkway */}
      <mesh position={[0, 0.32, 6.7]} receiveShadow castShadow material={stoneMat}>
        <boxGeometry args={[7.4, 0.42, 2.6]} />
      </mesh>
      <mesh position={[0, 0.24, 8.2]} receiveShadow material={stoneMat}>
        <boxGeometry args={[3.4, 0.26, 0.6]} />
      </mesh>

      {/* ── Ground Floor Main Body (12.8 x 4.6 x 10.6) ───────────── */}
      <mesh position={[0, 3.05, 0]} castShadow receiveShadow material={sidingMat}>
        <boxGeometry args={[12.8, 4.6, 10.6]} />
      </mesh>

      {/* ── Second Floor Body (11.6 x 3.8 x 9.6) ─────────────────── */}
      <mesh position={[0, 7.25, -0.2]} castShadow receiveShadow material={sidingMat}>
        <boxGeometry args={[11.6, 3.8, 9.6]} />
      </mesh>

      {/* ── Central Attic Gable Tower (5.6 x 3.2 x 6.0) ──────────── */}
      <mesh position={[0, 10.4, 0.4]} castShadow receiveShadow material={sidingMat}>
        <boxGeometry args={[5.6, 3.2, 6.0]} />
      </mesh>

      {/* ── Steep Pitched Roofs & Gables ─────────────────────────── */}
      {/* Main Lower Roof */}
      <mesh position={[0, 10.7, -0.2]} rotation={[0, Math.PI / 4, 0]} castShadow material={roofWoodMat}>
        <coneGeometry args={[8.9, 3.6, 4]} />
      </mesh>
      {/* Tower Pyramid Spire Roof */}
      <mesh position={[0, 13.4, 0.4]} rotation={[0, Math.PI / 4, 0]} castShadow material={roofWoodMat}>
        <coneGeometry args={[4.4, 3.4, 4]} />
      </mesh>
      {/* Weathervane spire tip */}
      <mesh position={[0, 15.4, 0.4]} material={metalMat}>
        <cylinderGeometry args={[0.04, 0.06, 1.0, 6]} />
      </mesh>

      {/* Side Conservatory Wing on East (+X) showing subtle cyan/warm glow */}
      <group position={[6.8, 2.3, -1.0]}>
        <mesh castShadow receiveShadow material={stoneMat} position={[0, -1.9, 0]}>
          <boxGeometry args={[2.2, 0.85, 5.2]} />
        </mesh>
        <mesh castShadow receiveShadow material={sidingMat} position={[0, 0.1, 0]}>
          <boxGeometry args={[2.0, 3.4, 4.8]} />
        </mesh>
        <mesh position={[0, 2.35, 0]} rotation={[0, Math.PI / 4, 0]} material={roofWoodMat} castShadow>
          <coneGeometry args={[3.1, 1.5, 4]} />
        </mesh>
        <MansionWindow
          position={[0.1, 0.4, 2.41]}
          w={1.25}
          h={2.1}
          woodMat={timberMat}
          glassMat={glassMat}
          glowMat={windowGlowMat}
        />
        <MansionWindow
          position={[1.01, 0.4, 0]}
          rotation={[0, Math.PI / 2, 0]}
          w={2.2}
          h={2.1}
          woodMat={timberMat}
          glassMat={glassMat}
          glowMat={windowGlowMat}
        />
      </group>

      {/* Tall Stone Chimney */}
      <mesh position={[4.2, 10.5, -2.5]} castShadow material={stoneMat}>
        <boxGeometry args={[1.15, 7.8, 1.15]} />
      </mesh>
      <mesh position={[4.2, 14.5, -2.5]} material={stoneMat}>
        <boxGeometry args={[1.38, 0.35, 1.38]} />
      </mesh>

      {/* ── Structural Timber Half-Timbering Beams ───────────────── */}
      {[-6.35, -3.2, 3.2, 6.35].map((x, i) => (
        <mesh key={`vbeam-${i}`} position={[x, 3.05, 5.32]} castShadow material={timberMat}>
          <boxGeometry args={[0.24, 4.6, 0.14]} />
        </mesh>
      ))}
      {[-5.75, -2.2, 2.2, 5.75].map((x, i) => (
        <mesh key={`vbeam2-${i}`} position={[x, 7.25, 4.62]} castShadow material={timberMat}>
          <boxGeometry args={[0.22, 3.8, 0.14]} />
        </mesh>
      ))}
      <mesh position={[0, 5.32, 5.32]} material={timberMat}>
        <boxGeometry args={[13.0, 0.24, 0.18]} />
      </mesh>
      <mesh position={[0, 9.12, 4.62]} material={timberMat}>
        <boxGeometry args={[11.8, 0.22, 0.18]} />
      </mesh>

      {/* ── Large Glowing Mullioned Windows ─────────────────────── */}
      {/* Ground floor front flanking windows */}
      <MansionWindow
        position={[-4.5, 3.05, 5.33]}
        w={1.7}
        h={2.8}
        woodMat={timberMat}
        glassMat={glassMat}
        glowMat={windowGlowMat}
      />
      <MansionWindow
        position={[4.5, 3.05, 5.33]}
        w={1.7}
        h={2.8}
        woodMat={timberMat}
        glassMat={glassMat}
        glowMat={windowGlowMat}
      />
      {/* Upper floor front windows */}
      <MansionWindow
        position={[-3.6, 7.25, 4.63]}
        w={1.45}
        h={2.2}
        woodMat={timberMat}
        glassMat={glassMat}
        glowMat={windowGlowMat}
      />
      <MansionWindow
        position={[0, 7.25, 4.63]}
        w={1.55}
        h={2.2}
        woodMat={timberMat}
        glassMat={glassMat}
        glowMat={windowGlowMat}
      />
      <MansionWindow
        position={[3.6, 7.25, 4.63]}
        w={1.45}
        h={2.2}
        woodMat={timberMat}
        glassMat={glassMat}
        glowMat={windowGlowMat}
      />
      {/* Attic rose/tall window */}
      <MansionWindow
        position={[0, 10.55, 3.43]}
        w={1.3}
        h={1.7}
        woodMat={timberMat}
        glassMat={glassMat}
        glowMat={labHintGlowMat}
      />
      {/* Side wall windows (West side) */}
      <MansionWindow
        position={[-6.43, 3.05, 1.5]}
        rotation={[0, -Math.PI / 2, 0]}
        w={1.8}
        h={2.6}
        woodMat={timberMat}
        glassMat={glassMat}
        glowMat={windowGlowMat}
      />
      <MansionWindow
        position={[-6.43, 3.05, -2.5]}
        rotation={[0, -Math.PI / 2, 0]}
        w={1.8}
        h={2.6}
        woodMat={timberMat}
        glassMat={glassMat}
        glowMat={windowGlowMat}
      />

      {/* ── Grand Covered Porch & Steps ─────────────────────────── */}
      {/* Porch Roof */}
      <mesh position={[0, 4.65, 6.7]} rotation={[0.16, 0, 0]} castShadow material={roofWoodMat}>
        <boxGeometry args={[7.8, 0.24, 3.2]} />
      </mesh>
      {/* Porch Timber Support Posts */}
      {[-3.4, -1.68, 1.68, 3.4].map((px, i) => (
        <mesh key={`p-col-${i}`} position={[px, 2.55, 7.75]} castShadow material={timberMat}>
          <boxGeometry args={[0.2, 4.05, 0.2]} />
        </mesh>
      ))}
      {/* Porch Balustrades left & right of walkway stairs */}
      <mesh position={[-2.55, 1.25, 7.75]} castShadow material={timberMat}>
        <boxGeometry args={[1.65, 0.1, 0.12]} />
      </mesh>
      <mesh position={[2.55, 1.25, 7.75]} castShadow material={timberMat}>
        <boxGeometry args={[1.65, 0.1, 0.12]} />
      </mesh>

      {/* Twin Porch Brass Lanterns beside front double door */}
      {[-1.55, 1.55].map((lx, i) => (
        <group key={`porch-lantern-${i}`} position={[lx, 2.9, 5.55]}>
          <mesh material={metalMat}>
            <boxGeometry args={[0.22, 0.3, 0.22]} />
          </mesh>
          <mesh material={windowGlowMat}>
            <boxGeometry args={[0.15, 0.22, 0.15]} />
          </mesh>
        </group>
      ))}

      {/* ── Double Front Entrance Door (Animated + Clickable) ───── */}
      <group position={[0, 2.05, 5.36]}>
        {/* Carved timber portal surround */}
        <mesh position={[0, 1.65, 0.04]} material={timberMat} castShadow>
          <boxGeometry args={[2.5, 0.3, 0.24]} />
        </mesh>
        <mesh position={[-1.12, 0, 0.04]} material={timberMat} castShadow>
          <boxGeometry args={[0.24, 3.1, 0.24]} />
        </mesh>
        <mesh position={[1.12, 0, 0.04]} material={timberMat} castShadow>
          <boxGeometry args={[0.24, 3.1, 0.24]} />
        </mesh>
        {/* Warm interior portal light behind doors */}
        <mesh position={[0, 0, -0.05]} material={windowGlowMat}>
          <planeGeometry args={[1.95, 2.95]} />
        </mesh>

        {/* Left Door Leaf */}
        <group ref={leftDoorRef} position={[-0.96, 0, 0.05]}>
          <mesh
            position={[0.48, 0, 0]}
            material={timberMat}
            castShadow
            onClick={(e) => { e.stopPropagation(); triggerDoor(); }}
            onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { document.body.style.cursor = ''; }}
          >
            <boxGeometry args={[0.95, 2.95, 0.12]} />
          </mesh>
          {/* Brass handle */}
          <mesh position={[0.84, -0.1, 0.08]} material={brassMat}>
            <torusGeometry args={[0.075, 0.018, 6, 12]} />
          </mesh>
        </group>

        {/* Right Door Leaf */}
        <group ref={rightDoorRef} position={[0.96, 0, 0.05]}>
          <mesh
            position={[-0.48, 0, 0]}
            material={timberMat}
            castShadow
            onClick={(e) => { e.stopPropagation(); triggerDoor(); }}
            onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { document.body.style.cursor = ''; }}
          >
            <boxGeometry args={[0.95, 2.95, 0.12]} />
          </mesh>
          {/* Brass handle */}
          <mesh position={[-0.84, -0.1, 0.08]} material={brassMat}>
            <torusGeometry args={[0.075, 0.018, 6, 12]} />
          </mesh>
        </group>
      </group>

      {/* ── Moss & Climbing Foliage Patches ──────────────────────── */}
      {[
        { p: [-5.4, 0.9, 5.36] as [number, number, number], s: [1.6, 0.65, 0.14] as [number, number, number] },
        { p: [5.1, 1.1, 5.36] as [number, number, number], s: [1.9, 0.85, 0.14] as [number, number, number] },
        { p: [-2.8, 4.9, 5.36] as [number, number, number], s: [1.2, 0.45, 0.12] as [number, number, number] },
        { p: [-6.45, 1.4, -1.0] as [number, number, number], s: [0.14, 1.3, 2.2] as [number, number, number] },
        { p: [3.2, 5.1, 5.0] as [number, number, number], s: [1.4, 0.55, 0.12] as [number, number, number] },
      ].map((m, i) => (
        <mesh key={`m-moss-${i}`} position={m.p} material={mossMat}>
          <boxGeometry args={m.s} />
        </mesh>
      ))}

      {/* Warm Porch Pool Light */}
      <pointLight
        position={[0, 3.6, 6.2]}
        color={PALETTE.interiorAmber}
        intensity={18}
        distance={16}
        decay={2}
        castShadow={false}
      />
    </group>
  );
}

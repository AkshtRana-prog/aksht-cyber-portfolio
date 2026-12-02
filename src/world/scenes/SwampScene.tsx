import { useEffect, useMemo, useRef, Suspense } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import SwampWater from '../environment/SwampWater';
import Vegetation, { Fireflies, SwampMist } from '../environment/Vegetation';
import WoodenDeck from '../environment/WoodenDeck';
import Boat from '../environment/Boat';
import Building from '../environment/Building';
import Caretaker from '../characters/Caretaker';
import { createWoodMaterial, createStoneMaterial, createMossMaterial } from '../materials/materials';
import { getMudGroundTexture } from '../materials/proceduralTextures';
import { getSwampGroundHeight } from '../systems/floorPlan';

interface SwampSceneProps {
  onDoorClick?: () => void;
  qualityLevel?: 'low' | 'medium' | 'high';
}

// ─── Sky Dome GLSL Gradient ───────────────────────────────────────────────────
const SKY_VERTEX = /* glsl */ `
  varying vec3 vWorldPosition;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPosition = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAGMENT = /* glsl */ `
  varying vec3 vWorldPosition;
  void main() {
    float h = normalize(vWorldPosition).y;
    vec3 horizon = vec3(0.085, 0.180, 0.160);
    vec3 midSky  = vec3(0.050, 0.115, 0.125);
    vec3 zenith  = vec3(0.025, 0.058, 0.078);
    vec3 col = mix(horizon, midSky, smoothstep(0.0, 0.25, max(h, 0.0)));
    col = mix(col, zenith, smoothstep(0.22, 0.78, max(h, 0.0)));
    gl_FragColor = vec4(col, 1.0);
  }
`;

// ─── Displaced Swamp Terrain Mesh with Vertex Color Mud/Moss Blending ─────────
function SwampTerrain() {
  const mudTex = useMemo(() => getMudGroundTexture(), []);

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(120, 120, 96, 96);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    const mudWet = new THREE.Color('#3C3226');
    const mudDry = new THREE.Color('#5A4834');
    const mossTint = new THREE.Color('#47623D');
    const c = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = getSwampGroundHeight(x, z);
      pos.setY(i, y);

      // Color blend: underwater dark silt -> shore wet mud -> grassy upper bank
      const mossMix = THREE.MathUtils.clamp((y - 0.08) * 2.4, 0, 0.75);
      c.copy(y < 0.02 ? mudWet : mudDry).lerp(mossTint, mossMix);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial
        map={mudTex}
        vertexColors
        roughness={0.93}
        metalness={0.02}
      />
    </mesh>
  );
}

// ─── Twisted Swamp Tree with Roots, Branches, Foliage & Hanging Moss ──────────
function SwampTree({
  position,
  height,
  spread,
  seed = 1,
}: {
  position: [number, number, number];
  height: number;
  spread: number;
  seed?: number;
}) {
  const barkMat = useMemo(() => createWoodMaterial('dark', 1, 3), []);
  const canopyMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#1F3A2C', roughness: 0.92 }),
    []
  );
  const mossMat = useMemo(() => createMossMaterial(0.88), []);
  const swayRef = useRef<THREE.Group>(null);
  const y = useMemo(() => getSwampGroundHeight(position[0], position[2]), [position]);

  useFrame(({ clock }) => {
    if (!swayRef.current) return;
    const t = clock.getElapsedTime() + seed;
    swayRef.current.rotation.z = Math.sin(t * 0.6) * 0.022;
  });

  const leanDir = seed % 2 === 0 ? 1 : -1;

  return (
    <group position={[position[0], Math.max(-0.2, y - 0.08), position[2]]} rotation={[0, seed * 1.1, 0]}>
      {/* Buttress roots flaring into swamp mud */}
      {[0, 1.55, 3.1, 4.7].map((ang, ri) => (
        <mesh
          key={ri}
          position={[Math.cos(ang) * 0.42, 0.35, Math.sin(ang) * 0.42]}
          rotation={[Math.sin(ang) * 0.45, ang, -Math.cos(ang) * 0.45]}
          castShadow
          material={barkMat}
        >
          <cylinderGeometry args={[0.09, 0.22, 1.35, 6]} />
        </mesh>
      ))}
      {/* Lower gnarled trunk */}
      <mesh position={[0, height * 0.28, 0]} castShadow receiveShadow material={barkMat}>
        <cylinderGeometry args={[0.24, 0.44, height * 0.56, 7]} />
      </mesh>
      {/* Upper bent trunk */}
      <mesh
        position={[leanDir * spread * 0.14, height * 0.65, 0.06]}
        rotation={[0.08, 0, -leanDir * 0.14]}
        castShadow
        material={barkMat}
      >
        <cylinderGeometry args={[0.13, 0.24, height * 0.42, 6]} />
      </mesh>
      {/* Spreading crooked branches */}
      <mesh
        position={[leanDir * spread * 0.48, height * 0.70, 0.3]}
        rotation={[0.4, 0.3, -leanDir * 0.65]}
        castShadow
        material={barkMat}
      >
        <cylinderGeometry args={[0.05, 0.11, spread * 1.05, 5]} />
      </mesh>
      <mesh
        position={[-leanDir * spread * 0.42, height * 0.66, -0.25]}
        rotation={[-0.35, -0.2, leanDir * 0.6]}
        castShadow
        material={barkMat}
      >
        <cylinderGeometry args={[0.045, 0.1, spread * 0.92, 5]} />
      </mesh>

      {/* Foliage & Hanging Vines (sways softly) */}
      <group ref={swayRef}>
        <mesh position={[leanDir * spread * 0.12, height * 0.88, 0]} castShadow material={canopyMat}>
          <dodecahedronGeometry args={[spread * 0.85, 1]} />
        </mesh>
        <mesh position={[leanDir * spread * 0.65, height * 0.78, 0.35]} castShadow material={canopyMat}>
          <dodecahedronGeometry args={[spread * 0.6, 1]} />
        </mesh>
        <mesh position={[-leanDir * spread * 0.52, height * 0.76, -0.3]} castShadow material={canopyMat}>
          <dodecahedronGeometry args={[spread * 0.55, 1]} />
        </mesh>
        {/* Hanging Spanish moss tendrils */}
        {[-0.6, 0.0, 0.65].map((mx, mi) => (
          <mesh
            key={`vine-${mi}`}
            position={[mx * spread * 0.65, height * 0.56, (mi - 1) * 0.3]}
            material={mossMat}
          >
            <cylinderGeometry args={[0.02, 0.055, height * 0.28, 4]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// ─── Mossy Shore Boulder & Fallen Log ─────────────────────────────────────────
function Boulder({ position, scale }: { position: [number, number, number]; scale: number }) {
  const stoneMat = useMemo(() => createStoneMaterial(1, 1), []);
  const mossMat = useMemo(() => createMossMaterial(0.9), []);
  const y = useMemo(() => getSwampGroundHeight(position[0], position[2]), [position]);
  return (
    <group position={[position[0], y + scale * 0.25, position[2]]}>
      <mesh castShadow receiveShadow material={stoneMat} scale={[1.15, 0.78, 1]}>
        <dodecahedronGeometry args={[scale, 1]} />
      </mesh>
      <mesh position={[0, scale * 0.42, 0]} material={mossMat} scale={[0.9, 0.45, 0.85]}>
        <dodecahedronGeometry args={[scale * 0.75, 1]} />
      </mesh>
    </group>
  );
}

function FallenLog({ position, rotY = 0 }: { position: [number, number, number]; rotY?: number }) {
  const barkMat = useMemo(() => createWoodMaterial('dark', 1, 2), []);
  const mossMat = useMemo(() => createMossMaterial(0.9), []);
  const y = useMemo(() => getSwampGroundHeight(position[0], position[2]), [position]);
  return (
    <group position={[position[0], Math.max(0.05, y + 0.14), position[2]]} rotation={[0, rotY, Math.PI / 2]}>
      <mesh castShadow receiveShadow material={barkMat}>
        <cylinderGeometry args={[0.20, 0.27, 2.8, 7]} />
      </mesh>
      <mesh position={[0.16, 0, 0]} material={mossMat}>
        <capsuleGeometry args={[0.13, 1.9, 4, 6]} />
      </mesh>
    </group>
  );
}

function StarField({ stars }: { stars: [number, number, number][] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    stars.forEach((pos, i) => {
      const scale = i % 4 === 0 ? 0.16 : 0.1;
      dummy.position.set(pos[0], pos[1], pos[2]);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [stars]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, stars.length]} frustumCulled={false}>
      <sphereGeometry args={[1, 4, 4]} />
      <meshBasicMaterial color="#DCECF2" />
    </instancedMesh>
  );
}

export default function SwampScene({ onDoorClick, qualityLevel = 'medium' }: SwampSceneProps) {
  const counts = {
    low:    { veg: 32,  firefly: 18, waterSeg: 20, mist: 5 },
    medium: { veg: 65,  firefly: 36, waterSeg: 36, mist: 8 },
    high:   { veg: 110, firefly: 65, waterSeg: 48, mist: 12 },
  }[qualityLevel];

  const stars = useMemo(() => {
    return Array.from({ length: 90 }, (_, i) => {
      const phi = Math.acos(2 * ((i * 0.6180339) % 1) - 1);
      const theta = 2 * Math.PI * ((i * 0.381966) % 1);
      const r = 92;
      return [
        r * Math.sin(phi) * Math.cos(theta),
        Math.abs(r * Math.cos(phi)) * 0.78 + 14,
        r * Math.sin(phi) * Math.sin(theta),
      ] as [number, number, number];
    });
  }, []);

  return (
    <>
      {/* ── Atmosphere & Moonlit Fog (keeps full mansion readable across the swamp) ── */}
      <fogExp2 attach="fog" color="#11241E" density={0.01} />

      {/* ── Balanced Exterior Lighting (Three.js r155+ physical units) */}
      <hemisphereLight args={['#88BBD0', '#294232', 1.35]} />
      <ambientLight color="#385848" intensity={0.5} />

      {/* Front-right angled moonlight so mansion façade, porch, walkway & boat receive shape */}
      <directionalLight
        position={[24, 30, 24]}
        color="#C8E4F4"
        intensity={2.7}
        castShadow={qualityLevel !== 'low'}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={95}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-bias={-0.0005}
      />

      {/* Front architectural fill so full 2.5-story mansion silhouette & roof stand out clearly */}
      <pointLight position={[0, 10.5, 5.5]} color="#9ECBE0" intensity={38} distance={42} decay={1.4} />

      {/* Cool misty teal rim light from back-left to separate silhouettes */}
      <directionalLight position={[-22, 16, -20]} color="#5A968E" intensity={0.95} />

      {/* Warm mansion window bounce lighting onto shore & water */}
      <pointLight position={[0, 4.2, -3.5]} color="#FFAE4A" intensity={22} distance={26} decay={2} />

      {/* ── Sky Dome, Moon & Stars ───────────────────────────────── */}
      <mesh>
        <sphereGeometry args={[105, 24, 14]} />
        <shaderMaterial vertexShader={SKY_VERTEX} fragmentShader={SKY_FRAGMENT} side={THREE.BackSide} depthWrite={false} />
      </mesh>
      {/* Glowing Moon */}
      <mesh position={[32, 38, -56]}>
        <sphereGeometry args={[3.8, 16, 12]} />
        <meshStandardMaterial color="#EAF4F8" emissive="#C8E4F2" emissiveIntensity={1.6} roughness={0.9} />
      </mesh>
      <StarField stars={stars} />

      {/* ── Terrain & Reflective Swamp Water ─────────────────────── */}
      <SwampTerrain />
      <SwampWater segments={counts.waterSeg} />

      {/* ── Shoreline Boulders & Fallen Logs ─────────────────────── */}
      <Boulder position={[-6.8, 0, 12.2]} scale={1.1} />
      <Boulder position={[6.5, 0, 11.4]} scale={0.95} />
      <Boulder position={[-12.5, 0, 2.5]} scale={1.35} />
      <Boulder position={[13.2, 0, -1.2]} scale={1.2} />
      <Boulder position={[-10.5, 0, -11.5]} scale={1.4} />
      <Boulder position={[12.5, 0, 9.8]} scale={1.25} />

      <FallenLog position={[-7.5, 0, 13.8]} rotY={0.45} />
      <FallenLog position={[9.2, 0, 12.8]} rotY={-0.62} />
      <FallenLog position={[-13.8, 0, -0.5]} rotY={1.15} />

      {/* ── Twisted Swamp Trees ──────────────────────────────────── */}
      <SwampTree position={[-13.5, 0, 2.2]}   height={9.5}  spread={2.6} seed={1} />
      <SwampTree position={[13.8, 0, -0.8]}   height={10.2} spread={2.8} seed={2} />
      <SwampTree position={[-11.8, 0, -12.8]} height={11.0} spread={3.0} seed={3} />
      <SwampTree position={[12.8, 0, -14.5]}  height={10.5} spread={2.7} seed={4} />
      <SwampTree position={[14.8, 0, 10.2]}   height={9.0}  spread={2.4} seed={5} />
      <SwampTree position={[-10.8, 0, 15.2]}  height={8.8}  spread={2.5} seed={6} />
      <SwampTree position={[-19.2, 0, -4.5]}  height={12.0} spread={3.3} seed={7} />
      <SwampTree position={[19.0, 0, -6.5]}   height={11.5} spread={3.1} seed={8} />
      <SwampTree position={[-5.5, 0, -21.0]}  height={12.5} spread={3.4} seed={9} />
      <SwampTree position={[6.5, 0, -21.5]}   height={11.8} spread={3.2} seed={10} />

      {/* ── Instanced Swamp Vegetation & Atmospheric Particles ───── */}
      <Suspense fallback={null}>
        <Vegetation count={counts.veg} />
      </Suspense>
      {qualityLevel !== 'low' && <Fireflies count={counts.firefly} />}
      {qualityLevel !== 'low' && <SwampMist count={counts.mist} />}

      {/* ── Wooden Walkway, Boat, Mansion, & Caretaker ───────────── */}
      <WoodenDeck />
      <Boat />
      <Building onDoorClick={onDoorClick} />
      <Caretaker />
    </>
  );
}

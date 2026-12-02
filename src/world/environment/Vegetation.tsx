import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getSwampGroundHeight } from '../systems/floorPlan';
import { getSoftMistTexture } from '../materials/proceduralTextures';

function seeded(i: number, salt: number): number {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

// ─── Instanced Swamp Vegetation (Reeds, Cattails, Ferns, Lily Pads) ──────────
export default function Vegetation({ count = 90 }: { count?: number }) {
  const reedRef = useRef<THREE.InstancedMesh>(null);
  const cattailRef = useRef<THREE.InstancedMesh>(null);
  const fernRef = useRef<THREE.InstancedMesh>(null);
  const lilyRef = useRef<THREE.InstancedMesh>(null);

  // Exclude main walkway corridor and mansion interior footprint
  const isClearZone = (x: number, z: number) => {
    const onWalkway = Math.abs(x) < 2.6 && z > -6 && z < 11.8;
    const onHouse = Math.abs(x) < 8.2 && z < -2.6 && z > -17.5;
    const onBoat = Math.hypot(x + 5.1, z - 8.6) < 2.3;
    return onWalkway || onHouse || onBoat;
  };

  const reedCount = count;
  const cattailCount = Math.max(12, Math.floor(count * 0.35));
  const fernCount = Math.floor(count * 0.85);
  const lilyCount = Math.floor(count * 0.5);

  const placement = useMemo(() => {
    const reeds: { x: number; y: number; z: number; h: number; leanX: number; leanZ: number; rot: number }[] = [];
    let attempt = 0;
    while (reeds.length < reedCount && attempt < reedCount * 10) {
      attempt++;
      const x = (seeded(attempt, 1) - 0.5) * 48;
      const z = (seeded(attempt, 2) - 0.5) * 44;
      if (isClearZone(x, z)) continue;
      const gh = getSwampGroundHeight(x, z);
      // Reeds cluster in shallow water margins (-0.32 .. 0.16)
      if (gh > -0.35 && gh < 0.18) {
        const h = 1.1 + seeded(attempt, 3) * 1.4;
        reeds.push({
          x,
          y: Math.max(-0.18, gh),
          z,
          h,
          leanX: (seeded(attempt, 4) - 0.5) * 0.24,
          leanZ: (seeded(attempt, 5) - 0.5) * 0.24,
          rot: seeded(attempt, 6) * Math.PI * 2,
        });
      }
    }

    const ferns: { x: number; y: number; z: number; s: number; rot: number }[] = [];
    attempt = 0;
    while (ferns.length < fernCount && attempt < fernCount * 12) {
      attempt++;
      const x = (seeded(attempt, 21) - 0.5) * 46;
      const z = (seeded(attempt, 22) - 0.5) * 44;
      if (isClearZone(x, z)) continue;
      const gh = getSwampGroundHeight(x, z);
      if (gh >= 0.03) {
        ferns.push({
          x,
          y: gh - 0.02,
          z,
          s: 0.45 + seeded(attempt, 23) * 0.65,
          rot: seeded(attempt, 24) * Math.PI * 2,
        });
      }
    }

    const lilies: { x: number; z: number; s: number; rot: number }[] = [];
    attempt = 0;
    while (lilies.length < lilyCount && attempt < lilyCount * 12) {
      attempt++;
      const x = (seeded(attempt, 41) - 0.5) * 34;
      const z = (seeded(attempt, 42) - 0.5) * 30;
      if (isClearZone(x, z)) continue;
      const gh = getSwampGroundHeight(x, z);
      if (gh < -0.06) {
        lilies.push({
          x,
          z,
          s: 0.22 + seeded(attempt, 43) * 0.22,
          rot: seeded(attempt, 44) * Math.PI * 2,
        });
      }
    }

    return { reeds, ferns, lilies };
  }, [reedCount, fernCount, lilyCount]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Multi-blade fanned swamp fern tuft geometry (crossed slender curved blades instead of toy cones)
  const fernGeo = useMemo(() => {
    const geos: THREE.BufferGeometry[] = [];
    const blades = 5;
    for (let b = 0; b < blades; b++) {
      const ang = (b / blades) * Math.PI * 2;
      const plane = new THREE.PlaneGeometry(0.18, 0.88, 1, 3);
      const pos = plane.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i) + 0.44; // 0..0.88
        const x = pos.getX(i);
        const taper = 1 - Math.pow(y / 0.88, 1.4) * 0.92;
        const droop = Math.pow(y / 0.88, 2) * 0.28;
        pos.setX(i, x * taper);
        pos.setY(i, y * 0.85);
        pos.setZ(i, droop);
      }
      plane.rotateY(ang);
      plane.computeVertexNormals();
      geos.push(plane);
    }
    // Merge into single Geometry manually
    const totalVerts = geos.reduce((acc, g) => acc + g.attributes.position.count, 0);
    const positions = new Float32Array(totalVerts * 3);
    const normals = new Float32Array(totalVerts * 3);
    const indices: number[] = [];
    let vOffset = 0;
    for (const g of geos) {
      positions.set(g.attributes.position.array as Float32Array, vOffset * 3);
      normals.set(g.attributes.normal.array as Float32Array, vOffset * 3);
      const idx = g.getIndex();
      if (idx) {
        for (let k = 0; k < idx.count; k++) indices.push(idx.getX(k) + vOffset);
      }
      vOffset += g.attributes.position.count;
      g.dispose();
    }
    const merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    merged.setIndex(indices);
    return merged;
  }, []);

  useEffect(() => {
    if (reedRef.current) {
      placement.reeds.forEach((r, i) => {
        dummy.position.set(r.x, r.y + r.h * 0.45, r.z);
        dummy.rotation.set(r.leanX, r.rot, r.leanZ);
        dummy.scale.set(1, r.h, 1);
        dummy.updateMatrix();
        reedRef.current!.setMatrixAt(i, dummy.matrix);
      });
      reedRef.current.count = placement.reeds.length;
      reedRef.current.instanceMatrix.needsUpdate = true;
    }

    if (cattailRef.current) {
      const catCount = Math.min(cattailCount, placement.reeds.length);
      for (let i = 0; i < catCount; i++) {
        const r = placement.reeds[i * 2 % placement.reeds.length];
        dummy.position.set(r.x + Math.sin(r.leanZ) * 0.1, r.y + r.h * 0.85, r.z + Math.sin(r.leanX) * 0.1);
        dummy.rotation.set(r.leanX, r.rot, r.leanZ);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        cattailRef.current.setMatrixAt(i, dummy.matrix);
      }
      cattailRef.current.count = catCount;
      cattailRef.current.instanceMatrix.needsUpdate = true;
    }

    if (fernRef.current) {
      placement.ferns.forEach((f, i) => {
        dummy.position.set(f.x, f.y, f.z);
        dummy.rotation.set(0, f.rot, 0);
        dummy.scale.set(f.s * 1.15, f.s * 1.1, f.s * 1.15);
        dummy.updateMatrix();
        fernRef.current!.setMatrixAt(i, dummy.matrix);
      });
      fernRef.current.count = placement.ferns.length;
      fernRef.current.instanceMatrix.needsUpdate = true;
    }

    if (lilyRef.current) {
      placement.lilies.forEach((l, i) => {
        dummy.position.set(l.x, 0.02, l.z);
        dummy.rotation.set(0, l.rot, 0);
        dummy.scale.set(l.s, 1, l.s);
        dummy.updateMatrix();
        lilyRef.current!.setMatrixAt(i, dummy.matrix);
      });
      lilyRef.current.count = placement.lilies.length;
      lilyRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [placement, cattailCount, dummy]);

  // Gentle wind sway on reeds & floating bob on lilies
  const clock = useRef(0);
  useFrame((_, delta) => {
    clock.current += delta;
    if (lilyRef.current) {
      placement.lilies.forEach((l, i) => {
        dummy.position.set(
          l.x + Math.sin(clock.current * 0.4 + i) * 0.04,
          0.025 + Math.sin(clock.current * 0.9 + i * 0.5) * 0.012,
          l.z + Math.cos(clock.current * 0.35 + i) * 0.04
        );
        dummy.rotation.set(0, l.rot + Math.sin(clock.current * 0.25 + i) * 0.08, 0);
        dummy.scale.set(l.s, 1, l.s);
        dummy.updateMatrix();
        lilyRef.current!.setMatrixAt(i, dummy.matrix);
      });
      lilyRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Reed stalks */}
      <instancedMesh ref={reedRef} args={[undefined, undefined, reedCount]} castShadow>
        <cylinderGeometry args={[0.02, 0.045, 1, 5]} />
        <meshStandardMaterial color="#4E683B" roughness={0.9} />
      </instancedMesh>

      {/* Brown cattail heads */}
      <instancedMesh ref={cattailRef} args={[undefined, undefined, cattailCount]}>
        <capsuleGeometry args={[0.045, 0.22, 4, 6]} />
        <meshStandardMaterial color="#58341D" roughness={0.95} />
      </instancedMesh>

      {/* Swamp fern / fanned grass frond clusters */}
      <instancedMesh ref={fernRef} args={[fernGeo, undefined, fernCount]} castShadow>
        <meshStandardMaterial color="#2E4C2F" roughness={0.9} side={THREE.DoubleSide} />
      </instancedMesh>

      {/* Floating lily pads & leaves */}
      <instancedMesh ref={lilyRef} args={[undefined, undefined, lilyCount]}>
        <cylinderGeometry args={[1, 1, 0.025, 7]} />
        <meshStandardMaterial color="#3B643D" roughness={0.75} />
      </instancedMesh>
    </group>
  );
}

// ─── Fireflies ────────────────────────────────────────────────────────────────
export function Fireflies({ count = 60 }: { count?: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const clock = useRef(0);

  const data = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      x: (seeded(i, 71) - 0.5) * 34,
      y: 0.6 + seeded(i, 72) * 3.0,
      z: (seeded(i, 73) - 0.5) * 32,
      speed: 0.35 + seeded(i, 74) * 0.55,
      phase: seeded(i, 75) * Math.PI * 2,
      radius: 0.8 + seeded(i, 76) * 2.2,
    }));
  }, [count]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Multi-blade fanned swamp fern tuft geometry (crossed slender curved blades instead of toy cones)
  const fernGeo = useMemo(() => {
    const geos: THREE.BufferGeometry[] = [];
    const blades = 5;
    for (let b = 0; b < blades; b++) {
      const ang = (b / blades) * Math.PI * 2;
      const plane = new THREE.PlaneGeometry(0.18, 0.88, 1, 3);
      const pos = plane.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i) + 0.44; // 0..0.88
        const x = pos.getX(i);
        const taper = 1 - Math.pow(y / 0.88, 1.4) * 0.92;
        const droop = Math.pow(y / 0.88, 2) * 0.28;
        pos.setX(i, x * taper);
        pos.setY(i, y * 0.85);
        pos.setZ(i, droop);
      }
      plane.rotateY(ang);
      plane.computeVertexNormals();
      geos.push(plane);
    }
    // Merge into single Geometry manually
    const totalVerts = geos.reduce((acc, g) => acc + g.attributes.position.count, 0);
    const positions = new Float32Array(totalVerts * 3);
    const normals = new Float32Array(totalVerts * 3);
    const indices: number[] = [];
    let vOffset = 0;
    for (const g of geos) {
      positions.set(g.attributes.position.array as Float32Array, vOffset * 3);
      normals.set(g.attributes.normal.array as Float32Array, vOffset * 3);
      const idx = g.getIndex();
      if (idx) {
        for (let k = 0; k < idx.count; k++) indices.push(idx.getX(k) + vOffset);
      }
      vOffset += g.attributes.position.count;
      g.dispose();
    }
    const merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    merged.setIndex(indices);
    return merged;
  }, []);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    clock.current += delta;
    for (let i = 0; i < count; i++) {
      const d = data[i];
      const t = clock.current * d.speed + d.phase;
      const pulse = 0.65 + 0.55 * Math.sin(clock.current * 2.4 + d.phase * 2.0);
      dummy.position.set(
        d.x + Math.sin(t) * d.radius,
        d.y + Math.sin(t * 1.4) * 0.42,
        d.z + Math.cos(t * 0.75) * d.radius
      );
      dummy.scale.setScalar(pulse);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.042, 6, 6]} />
      <meshStandardMaterial
        color="#D6FF9A"
        emissive="#A6FF5A"
        emissiveIntensity={2.8}
        transparent
        opacity={0.92}
      />
    </instancedMesh>
  );
}

// ─── Drifting Low Swamp Mist Layers ───────────────────────────────────────────
export function SwampMist({ count = 12 }: { count?: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const mistTex = useMemo(() => getSoftMistTexture(), []);

  const clouds = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      x: (seeded(i, 101) - 0.5) * 36,
      y: 0.45 + seeded(i, 102) * 0.75,
      z: (seeded(i, 103) - 0.5) * 30,
      scale: 7 + seeded(i, 104) * 7,
      speed: 0.15 + seeded(i, 105) * 0.2,
      phase: seeded(i, 106) * 10,
    }));
  }, [count]);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, i) => {
      const c = clouds[i];
      if (!c) return;
      child.position.x = c.x + Math.sin(t * c.speed + c.phase) * 2.8;
      child.position.z = c.z + Math.cos(t * c.speed * 0.7 + c.phase) * 1.5;
    });
  });

  return (
    <group ref={groupRef}>
      {clouds.map((c, i) => (
        <mesh key={i} position={[c.x, c.y, c.z]} rotation={[-Math.PI / 2, 0, c.phase]}>
          <planeGeometry args={[c.scale, c.scale]} />
          <meshBasicMaterial
            map={mistTex}
            transparent
            opacity={0.32}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

// Reusable procedural interior architectural helpers:
// Walkable hinged doors with double-sided signs, stocked bookshelves, and warm study lamps.

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getSignTexture } from '../materials/proceduralTextures';

interface ArchwayWallProps {
  position: [number, number, number];
  rotationY?: number;
  totalWidth: number;
  height?: number;
  openingWidth?: number;
  openingHeight?: number;
  openingOffset?: number;
  wallMat: THREE.Material;
  trimMat: THREE.Material;
  signTitle?: string;
  signSubtitle?: string;
  backSignTitle?: string;
  backSignSubtitle?: string;
  darkSign?: boolean;
  signSide?: 1 | -1;
  showOpenDoor?: boolean;
  thresholdColor?: string;
}

export function ArchwayWall({
  position,
  rotationY = 0,
  totalWidth,
  height = 4.2,
  openingWidth = 3.0,
  openingHeight = 3.1,
  openingOffset = 0,
  wallMat,
  trimMat,
  signTitle,
  signSubtitle,
  backSignTitle,
  backSignSubtitle,
  darkSign = false,
  signSide = 1,
  showOpenDoor = false,
  thresholdColor = '#D9A75A',
}: ArchwayWallProps) {
  const leftEnd = openingOffset - openingWidth / 2;
  const rightStart = openingOffset + openingWidth / 2;
  const leftW = Math.max(0.2, leftEnd + totalWidth / 2);
  const rightW = Math.max(0.2, totalWidth / 2 - rightStart);
  const topH = Math.max(0.2, height - openingHeight);

  const signTex = useMemo(
    () => (signTitle ? getSignTexture(signTitle, signSubtitle, darkSign) : null),
    [signTitle, signSubtitle, darkSign]
  );
  const backSignTex = useMemo(
    () => (backSignTitle ? getSignTexture(backSignTitle, backSignSubtitle, darkSign) : null),
    [backSignTitle, backSignSubtitle, darkSign]
  );

  const doorPanelMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: darkSign ? '#273E47' : '#5E4229', roughness: 0.72 }),
    [darkSign]
  );
  const brassMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#D4A44A', roughness: 0.3, metalness: 0.85 }),
    []
  );

  const leafW = Math.min(1.18, openingWidth * 0.42);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Left wall pier */}
      <mesh position={[-totalWidth / 2 + leftW / 2, height / 2, 0]} receiveShadow castShadow material={wallMat}>
        <boxGeometry args={[leftW, height, 0.24]} />
      </mesh>
      {/* Right wall pier */}
      <mesh position={[totalWidth / 2 - rightW / 2, height / 2, 0]} receiveShadow castShadow material={wallMat}>
        <boxGeometry args={[rightW, height, 0.24]} />
      </mesh>
      {/* Header lintel above doorway */}
      <mesh position={[openingOffset, openingHeight + topH / 2, 0]} receiveShadow castShadow material={wallMat}>
        <boxGeometry args={[openingWidth, topH, 0.24]} />
      </mesh>

      {/* Carved Timber / Steel Door Jambs */}
      <mesh position={[openingOffset - openingWidth / 2, openingHeight / 2, 0]} material={trimMat} castShadow>
        <boxGeometry args={[0.18, openingHeight, 0.34]} />
      </mesh>
      <mesh position={[openingOffset + openingWidth / 2, openingHeight / 2, 0]} material={trimMat} castShadow>
        <boxGeometry args={[0.18, openingHeight, 0.34]} />
      </mesh>
      <mesh position={[openingOffset, openingHeight + 0.08, 0]} material={trimMat} castShadow>
        <boxGeometry args={[openingWidth + 0.34, 0.18, 0.36]} />
      </mesh>

      {/* Hinged Double Doors Swung Wide Open for Clear Walkability */}
      {showOpenDoor && (
        <>
          <group position={[openingOffset - openingWidth / 2 + 0.1, 0, -0.08]} rotation={[0, 1.38, 0]}>
            <mesh position={[leafW / 2, openingHeight * 0.49, 0]} material={doorPanelMat} castShadow>
              <boxGeometry args={[leafW, openingHeight - 0.1, 0.08]} />
            </mesh>
            <mesh position={[leafW - 0.14, 1.32, 0.06]} material={brassMat}>
              <sphereGeometry args={[0.045, 8, 8]} />
            </mesh>
          </group>
          <group position={[openingOffset + openingWidth / 2 - 0.1, 0, -0.08]} rotation={[0, -1.38, 0]}>
            <mesh position={[-leafW / 2, openingHeight * 0.49, 0]} material={doorPanelMat} castShadow>
              <boxGeometry args={[leafW, openingHeight - 0.1, 0.08]} />
            </mesh>
            <mesh position={[-leafW + 0.14, 1.32, 0.06]} material={brassMat}>
              <sphereGeometry args={[0.045, 8, 8]} />
            </mesh>
          </group>
          {/* Illuminated walkable doorway floor threshold strip */}
          <mesh position={[openingOffset, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[openingWidth - 0.25, 0.72]} />
            <meshStandardMaterial
              color={thresholdColor}
              emissive={thresholdColor}
              emissiveIntensity={0.65}
              transparent
              opacity={0.75}
            />
          </mesh>
        </>
      )}

      {/* Overhead Front Room Plaque */}
      {signTex && (
        <mesh position={[openingOffset, openingHeight + 0.48, 0.15 * signSide]} rotation={[0, signSide === -1 ? Math.PI : 0, 0]}>
          <boxGeometry args={[2.0, 0.48, 0.05]} />
          <meshStandardMaterial
            map={signTex}
            emissive="#FFFFFF"
            emissiveMap={signTex}
            emissiveIntensity={0.45}
            roughness={0.45}
          />
        </mesh>
      )}

      {/* Return Plaque on Opposite Side of Doorway */}
      {backSignTex && (
        <mesh position={[openingOffset, openingHeight + 0.48, -0.15 * signSide]} rotation={[0, signSide === -1 ? 0 : Math.PI, 0]}>
          <boxGeometry args={[2.0, 0.48, 0.05]} />
          <meshStandardMaterial
            map={backSignTex}
            emissive="#FFFFFF"
            emissiveMap={backSignTex}
            emissiveIntensity={0.45}
            roughness={0.45}
          />
        </mesh>
      )}
    </group>
  );
}

const BOOK_PALETTE = ['#7A3B2E', '#2D5270', '#3D6140', '#8A6B32', '#52385E', '#6B4226'];

export function StockedBookshelf({
  position,
  rotationY = 0,
  width = 2.0,
  height = 2.6,
  woodMat,
  seed = 1,
  onSelectBook,
}: {
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  height?: number;
  woodMat: THREE.Material;
  seed?: number;
  onSelectBook?: (index: number) => void;
}) {
  const shelfYs = [0.42, 0.98, 1.54, 2.10];
  const books = useMemo(() => {
    const items: { x: number; y: number; h: number; w: number; tilt: number; color: string }[] = [];
    shelfYs.forEach((sy, si) => {
      let curX = -width / 2 + 0.16;
      let idx = 0;
      while (curX < width / 2 - 0.18) {
        const s = Math.sin((seed * 31 + si * 17 + idx) * 12.9898) * 43758.54;
        const r = s - Math.floor(s);
        const bw = 0.055 + (r % 0.035);
        const bh = 0.24 + ((r * 7) % 0.12);
        const gap = r > 0.85 ? 0.09 : 0.014;
        items.push({
          x: curX + bw / 2,
          y: sy + bh / 2 + 0.03,
          h: bh,
          w: bw,
          tilt: r > 0.9 ? 0.12 : 0,
          color: BOOK_PALETTE[(idx + si + seed) % BOOK_PALETTE.length],
        });
        curX += bw + gap;
        idx++;
      }
    });
    return items;
  }, [width, seed]);

  const booksRef = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const mesh = booksRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    books.forEach((b, i) => {
      dummy.position.set(b.x, b.y, 0.02);
      dummy.rotation.set(0, 0, b.tilt);
      dummy.scale.set(b.w, b.h, 0.24);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      color.set(b.color);
      mesh.setColorAt(i, color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [books]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, height / 2, -0.17]} material={woodMat} castShadow receiveShadow>
        <boxGeometry args={[width, height, 0.06]} />
      </mesh>
      <mesh position={[-width / 2 + 0.04, height / 2, 0]} material={woodMat} castShadow>
        <boxGeometry args={[0.08, height, 0.38]} />
      </mesh>
      <mesh position={[width / 2 - 0.04, height / 2, 0]} material={woodMat} castShadow>
        <boxGeometry args={[0.08, height, 0.38]} />
      </mesh>
      {[0.05, ...shelfYs, height - 0.04].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} material={woodMat} receiveShadow>
          <boxGeometry args={[width, 0.055, 0.36]} />
        </mesh>
      ))}
      <instancedMesh
        key={books.length}
        ref={booksRef}
        args={[undefined, undefined, books.length]}
        onClick={onSelectBook ? (e) => { e.stopPropagation(); onSelectBook(e.instanceId ?? 0); } : undefined}
        onPointerOver={onSelectBook ? (e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; } : undefined}
        onPointerOut={onSelectBook ? () => { document.body.style.cursor = ''; } : undefined}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.78} />
      </instancedMesh>
    </group>
  );
}

export function DeskLamp({
  position,
  color = '#FFD07A',
}: {
  position: [number, number, number];
  color?: string;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.09, 0.11, 0.06, 10]} />
        <meshStandardMaterial color="#4A3820" roughness={0.5} metalness={0.6} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.02, 0.024, 0.3, 8]} />
        <meshStandardMaterial color="#B89048" roughness={0.35} metalness={0.8} />
      </mesh>
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.09, 0.17, 0.18, 12]} />
        <meshStandardMaterial color="#FCE8B2" emissive={color} emissiveIntensity={1.65} roughness={0.4} />
      </mesh>
    </group>
  );
}

export function WallSconce({
  position,
  rotationY = 0,
  color = '#FFBD66',
}: {
  position: [number, number, number];
  rotationY?: number;
  color?: string;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh>
        <boxGeometry args={[0.14, 0.22, 0.06]} />
        <meshStandardMaterial color="#4A3924" roughness={0.5} metalness={0.7} />
      </mesh>
      <mesh position={[0, 0.05, 0.1]}>
        <cylinderGeometry args={[0.06, 0.04, 0.16, 8]} />
        <meshStandardMaterial color="#FFE9B5" emissive={color} emissiveIntensity={2.0} />
      </mesh>
    </group>
  );
}

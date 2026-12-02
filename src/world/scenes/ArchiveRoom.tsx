import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { InteractionSystem } from '../systems/InteractionSystem';
import { AudioManager } from '../../audio/proceduralAudio';
import { ArchwayWall, StockedBookshelf, DeskLamp, WallSconce } from '../objects/RoomShell';
import {
  createWoodMaterial,
  createInteriorWallMaterial,
  createStoneMaterial,
} from '../materials/materials';
import { getRugTexture, getSignTexture, getBookPageTexture } from '../materials/proceduralTextures';
import { posts } from '../../content/posts';

interface ArchiveRoomProps {
  onSelectPost: (id: string) => void;
}

const BOOK_SLOTS: { pos: [number, number, number]; rotY: number; binding: string }[] = [
  { pos: [9.4,  0, -1.6], rotY: 0.35,           binding: '#7C342B' },
  { pos: [12.6, 0, -1.6], rotY: -0.35,          binding: '#2A5573' },
  { pos: [9.4,  0,  1.6], rotY: Math.PI - 0.35, binding: '#2E6146' },
  { pos: [12.6, 0,  1.6], rotY: Math.PI + 0.35, binding: '#7A5828' },
];

export default function ArchiveRoom({ onSelectPost }: ArchiveRoomProps) {
  const floorMat = useMemo(() => createWoodMaterial('floor', 3, 3), []);
  const woodMat = useMemo(() => createWoodMaterial('aged', 2, 2), []);
  const darkWoodMat = useMemo(() => createWoodMaterial('dark', 1, 2), []);
  const wallMat = useMemo(() => createInteriorWallMaterial('library'), []);
  const stoneMat = useMemo(() => createStoneMaterial(2, 2), []);
  const rugTex = useMemo(() => getRugTexture('library'), []);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const fireLightRef = useRef<THREE.PointLight>(null);
  const flameRef = useRef<THREE.Group>(null);
  const clock = useRef(0);

  const bookTitles = useMemo(
    () => posts.map((p) => getSignTexture(p.title.slice(0, 22) + '…', p.readingTime ?? p.date, false)),
    []
  );
  const bookPages = useMemo(
    () => posts.map((p) => getBookPageTexture(p.id, p.title, p.category, p.readingTime)),
    []
  );

  useEffect(() => {
    posts.forEach((post, i) => {
      const slot = BOOK_SLOTS[i % BOOK_SLOTS.length];
      InteractionSystem.register({
        id: `post-${post.id}`,
        label: post.title.slice(0, 32) + (post.title.length > 32 ? '…' : ''),
        prompt: 'Read Book',
        kind: 'blog',
        targetId: post.id,
        position: new THREE.Vector3(slot.pos[0], 1.1, slot.pos[2]),
        radius: 2.3,
        onActivate: () => { AudioManager.play('page-turn'); onSelectPost(post.id); },
      });
    });
    return () => posts.forEach((post) => InteractionSystem.unregister(`post-${post.id}`));
  }, [onSelectPost]);

  useFrame((_, delta) => {
    clock.current += delta;
    const flicker = 1 + Math.sin(clock.current * 8.2) * 0.1 + Math.cos(clock.current * 14.5) * 0.05;
    if (fireLightRef.current) fireLightRef.current.intensity = 22 * flicker;
    if (flameRef.current) {
      flameRef.current.scale.y = 0.9 + Math.sin(clock.current * 11.0) * 0.16;
    }
  });

  const handleShelfBookClick = (bookIdx: number) => {
    if (posts.length === 0) return;
    AudioManager.play('page-turn');
    const post = posts[bookIdx % posts.length];
    onSelectPost(post.id);
  };

  return (
    <group>
      {/* ── Floor, Woven Rug & Beamed Ceiling (x: [5.63, 17.5], strictly clear of EntranceRoom) ── */}
      <mesh position={[11.55, -0.05, 0]} receiveShadow material={floorMat}>
        <boxGeometry args={[11.84, 0.1, 10.76]} />
      </mesh>
      <mesh position={[5.52, -0.05, 0]} receiveShadow material={floorMat}>
        <boxGeometry args={[0.3, 0.1, 3.0]} />
      </mesh>
      <mesh position={[11.0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[6.4, 5.6]} />
        <meshStandardMaterial map={rugTex} roughness={0.92} />
      </mesh>
      <mesh position={[11.55, 4.25, 0]} material={darkWoodMat}>
        <boxGeometry args={[11.84, 0.14, 10.76]} />
      </mesh>

      {/* North Walkable Doorway into Contact Conservatory (x starts cleanly past EntranceRoom East wall at 5.63) */}
      <ArchwayWall
        position={[11.57, 0, -5.5]}
        totalWidth={11.86}
        openingOffset={0.63}
        openingWidth={3.0}
        wallMat={wallMat}
        trimMat={darkWoodMat}
        signTitle="Contact Alcove"
        signSubtitle="Messenger Owl"
        backSignTitle="← Blog Library"
        backSignSubtitle="Return Hall"
        showOpenDoor
        thresholdColor="#E8B86A"
      />

      {/* East Wall & South Wall with Swamp-View Window */}
      <mesh position={[17.5, 2.1, 0]} receiveShadow material={wallMat}>
        <boxGeometry args={[0.24, 4.2, 11.0]} />
      </mesh>
      <mesh position={[7.46, 2.1, 5.5]} receiveShadow material={wallMat}>
        <boxGeometry args={[3.68, 4.2, 0.24]} />
      </mesh>
      <mesh position={[15.1, 2.1, 5.5]} receiveShadow material={wallMat}>
        <boxGeometry args={[4.8, 4.2, 0.24]} />
      </mesh>
      <mesh position={[11.0, 0.45, 5.5]} material={wallMat}>
        <boxGeometry args={[3.4, 0.9, 0.24]} />
      </mesh>
      <mesh position={[11.0, 3.8, 5.5]} material={wallMat}>
        <boxGeometry args={[3.4, 0.8, 0.24]} />
      </mesh>
      <mesh position={[11.0, 2.15, 5.45]} material={darkWoodMat}>
        <boxGeometry args={[0.08, 2.5, 0.12]} />
      </mesh>
      <mesh position={[11.0, 2.15, 5.45]} material={darkWoodMat}>
        <boxGeometry args={[3.4, 0.08, 0.12]} />
      </mesh>

      {/* Warm Library Lighting */}
      <pointLight position={[11.0, 3.5, 0]} color="#FFC87A" intensity={24} distance={18} decay={2} castShadow />

      {/* ── Stone Fireplace Hearth on East Wall ─────────────────── */}
      <group position={[17.0, 0, 0]}>
        <mesh position={[-0.3, 0.12, 0]} material={stoneMat} receiveShadow castShadow>
          <boxGeometry args={[1.4, 0.24, 3.2]} />
        </mesh>
        <mesh position={[-0.1, 1.35, -1.05]} material={stoneMat} castShadow>
          <boxGeometry args={[1.0, 2.2, 0.7]} />
        </mesh>
        <mesh position={[-0.1, 1.35, 1.05]} material={stoneMat} castShadow>
          <boxGeometry args={[1.0, 2.2, 0.7]} />
        </mesh>
        <mesh position={[-0.1, 2.55, 0]} material={stoneMat} castShadow>
          <boxGeometry args={[1.1, 1.5, 3.0]} />
        </mesh>
        <mesh position={[-0.25, 1.82, 0]} material={darkWoodMat} castShadow>
          <boxGeometry args={[0.9, 0.14, 3.1]} />
        </mesh>
        <mesh position={[0.1, 1.0, 0]}>
          <boxGeometry args={[0.35, 1.5, 1.45]} />
          <meshStandardMaterial color="#160F0B" roughness={0.95} />
        </mesh>
        <mesh position={[-0.22, 0.28, 0]}>
          <boxGeometry args={[0.62, 0.12, 1.25]} />
          <meshStandardMaterial color="#4A1A08" emissive="#FF4A10" emissiveIntensity={1.6} />
        </mesh>
        <mesh position={[-0.25, 0.34, 0]} rotation={[0.2, 0, Math.PI / 2]} material={darkWoodMat}>
          <cylinderGeometry args={[0.1, 0.12, 1.1, 6]} />
        </mesh>
        <group ref={flameRef} position={[-0.25, 0.5, 0]}>
          <mesh position={[0, 0.15, 0]}>
            <coneGeometry args={[0.28, 0.65, 6]} />
            <meshStandardMaterial color="#FFA43B" emissive="#FF6A1A" emissiveIntensity={2.5} transparent opacity={0.85} />
          </mesh>
          <mesh position={[0.04, 0.12, 0.22]}>
            <coneGeometry args={[0.18, 0.48, 5]} />
            <meshStandardMaterial color="#FFDD66" emissive="#FF9420" emissiveIntensity={2.8} />
          </mesh>
        </group>
        <pointLight ref={fireLightRef} position={[-1.0, 1.1, 0]} color="#FF8E3C" intensity={22} distance={14} decay={2} />
      </group>

      {/* ── Tall Wooden Bookcases (every book maps to a blog post when clicked!) ── */}
      <StockedBookshelf position={[7.8, 0, -5.2]} width={2.8} height={3.0} woodMat={woodMat} seed={21} onSelectBook={handleShelfBookClick} />
      <StockedBookshelf position={[15.6, 0, -5.2]} width={2.6} height={3.0} woodMat={woodMat} seed={22} onSelectBook={handleShelfBookClick} />
      <StockedBookshelf position={[17.1, 0, -3.5]} rotationY={-Math.PI / 2} width={2.4} height={3.0} woodMat={woodMat} seed={23} onSelectBook={handleShelfBookClick} />
      <StockedBookshelf position={[17.1, 0, 3.5]} rotationY={-Math.PI / 2} width={2.4} height={3.0} woodMat={woodMat} seed={24} onSelectBook={handleShelfBookClick} />

      {/* ── Central Reading Table with Clickable Stack & Featured Book ── */}
      <group position={[11.0, 0, 0]}>
        <mesh position={[0, 0.78, 0]} material={woodMat} castShadow receiveShadow>
          <boxGeometry args={[2.2, 0.09, 1.3]} />
        </mesh>
        {[[-0.95, -0.52], [0.95, -0.52], [-0.95, 0.52], [0.95, 0.52]].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.39, lz]} material={darkWoodMat} castShadow>
            <boxGeometry args={[0.09, 0.78, 0.09]} />
          </mesh>
        ))}
        <DeskLamp position={[0, 0.83, 0]} color="#FFCC66" />
        {/* Open featured book on table -> opens post[0] */}
        {posts[0] && (
          <group
            position={[-0.55, 0.84, 0.12]}
            rotation={[0, 0.18, 0]}
            onClick={(e) => { e.stopPropagation(); AudioManager.play('page-turn'); onSelectPost(posts[0].id); }}
            onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { document.body.style.cursor = ''; }}
          >
            <mesh>
              <boxGeometry args={[0.52, 0.035, 0.38]} />
              <meshStandardMaterial color="#7C342B" roughness={0.75} />
            </mesh>
            <mesh position={[0, 0.022, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.46, 0.33]} />
              <meshStandardMaterial map={bookPages[0]} emissive="#FFF4DC" emissiveMap={bookPages[0]} emissiveIntensity={0.25} />
            </mesh>
          </group>
        )}
      </group>

      {/* ── 4 Interactive Blog Lecterns (Clicking Any Book Opens THAT Blog Directly) ── */}
      {posts.map((post, i) => {
        const slot = BOOK_SLOTS[i % BOOK_SLOTS.length];
        const isHovered = hoveredId === post.id;
        return (
          <group
            key={post.id}
            position={slot.pos}
            rotation={[0, slot.rotY, 0]}
            scale={isHovered ? 1.06 : 1}
          >
            {/* Generous invisible hit-box so clicking any part of the book/stand opens its exact blog */}
            <mesh
              position={[0, 0.85, 0]}
              onClick={(e) => { e.stopPropagation(); AudioManager.play('page-turn'); onSelectPost(post.id); }}
              onPointerOver={(e) => { e.stopPropagation(); setHoveredId(post.id); document.body.style.cursor = 'pointer'; }}
              onPointerOut={() => { setHoveredId(null); document.body.style.cursor = ''; }}
            >
              <boxGeometry args={[0.95, 1.55, 0.85]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>

            {/* Pedestal stand */}
            <mesh position={[0, 0.48, 0]} material={darkWoodMat} castShadow>
              <cylinderGeometry args={[0.07, 0.14, 0.96, 8]} />
            </mesh>
            <mesh position={[0, 0.98, 0]} rotation={[0.42, 0, 0]} material={woodMat} castShadow>
              <boxGeometry args={[0.74, 0.05, 0.54]} />
            </mesh>
            {/* Distinct Colored Leather Book Cover */}
            <mesh position={[0, 1.03, 0.01]} rotation={[0.42, 0, 0]}>
              <boxGeometry args={[0.62, 0.04, 0.44]} />
              <meshStandardMaterial color={slot.binding} roughness={0.72} />
            </mesh>
            {/* Readable Open Book Pages showing THIS book's exact title */}
            <mesh position={[0, 1.056, 0.01]} rotation={[-Math.PI / 2 + 0.42, 0, 0]}>
              <planeGeometry args={[0.56, 0.40]} />
              <meshStandardMaterial
                map={bookPages[i]}
                emissive="#FFF6DE"
                emissiveMap={bookPages[i]}
                emissiveIntensity={isHovered ? 0.55 : 0.25}
              />
            </mesh>
            {/* Floating Bookmark Indicator Orb */}
            <mesh position={[0, 1.35, 0]}>
              <octahedronGeometry args={[0.065, 0]} />
              <meshStandardMaterial
                color="#FFD972"
                emissive="#FFB238"
                emissiveIntensity={isHovered ? 2.6 : 1.4}
              />
            </mesh>
            {/* Front Article Title Plaque */}
            <mesh position={[0, 0.72, 0.16]}>
              <planeGeometry args={[0.82, 0.22]} />
              <meshStandardMaterial map={bookTitles[i]} emissive="#FFF5DF" emissiveMap={bookTitles[i]} emissiveIntensity={0.4} />
            </mesh>
          </group>
        );
      })}

      {/* Warm Library Sconces */}
      <WallSconce position={[7.4, 2.35, 5.32]} rotationY={Math.PI} />
      <WallSconce position={[15.1, 2.35, 5.32]} rotationY={Math.PI} />
    </group>
  );
}

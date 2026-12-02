import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import FrogLamp from '../objects/FrogLamp';
import Portrait from '../objects/Portrait';
import { ArchwayWall, StockedBookshelf, WallSconce } from '../objects/RoomShell';
import {
  createWoodMaterial,
  createInteriorWallMaterial,
  createMetalMaterial,
} from '../materials/materials';
import {
  getRugTexture,
  getMonitorTexture,
  getPinboardTexture,
  getSignTexture,
  getWindowViewTexture,
} from '../materials/proceduralTextures';
import { InteractionSystem } from '../systems/InteractionSystem';
import { AudioManager } from '../../audio/proceduralAudio';
import { useCertificateTextures } from '../materials/certificateTextures';
import { certificates } from '../../content/certificates';
import { posts } from '../../content/posts';

interface EntranceRoomProps {
  onViewAbout: () => void;
  onSelectCertificate?: (id: string) => void;
  onSelectPost?: (id: string) => void;
  onExitSwamp: () => void;
}

export default function EntranceRoom({ onViewAbout, onSelectCertificate, onSelectPost, onExitSwamp }: EntranceRoomProps) {
  const floorMat = useMemo(() => createWoodMaterial('floor', 3, 3), []);
  const woodMat = useMemo(() => createWoodMaterial('aged', 2, 2), []);
  const darkWoodMat = useMemo(() => createWoodMaterial('dark', 1, 2), []);
  const wallMat = useMemo(() => createInteriorWallMaterial('warm'), []);
  const metalMat = useMemo(() => createMetalMaterial(false), []);
  const goldMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#C99B48', roughness: 0.35, metalness: 0.8 }), []);
  const certTextures = useCertificateTextures();
  const rugTex = useMemo(() => getRugTexture('study'), []);
  const pinboardTex = useMemo(() => getPinboardTexture(), []);
  const windowTex = useMemo(() => getWindowViewTexture(), []);
  const screenTex = useMemo(
    () =>
      getMonitorTexture(
        'study-laptop',
        'AKSHT_SEC :: SOC TERMINAL',
        [
          '> whoami : aksht_rana (B.Tech CSE)',
          '> focus  : Blue Team / SIEM / Detection',
          '> stack  : Python · Wazuh · Linux · TS',
          '> active : Phishing Detector (Multi-Modal)',
          '[OK] Defensive workflow ready_',
        ],
        '#4CE89A'
      ),
    []
  );
  const exitSignTex = useMemo(() => getSignTexture('Exit to Swamp', 'Press E or Click Door', false), []);

  useEffect(() => {
    InteractionSystem.register({
      id: 'study-desk-bio',
      label: "Aksht's Study Desk",
      prompt: 'Inspect About Me',
      kind: 'dialogue',
      position: new THREE.Vector3(2.05, 0.9, -2.8),
      radius: 1.75,
      onActivate: () => { AudioManager.play('cyber-scan'); onViewAbout(); },
    });
    InteractionSystem.register({
      id: 'exit-to-swamp-door',
      label: 'Front Door',
      prompt: 'Step Outside (Swamp)',
      kind: 'scene',
      position: new THREE.Vector3(0, 1.2, 4.9),
      radius: 2.3,
      onActivate: onExitSwamp,
    });
    return () => {
      InteractionSystem.unregister('study-desk-bio');
      InteractionSystem.unregister('exit-to-swamp-door');
    };
  }, [onViewAbout, onExitSwamp]);

  return (
    <group>
      {/* ── Floor, Area Rug & Exposed Beam Ceiling (inset to prevent overlap with neighbouring rooms) ── */}
      <mesh position={[0, -0.05, 0]} receiveShadow material={floorMat}>
        <boxGeometry args={[10.76, 0.1, 10.76]} />
      </mesh>
      <mesh position={[0, 0.015, 0.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5.8, 4.8]} />
        <meshStandardMaterial map={rugTex} roughness={0.92} />
      </mesh>
      <mesh position={[0, 4.25, 0]} material={darkWoodMat}>
        <boxGeometry args={[10.76, 0.14, 10.76]} />
      </mesh>
      {[-3.2, 0, 3.2].map((z, i) => (
        <mesh key={`beam-${i}`} position={[0, 4.05, z]} material={darkWoodMat}>
          <boxGeometry args={[10.6, 0.24, 0.26]} />
        </mesh>
      ))}

      {/* ── Central Overhead Brass Chandelier + Main Warm Light (clears ceiling beam cleanly) ── */}
      <group position={[0, 3.68, 0]}>
        <mesh position={[0, 0.24, 0]} material={metalMat}>
          <cylinderGeometry args={[0.025, 0.025, 0.5, 6]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={metalMat}>
          <torusGeometry args={[0.55, 0.03, 6, 18]} />
        </mesh>
        {[0, 1.57, 3.14, 4.71].map((ang, i) => (
          <mesh key={i} position={[Math.cos(ang) * 0.55, 0.08, Math.sin(ang) * 0.55]}>
            <cylinderGeometry args={[0.055, 0.075, 0.14, 8]} />
            <meshStandardMaterial color="#FFF0BF" emissive="#FFBA52" emissiveIntensity={2.2} />
          </mesh>
        ))}
      </group>
      <pointLight position={[-0.6, 3.4, 0.4]} color="#FFC678" intensity={24} distance={16} decay={2} />

      {/* ── Three Connected Walkable Doorways with Open Hinged Doors ─ */}
      {/* North Door -> Descend to Underground Cyber Dungeon */}
      <ArchwayWall
        position={[0, 0, -5.5]}
        totalWidth={11.0}
        openingWidth={3.0}
        wallMat={wallMat}
        trimMat={darkWoodMat}
        signTitle="Cyber Dungeon"
        signSubtitle="Underground Lab ↓"
        backSignTitle="← Entrance Study"
        backSignSubtitle="Main Hall"
        darkSign
        showOpenDoor
        thresholdColor="#48C8E8"
      />
      {/* West Door -> Certificate Gallery (trimmed width avoids corner wall overlap) */}
      <ArchwayWall
        position={[-5.5, 0, 0]}
        rotationY={Math.PI / 2}
        totalWidth={10.72}
        openingWidth={3.0}
        wallMat={wallMat}
        trimMat={darkWoodMat}
        signTitle="Certificate Gallery"
        signSubtitle="Credentials"
        backSignTitle="← Entrance Study"
        backSignSubtitle="Main Hall"
        showOpenDoor
        thresholdColor="#E2B25C"
      />
      {/* East Door -> Blog Library (trimmed width avoids corner wall overlap) */}
      <ArchwayWall
        position={[5.5, 0, 0]}
        rotationY={-Math.PI / 2}
        totalWidth={10.72}
        openingWidth={3.0}
        wallMat={wallMat}
        trimMat={darkWoodMat}
        signTitle="Blog Library"
        signSubtitle="Notes & Contact"
        backSignTitle="← Entrance Study"
        backSignSubtitle="Main Hall"
        showOpenDoor
        thresholdColor="#E2B25C"
      />

      {/* South Entrance Wall (Front Exit Door + Two Glowing Frosted Windows) */}
      <ArchwayWall
        position={[0, 0, 5.5]}
        totalWidth={11.0}
        openingWidth={2.4}
        openingHeight={3.1}
        wallMat={wallMat}
        trimMat={darkWoodMat}
        signTitle="Exit"
        signSide={-1}
      />
      {/* Interactive Double Oak Exit Door */}
      <group
        position={[0, 1.55, 5.38]}
        onClick={(e) => { e.stopPropagation(); onExitSwamp(); }}
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = ''; }}
      >
        <mesh material={darkWoodMat} castShadow>
          <boxGeometry args={[2.2, 3.0, 0.14]} />
        </mesh>
        <mesh position={[-0.2, 0, -0.09]} material={metalMat}>
          <sphereGeometry args={[0.06, 8, 8]} />
        </mesh>
        <mesh position={[0.2, 0, -0.09]} material={metalMat}>
          <sphereGeometry args={[0.06, 8, 8]} />
        </mesh>
        <mesh position={[0, 1.12, -0.09]}>
          <boxGeometry args={[1.65, 0.42, 0.04]} />
          <meshStandardMaterial map={exitSignTex} emissive="#FFD590" emissiveMap={exitSignTex} emissiveIntensity={0.35} />
        </mesh>
      </group>
      {/* Two Grand Moonlit Bay Windows on South Wall (rotated cleanly inward toward room) */}
      {[-3.45, 3.45].map((wx, i) => (
        <group key={`s-win-${i}`} position={[wx, 2.25, 5.34]} rotation={[0, Math.PI, 0]}>
          {/* Outer Dark Oak Frame & Projecting Window Sill */}
          <mesh material={darkWoodMat} castShadow>
            <boxGeometry args={[1.88, 2.38, 0.06]} />
          </mesh>
          <mesh position={[0, -1.2, 0.08]} material={woodMat} castShadow>
            <boxGeometry args={[2.06, 0.10, 0.20]} />
          </mesh>
          {/* Luminous Moonlit Swamp Glass Pane facing into the Main Room */}
          <mesh position={[0, 0, 0.042]}>
            <planeGeometry args={[1.68, 2.18]} />
            <meshStandardMaterial
              map={windowTex}
              emissive="#64AFC2"
              emissiveMap={windowTex}
              emissiveIntensity={0.95}
              roughness={0.2}
            />
          </mesh>
          {/* Timber Mullion Bars */}
          <mesh position={[0, 0, 0.06]} material={darkWoodMat}>
            <boxGeometry args={[0.08, 2.22, 0.04]} />
          </mesh>
          <mesh position={[0, 0.22, 0.06]} material={darkWoodMat}>
            <boxGeometry args={[1.72, 0.08, 0.04]} />
          </mesh>
          <mesh position={[0, -0.45, 0.06]} material={darkWoodMat}>
            <boxGeometry args={[1.72, 0.07, 0.04]} />
          </mesh>
        </group>
      ))}

      {/* ── Stylised Portrait of Aksht (Left North Wall) ──────── */}
      <Portrait position={[-3.45, 2.05, -5.32]} onView={onViewAbout} />

      {/* ── Cybersecurity Timeline Pinboard (Right North Wall) ── */}
      <group
        position={[3.45, 2.05, -5.32]}
        onClick={(e) => { e.stopPropagation(); AudioManager.play('pinboard-snap'); onViewAbout(); }}
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = ''; }}
      >
        <mesh material={darkWoodMat} castShadow>
          <boxGeometry args={[2.4, 1.5, 0.06]} />
        </mesh>
        <mesh position={[0, 0, 0.036]}>
          <planeGeometry args={[2.22, 1.32]} />
          <meshStandardMaterial map={pinboardTex} roughness={0.85} />
        </mesh>
      </group>

      {/* ── Aksht's Personal Study Desk & Chair ────────────────── */}
      <group position={[2.6, 0, -2.8]}>
        {/* Desk Tabletop */}
        <mesh position={[0, 0.80, 0]} castShadow receiveShadow material={woodMat}>
          <boxGeometry args={[2.5, 0.09, 1.25]} />
        </mesh>
        {/* Four tapered desk legs */}
        {[[-1.12, -0.5], [1.12, -0.5], [-1.12, 0.5], [1.12, 0.5]].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.40, lz]} castShadow material={darkWoodMat}>
            <boxGeometry args={[0.09, 0.80, 0.09]} />
          </mesh>
        ))}
        {/* Desk Side Drawer Pedestal */}
        <mesh position={[-0.78, 0.42, 0]} castShadow material={darkWoodMat}>
          <boxGeometry args={[0.65, 0.68, 1.05]} />
        </mesh>

        {/* Study Chair in front (+Z side) */}
        <group position={[-0.1, 0, 0.88]} rotation={[0, -0.22, 0]}>
          <mesh position={[0, 0.46, 0]} castShadow>
            <boxGeometry args={[0.56, 0.08, 0.54]} />
            <meshStandardMaterial color="#3B2B20" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.84, 0.23]} castShadow>
            <boxGeometry args={[0.54, 0.72, 0.08]} />
            <meshStandardMaterial color="#3B2B20" roughness={0.75} />
          </mesh>
          {[[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]].map(([cx, cz], ci) => (
            <mesh key={ci} position={[cx, 0.23, cz]} material={darkWoodMat}>
              <cylinderGeometry args={[0.03, 0.025, 0.46, 6]} />
            </mesh>
          ))}
        </group>

        {/* Laptop + Wide External Monitor (Clickable for About) */}
        <group
          position={[0.05, 0.85, -0.1]}
          onClick={(e) => { e.stopPropagation(); AudioManager.play('cyber-scan'); onViewAbout(); }}
          onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { document.body.style.cursor = ''; }}
        >
          <mesh position={[0, 0.015, 0.14]} material={metalMat} castShadow>
            <boxGeometry args={[0.62, 0.028, 0.42]} />
          </mesh>
          <mesh position={[0, 0.24, -0.05]} rotation={[-0.25, 0, 0]} material={metalMat} castShadow>
            <boxGeometry args={[0.62, 0.42, 0.02]} />
          </mesh>
          <mesh position={[0, 0.24, -0.037]} rotation={[-0.25, 0, 0]}>
            <planeGeometry args={[0.58, 0.37]} />
            <meshStandardMaterial map={screenTex} emissive="#38E89A" emissiveMap={screenTex} emissiveIntensity={0.85} />
          </mesh>
          {/* Side vertical reference monitor */}
          <mesh position={[-0.65, 0.36, -0.22]} rotation={[0, 0.28, 0]} material={metalMat} castShadow>
            <boxGeometry args={[0.42, 0.62, 0.03]} />
          </mesh>
          <mesh position={[-0.65, 0.36, -0.20]} rotation={[0, 0.28, 0]}>
            <planeGeometry args={[0.38, 0.56]} />
            <meshStandardMaterial map={screenTex} emissive="#38E89A" emissiveMap={screenTex} emissiveIntensity={0.6} />
          </mesh>
        </group>

        {/* Stacked Books, Notebook & Coffee Mug */}
        <mesh position={[-0.88, 0.89, 0.1]} rotation={[0, 0.15, 0]} castShadow>
          <boxGeometry args={[0.26, 0.06, 0.34]} />
          <meshStandardMaterial color="#7C342B" roughness={0.85} />
        </mesh>
        <mesh position={[-0.86, 0.94, 0.11]} rotation={[0, -0.08, 0]} castShadow>
          <boxGeometry args={[0.24, 0.05, 0.31]} />
          <meshStandardMaterial color="#2E5470" roughness={0.85} />
        </mesh>
        <mesh position={[0.42, 0.91, 0.26]} castShadow>
          <cylinderGeometry args={[0.05, 0.045, 0.11, 10]} />
          <meshStandardMaterial color="#D8CFC0" roughness={0.5} />
        </mesh>
        {/* Desk Clock */}
        <group position={[0.64, 0.96, -0.36]} rotation={[0, -0.4, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={metalMat}>
            <cylinderGeometry args={[0.11, 0.11, 0.05, 16]} />
          </mesh>
          <mesh position={[0, 0, 0.03]}>
            <circleGeometry args={[0.09, 16]} />
            <meshStandardMaterial color="#EFE6CC" />
          </mesh>
        </group>
      </group>

      {/* Interactive Glowing Frog Lamp on Right Corner of Desk */}
      <FrogLamp position={[3.68, 0.85, -2.35]} />

      {/* ── Bookshelf (flush against West Wall north of Certificate doorway) & Reading Chair ── */}
      <StockedBookshelf
        position={[-5.18, 0, -3.45]}
        rotationY={Math.PI / 2}
        width={2.15}
        woodMat={woodMat}
        seed={4}
        onSelectBook={onSelectPost ? (idx) => {
          AudioManager.play('book-open');
          onSelectPost(posts[idx % posts.length].id);
        } : undefined}
      />

      <group position={[-3.2, 0, 2.4]} rotation={[0, 0.65, 0]}>
        <mesh position={[0, 0.38, 0]} castShadow>
          <boxGeometry args={[0.95, 0.34, 0.88]} />
          <meshStandardMaterial color="#344E41" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.78, -0.34]} castShadow>
          <boxGeometry args={[0.95, 0.72, 0.22]} />
          <meshStandardMaterial color="#2D4539" roughness={0.85} />
        </mesh>
        <mesh position={[-0.4, 0.56, 0]} castShadow>
          <boxGeometry args={[0.16, 0.34, 0.86]} />
          <meshStandardMaterial color="#2D4539" roughness={0.85} />
        </mesh>
        <mesh position={[0.4, 0.56, 0]} castShadow>
          <boxGeometry args={[0.16, 0.34, 0.86]} />
          <meshStandardMaterial color="#2D4539" roughness={0.85} />
        </mesh>
      </group>

      {/* Wall Sconces positioned cleanly away from doorway jambs (z=1.5) & wall frames (z=3.85) */}
      <WallSconce position={[-5.33, 2.35, 2.15]} rotationY={Math.PI / 2} />
      <WallSconce position={[5.33, 2.35, 2.15]} rotationY={-Math.PI / 2} />

      {/* Featured Real Certificate Pictures Showcased on Study Walls (zero sconce overlap!) */}
      {[
        { certId: certificates[0]?.id ?? 'ceh', pos: [5.33, 2.15, -3.55] as [number, number, number], rotY: -Math.PI / 2 },
        { certId: certificates[5]?.id ?? 'thm-soc-l1', pos: [5.33, 2.15, 3.85] as [number, number, number], rotY: -Math.PI / 2 },
        { certId: certificates[1]?.id ?? 'letsdefend-blue', pos: [-5.33, 2.15, 3.85] as [number, number, number], rotY: Math.PI / 2 },
      ].map((fc) => {
        const tex = certTextures[fc.certId];
        if (!tex) return null;
        return (
          <group
            key={`study-cert-${fc.certId}`}
            position={fc.pos}
            rotation={[0, fc.rotY, 0]}
            onClick={(e) => {
              e.stopPropagation();
              AudioManager.play('cert-chime');
              onSelectCertificate?.(fc.certId);
            }}
            onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { document.body.style.cursor = ''; }}
          >
            <mesh material={darkWoodMat} castShadow>
              <boxGeometry args={[1.54, 1.12, 0.06]} />
            </mesh>
            <mesh position={[0, 0, 0.025]} material={goldMat}>
              <boxGeometry args={[1.42, 1.0, 0.025]} />
            </mesh>
            <mesh position={[0, 0, 0.042]}>
              <planeGeometry args={[1.34, 0.92]} />
              <meshStandardMaterial
                key={tex.uuid}
                map={tex}
                color="#FFFFFF"
                emissive="#FFFFFF"
                emissiveMap={tex}
                emissiveIntensity={0.26}
                roughness={0.55}
              />
            </mesh>
            <mesh position={[0, 0.64, 0.1]}>
              <boxGeometry args={[0.56, 0.03, 0.04]} />
              <meshStandardMaterial color="#FFE3A2" emissive="#FFBE55" emissiveIntensity={1.6} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

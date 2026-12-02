import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import Scientist from '../characters/Scientist';
import { InteractionSystem } from '../systems/InteractionSystem';
import { AudioManager } from '../../audio/proceduralAudio';
import { LAB_FLOOR_Y } from '../systems/floorPlan';
import {
  createLabSurfaceMaterial,
  createGlassMaterial,
  createMetalMaterial,
  createStoneMaterial,
} from '../materials/materials';
import { getMonitorTexture, getSignTexture } from '../materials/proceduralTextures';
import { projects } from '../../content/projects';

interface LaboratoryRoomProps {
  onSelectProject: (id: string) => void;
}

const FY = LAB_FLOOR_Y; // -4.2m underground

// 3 clearly separated, unobstructed Cyber Dungeon project bays
const STATION_LAYOUT: { pos: [number, number, number]; rotY: number }[] = [
  { pos: [-4.45, FY, -18.2], rotY: 0.48 },   // Phishing Detector (Left Dungeon Bay)
  { pos: [4.45,  FY, -18.2], rotY: -0.48 },  // Wazuh Home Lab (Right Dungeon Bay)
  { pos: [3.85,  FY, -22.8], rotY: -0.32 },  // Aksht Security Portfolio (North-Right Bay)
];

export default function LaboratoryRoom({ onSelectProject }: LaboratoryRoomProps) {
  const dungeonWallMat = useMemo(() => {
    const m = createStoneMaterial(4, 2);
    m.color.set('#30434C');
    m.roughness = 0.85;
    return m;
  }, []);
  const dungeonFloorMat = useMemo(() => {
    const m = createStoneMaterial(5, 5);
    m.color.set('#22313A');
    m.roughness = 0.58;
    m.metalness = 0.25;
    return m;
  }, []);
  const benchMat = useMemo(() => createLabSurfaceMaterial(), []);
  const metalMat = useMemo(() => createMetalMaterial(false), []);
  const ironMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#273138', roughness: 0.45, metalness: 0.82 }), []);
  const glassMat = useMemo(() => createGlassMaterial(), []);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [phishingImgTex, setPhishingImgTex] = useState<THREE.Texture | null>(null);
  const holoCoreRef = useRef<THREE.Mesh>(null);
  const holoRingRef = useRef<THREE.Mesh>(null);
  const beaconRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    let active = true;
    new THREE.TextureLoader().load('/phishing-detector.png', (tex) => {
      if (!active) return;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      setPhishingImgTex(tex);
    });
    return () => { active = false; };
  }, []);

  const wallMonitors = useMemo(
    () => [
      {
        x: -4.4,
        projId: 'phishing-detector',
        tex: getMonitorTexture(
          'lab-phishing',
          'PHISHING DETECTOR :: MULTI-MODAL',
          [
            '[URL]   Domain entropy & rules   [OK]',
            '[EMAIL] .eml header SPF/DKIM     [OK]',
            '[PCAP]  Traffic anomaly trace    [OK]',
            '[MEDIA] Audio/Video deepfake     [ML]',
          ],
          '#3CE8A0',
          '#081B18'
        ),
        glow: '#3CE8A0',
      },
      {
        x: -1.5,
        projId: 'wazuh-home-lab',
        tex: getMonitorTexture(
          'lab-siem',
          'WAZUH SIEM :: SOC OPERATIONS',
          [
            'AGENTS ONLINE: Linux-Lab-01 / 02',
            'RULESET      : Threat Correlation',
            'LAST TRIAGE  : Auth brute alert [LOW]',
            'INGEST       : Active Event Stream',
          ],
          '#48C8F0',
          '#081620'
        ),
        glow: '#48C8F0',
      },
      {
        x: 1.5,
        projId: 'phishing-detector',
        tex: getMonitorTexture(
          'lab-net',
          'NETWORK PACKET INSPECTOR',
          [
            'SRC 10.0.14.22 -> DNS QUERY SUSPECT',
            'TLS FINGERPRINT CHECK : VERIFIED',
            'PAYLOAD HASH AUDIT    : CLEAN',
            'DETECTION LATENCY     : 14ms',
          ],
          '#56E8D8',
          '#071B1E'
        ),
        glow: '#56E8D8',
      },
      {
        x: 4.4,
        projId: 'aksht-portfolio',
        tex: getMonitorTexture(
          'lab-port',
          'PORTFOLIO SYSTEM MONITOR',
          [
            'RENDERER : Three.js Procedural R3F',
            'SHADERS  : Custom GLSL Water + Sky',
            'MODULES  : Cyber Dungeon + 4 Rooms',
            'STATUS   : SECURE & EXPLORABLE',
          ],
          '#F0B85A',
          '#181209'
        ),
        glow: '#F0B85A',
      },
    ],
    []
  );

  const projSignTex = useMemo(
    () => projects.map((p) => getSignTexture(p.title, p.category, true)),
    []
  );
  const stairsSignTex = useMemo(() => getSignTexture('▲ Entrance Study', 'Ascend Stairs', true), []);

  useEffect(() => {
    projects.forEach((proj, i) => {
      const slot = STATION_LAYOUT[i % STATION_LAYOUT.length];
      InteractionSystem.register({
        id: `project-${proj.id}`,
        label: proj.title,
        prompt: 'Inspect Project',
        kind: 'project',
        targetId: proj.id,
        position: new THREE.Vector3(slot.pos[0], slot.pos[1] + 1.1, slot.pos[2]),
        radius: 2.5,
        onActivate: () => { AudioManager.play('cyber-scan'); onSelectProject(proj.id); },
      });
    });
    return () => {
      projects.forEach((proj) => InteractionSystem.unregister(`project-${proj.id}`));
    };
  }, [onSelectProject]);

  useFrame((_, delta) => {
    if (holoCoreRef.current) {
      holoCoreRef.current.rotation.y += delta * 0.7;
      holoCoreRef.current.rotation.x += delta * 0.35;
    }
    if (holoRingRef.current) {
      holoRingRef.current.rotation.z -= delta * 0.9;
    }
    if (beaconRef.current) {
      beaconRef.current.rotation.y += delta * 0.65;
    }
  });

  // 14 steps descending from Study North Archway (z=-5.5, y=0) down to Dungeon Floor (z=-12.5, y=-4.2)
  const stairs = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        z: -5.75 - i * 0.5,
        y: -0.15 - i * 0.3,
      })),
    []
  );

  return (
    <group>
      {/* ═══════════════════════════════════════════════════════════
          1. ENCLOSED UNDERGROUND STONE & NEON DESCENT STAIRWELL
         ═══════════════════════════════════════════════════════════ */}
      <group>
        {stairs.map((st, i) => (
          <group key={`step-${i}`} position={[0, st.y, st.z]}>
            <mesh material={dungeonFloorMat} receiveShadow castShadow>
              <boxGeometry args={[3.1, 0.32, 0.54]} />
            </mesh>
            {/* Cyan edge strip on tread lip */}
            <mesh position={[0, 0.165, 0.23]}>
              <boxGeometry args={[2.8, 0.025, 0.04]} />
              <meshStandardMaterial color="#5CF0FF" emissive="#24BBE8" emissiveIntensity={1.5} />
            </mesh>
          </group>
        ))}

        {/* Sloped Stairwell Stone Side Walls (contained strictly behind Study North wall z=-5.62) */}
        <mesh position={[-1.68, -0.85, -9.25]} rotation={[-0.54, 0, 0]} material={dungeonWallMat} receiveShadow>
          <boxGeometry args={[0.28, 3.4, 7.2]} />
        </mesh>
        <mesh position={[1.68, -0.85, -9.25]} rotation={[-0.54, 0, 0]} material={dungeonWallMat} receiveShadow>
          <boxGeometry args={[0.28, 3.4, 7.2]} />
        </mesh>
        {/* Sloped Dungeon Overhead Roof */}
        <mesh position={[0, 1.05, -9.25]} rotation={[-0.54, 0, 0]} material={dungeonWallMat}>
          <boxGeometry args={[3.6, 0.24, 7.2]} />
        </mesh>
        {/* Glowing Cyber Handrails */}
        {[-1.44, 1.44].map((rx, ri) => (
          <mesh key={`rail-${ri}`} position={[rx, -1.05, -9.1]} rotation={[Math.PI / 2 - 0.54, 0, 0]}>
            <cylinderGeometry args={[0.032, 0.032, 8.2, 8]} />
            <meshStandardMaterial color="#48D8FF" emissive="#22A8D8" emissiveIntensity={1.2} />
          </mesh>
        ))}
        <pointLight position={[0, -0.6, -9.0]} color="#4CD6FF" intensity={20} distance={14} decay={2} />
      </group>

      {/* ═══════════════════════════════════════════════════════════
          2. UNDERGROUND CYBER DUNGEON CHAMBER (FLOOR Y = -4.2)
             Zero horizontal/vertical overlap with ground floor!
         ═══════════════════════════════════════════════════════════ */}
      {/* Basalt Stone Floor & Underground Vault Ceiling (ceiling y = -0.18 sits under ground floor!) */}
      <mesh position={[0, FY - 0.06, -19.65]} receiveShadow material={dungeonFloorMat}>
        <boxGeometry args={[14.8, 0.12, 14.4]} />
      </mesh>
      <mesh position={[0, -0.18, -19.65]} material={benchMat}>
        <boxGeometry args={[14.8, 0.16, 14.4]} />
      </mesh>

      {/* Underground Stone Perimeter Walls */}
      <mesh position={[0, FY + 2.0, -26.8]} receiveShadow material={dungeonWallMat}>
        <boxGeometry args={[14.8, 4.15, 0.28]} />
      </mesh>
      <mesh position={[-7.35, FY + 2.0, -19.65]} receiveShadow material={dungeonWallMat}>
        <boxGeometry args={[0.28, 4.15, 14.4]} />
      </mesh>
      <mesh position={[7.35, FY + 2.0, -19.65]} receiveShadow material={dungeonWallMat}>
        <boxGeometry args={[0.28, 4.15, 14.4]} />
      </mesh>
      {/* South Dungeon Wall flanking Staircase Entrance Portal (z = -12.5) */}
      <mesh position={[-4.5, FY + 2.0, -12.55]} receiveShadow material={dungeonWallMat}>
        <boxGeometry args={[5.9, 4.15, 0.28]} />
      </mesh>
      <mesh position={[4.5, FY + 2.0, -12.55]} receiveShadow material={dungeonWallMat}>
        <boxGeometry args={[5.9, 4.15, 0.28]} />
      </mesh>
      <mesh position={[0, FY + 3.55, -12.55]} material={dungeonWallMat}>
        <boxGeometry args={[3.2, 1.05, 0.28]} />
      </mesh>
      {/* Return Sign above Staircase Exit (positioned cleanly below vault arch beam) */}
      <mesh position={[0, FY + 3.22, -12.72]} rotation={[0, Math.PI, 0]}>
        <boxGeometry args={[2.2, 0.48, 0.05]} />
        <meshStandardMaterial map={stairsSignTex} emissive="#48D8FF" emissiveMap={stairsSignTex} emissiveIntensity={0.45} />
      </mesh>

      {/* Gothic-Cyber Stone Buttress Arches & Overhead Neon-Lit Ribs */}
      {[-14.8, -18.2, -21.6, -25.0].map((az, idx) => (
        <group key={`arch-${idx}`} position={[0, FY, az]}>
          {/* Left & Right Stone Columns */}
          <mesh position={[-6.9, 2.0, 0]} material={dungeonWallMat} castShadow>
            <boxGeometry args={[0.62, 4.0, 0.56]} />
          </mesh>
          <mesh position={[6.9, 2.0, 0]} material={dungeonWallMat} castShadow>
            <boxGeometry args={[0.62, 4.0, 0.56]} />
          </mesh>
          {/* Heavy Vault Cross-Beam + Under-Glow Circuit Rail */}
          <mesh position={[0, 3.85, 0]} material={dungeonWallMat}>
            <boxGeometry args={[14.2, 0.34, 0.54]} />
          </mesh>
          <mesh position={[0, 3.65, 0]}>
            <boxGeometry args={[11.6, 0.045, 0.09]} />
            <meshStandardMaterial color={idx % 2 === 0 ? '#5CF0FF' : '#3CE89E'} emissive={idx % 2 === 0 ? '#28BFE8' : '#1FC47E'} emissiveIntensity={1.65} />
          </mesh>
          {/* Hanging Dungeon Chain Lanterns */}
          {[-4.2, 4.2].map((lx, li) => (
            <group key={`chain-${li}`} position={[lx, 3.4, 0]}>
              <mesh position={[0, 0.2, 0]} material={ironMat}>
                <cylinderGeometry args={[0.02, 0.02, 0.45, 6]} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.14, 0]} />
                <meshStandardMaterial color="#68FFEE" emissive="#22D4C0" emissiveIntensity={2.0} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Moody Underground Dungeon Lighting */}
      <pointLight position={[0, FY + 3.4, -19.8]} color="#68E0F4" intensity={46} distance={24} decay={2} castShadow />
      <pointLight position={[0, FY + 2.8, -24.5]} color="#4AF0A8" intensity={26} distance={16} decay={2} />
      <pointLight position={[0, FY + 2.6, -13.5]} color="#48CEFF" intensity={22} distance={13} decay={2} />

      {/* Floor Recessed Glowing Cyber Circuit Channels */}
      {[-3.2, -0.4, 0.4, 3.2].map((cx, i) => (
        <mesh key={`trench-${i}`} position={[cx, FY + 0.014, -20.8]} rotation={[0, i % 2 === 0 ? 0.12 : -0.12, 0]}>
          <boxGeometry args={[0.06, 0.012, 6.4]} />
          <meshStandardMaterial color="#3EE8D8" emissive="#1FB8A8" emissiveIntensity={1.35} />
        </mesh>
      ))}
      <mesh position={[0, FY + 0.014, -16.8]}>
        <boxGeometry args={[0.1, 0.012, 7.6]} />
        <meshStandardMaterial color="#48C8FF" emissive="#20A8E8" emissiveIntensity={1.15} />
      </mesh>

      {/* Twin Prison-Bar Iron Server Cages Flanking Dungeon Sides */}
      {[-6.55, 6.55].map((rx, ri) => (
        <group key={`cage-${ri}`} position={[rx, FY, -20.8]} rotation={[0, ri === 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <mesh position={[0, 1.4, -0.1]} material={benchMat} castShadow receiveShadow>
            <boxGeometry args={[4.2, 2.8, 0.85]} />
          </mesh>
          <mesh position={[0, 1.4, 0.34]} material={glassMat}>
            <boxGeometry args={[3.9, 2.5, 0.04]} />
          </mesh>
          {/* Vertical Iron Dungeon Bars Across the Server Rack */}
          {[-1.7, -1.02, -0.34, 0.34, 1.02, 1.7].map((bx, bi) => (
            <mesh key={`bar-${bi}`} position={[bx, 1.4, 0.44]} material={ironMat} castShadow>
              <cylinderGeometry args={[0.032, 0.032, 2.75, 8]} />
            </mesh>
          ))}
          {[-1.1, 0, 1.1].map((bx, bi) =>
            [0.6, 1.05, 1.5, 1.95, 2.35].map((by, row) => (
              <mesh key={`led-${bi}-${row}`} position={[bx, by, 0.32]}>
                <boxGeometry args={[0.82, 0.06, 0.02]} />
                <meshStandardMaterial
                  color={row % 2 === 0 ? '#40F0A8' : '#38C8FF'}
                  emissive={row % 2 === 0 ? '#20D088' : '#28B0EE'}
                  emissiveIntensity={1.65}
                />
              </mesh>
            ))
          )}
        </group>
      ))}

      {/* Far North Dungeon Stone Workbench & 4 Telemetry Monitors */}
      <mesh position={[0, FY + 0.88, -26.0]} material={benchMat} castShadow receiveShadow>
        <boxGeometry args={[12.8, 0.1, 1.2]} />
      </mesh>
      {wallMonitors.map((m, i) => (
        <group
          key={`wmon-${i}`}
          position={[m.x, FY + 2.28, -26.58]}
          onClick={(e) => { e.stopPropagation(); AudioManager.play('cyber-scan'); onSelectProject(m.projId); }}
          onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { document.body.style.cursor = ''; }}
        >
          <mesh material={ironMat} castShadow>
            <boxGeometry args={[2.55, 1.48, 0.08]} />
          </mesh>
          <mesh position={[0, 0, 0.048]}>
            <planeGeometry args={[2.4, 1.34]} />
            <meshStandardMaterial map={m.tex} emissive={m.glow} emissiveMap={m.tex} emissiveIntensity={0.88} />
          </mesh>
        </group>
      ))}

      {/* Central Holographic Containment Reactor */}
      <group
        position={[0, FY, -21.2]}
        onClick={(e) => { e.stopPropagation(); AudioManager.play('cyber-scan'); onSelectProject('phishing-detector'); }}
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = ''; }}
      >
        <mesh position={[0, 0.48, 0]} material={dungeonWallMat} castShadow receiveShadow>
          <cylinderGeometry args={[1.08, 1.22, 0.96, 8]} />
        </mesh>
        <mesh position={[0, 1.52, 0]} material={glassMat}>
          <cylinderGeometry args={[0.64, 0.64, 1.15, 18]} />
        </mesh>
        <mesh position={[0, 0.98, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.68, 0.035, 8, 24]} />
          <meshStandardMaterial color="#58F0FF" emissive="#32D4EA" emissiveIntensity={1.85} />
        </mesh>
        <mesh position={[0, 2.1, 0]} material={ironMat}>
          <cylinderGeometry args={[0.72, 0.68, 0.12, 8]} />
        </mesh>
        <mesh ref={holoCoreRef} position={[0, 1.52, 0]}>
          <icosahedronGeometry args={[0.26, 0]} />
          <meshStandardMaterial color="#44FFCC" emissive="#22E8AA" emissiveIntensity={2.1} wireframe />
        </mesh>
        <mesh ref={holoRingRef} position={[0, 1.52, 0]} rotation={[0.5, 0, 0]}>
          <torusGeometry args={[0.42, 0.02, 6, 24]} />
          <meshStandardMaterial color="#48D4FF" emissive="#28B8EE" emissiveIntensity={1.9} />
        </mesh>
      </group>

      {/* ── 3 Separated Cyber Dungeon Project Bays (Click Opens Exact Project) ── */}
      {projects.map((proj, i) => {
        const slot = STATION_LAYOUT[i % STATION_LAYOUT.length];
        const isHovered = hoveredId === proj.id;
        const accent = i === 0 ? '#3CE8A0' : i === 1 ? '#48C8F0' : '#F0B85A';

        return (
          <group
            key={proj.id}
            position={slot.pos}
            rotation={[0, slot.rotY, 0]}
            scale={isHovered ? 1.04 : 1}
          >
            <mesh
              position={[0, 1.1, 0]}
              onClick={(e) => { e.stopPropagation(); AudioManager.play('cyber-scan'); onSelectProject(proj.id); }}
              onPointerOver={(e) => { e.stopPropagation(); setHoveredId(proj.id); document.body.style.cursor = 'pointer'; }}
              onPointerOut={() => { setHoveredId(null); document.body.style.cursor = ''; }}
            >
              <boxGeometry args={[1.9, 2.3, 1.65]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>

            {/* Glowing Dungeon Floor Rune Ring */}
            <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[1.05, 1.18, 24]} />
              <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={isHovered ? 2.4 : 1.2} />
            </mesh>

            {/* Carved Obsidian-Steel Console Pedestal */}
            <mesh position={[0, 0.48, 0]} material={dungeonWallMat} castShadow receiveShadow>
              <boxGeometry args={[1.45, 0.96, 1.1]} />
            </mesh>
            <mesh position={[0, 0.98, 0]} material={ironMat} castShadow>
              <boxGeometry args={[1.55, 0.06, 1.18]} />
            </mesh>

            {proj.labObject === 'monitor' && (
              <group position={[0, 1.42, 0]}>
                <mesh material={ironMat} castShadow>
                  <boxGeometry args={[1.25, 0.76, 0.06]} />
                </mesh>
                <mesh position={[0, 0, 0.036]}>
                  <planeGeometry args={[1.16, 0.66]} />
                  <meshStandardMaterial
                    map={phishingImgTex ?? wallMonitors[0].tex}
                    emissive="#8CECC0"
                    emissiveMap={phishingImgTex ?? wallMonitors[0].tex}
                    emissiveIntensity={0.65}
                  />
                </mesh>
                <mesh position={[0.48, -0.26, 0.28]} material={glassMat}>
                  <cylinderGeometry args={[0.12, 0.12, 0.36, 12]} />
                </mesh>
              </group>
            )}

            {proj.labObject === 'machine' && (
              <group position={[0, 1.48, 0]}>
                <mesh material={ironMat} castShadow>
                  <boxGeometry args={[0.95, 0.95, 0.65]} />
                </mesh>
                <mesh position={[0, 0.12, 0.34]}>
                  <planeGeometry args={[0.82, 0.5]} />
                  <meshStandardMaterial
                    map={wallMonitors[1].tex}
                    emissive="#48C8F0"
                    emissiveMap={wallMonitors[1].tex}
                    emissiveIntensity={1.0}
                  />
                </mesh>
                {[-0.25, 0, 0.25].map((lx, li) => (
                  <mesh key={li} position={[lx, -0.28, 0.34]}>
                    <sphereGeometry args={[0.04, 6, 6]} />
                    <meshStandardMaterial color="#40FF88" emissive="#20EE66" emissiveIntensity={2.0} />
                  </mesh>
                ))}
              </group>
            )}

            {proj.labObject === 'terminal' && (
              <group position={[0, 1.38, 0]}>
                <mesh position={[0, 0.1, -0.22]} material={ironMat} castShadow>
                  <boxGeometry args={[1.18, 0.70, 0.06]} />
                </mesh>
                <mesh position={[0, 0.1, -0.18]}>
                  <planeGeometry args={[1.08, 0.62]} />
                  <meshStandardMaterial
                    map={wallMonitors[3].tex}
                    emissive="#F0B85A"
                    emissiveMap={wallMonitors[3].tex}
                    emissiveIntensity={0.95}
                  />
                </mesh>
                <mesh ref={beaconRef} position={[0, 0.2, 0.28]}>
                  <coneGeometry args={[0.19, 0.28, 4]} />
                  <meshStandardMaterial color="#6CE8D8" emissive="#42D8C8" emissiveIntensity={1.85} wireframe />
                </mesh>
              </group>
            )}

            <mesh position={[0, 0.60, 0.58]}>
              <boxGeometry args={[1.38, 0.36, 0.04]} />
              <meshStandardMaterial
                map={projSignTex[i]}
                emissive="#FFFFFF"
                emissiveMap={projSignTex[i]}
                emissiveIntensity={0.45}
              />
            </mesh>
          </group>
        );
      })}

      {/* ── Dr. Cyber · Lab Researcher at y = -4.2 ─────────────── */}
      <Scientist position={[-2.4, FY, -21.9]} onSelectProject={onSelectProject} />
    </group>
  );
}

import { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

import { SceneTransition, SceneName } from '../world/systems/SceneTransition';
import { InteractionSystem } from '../world/systems/InteractionSystem';
import { PerformanceManager, QualitySettings } from '../world/systems/PerformanceManager';
import { AudioManager } from '../audio/proceduralAudio';
import { certificates } from '../content/certificates';
import { projects } from '../content/projects';
import { posts } from '../content/posts';
import { preloadCertificateTextures } from '../world/materials/certificateTextures';

import SwampScene from '../world/scenes/SwampScene';
import HouseInterior from '../world/scenes/HouseInterior';
import PlayerAvatar from '../world/characters/Player';

import DesktopControls from '../world/controls/DesktopControls';
import MobileControls from '../world/controls/MobileControls';

import HUD from '../interface/HUD';
import DialoguePanel from '../interface/DialoguePanel';
import AboutPanel from '../interface/AboutPanel';
import CertificatePanel from '../interface/CertificatePanel';
import ProjectPanel from '../interface/ProjectPanel';
import BlogPanel from '../interface/BlogPanel';
import ContactPanel from '../interface/ContactPanel';
import SettingsPanel from '../interface/SettingsPanel';
import NavigationFallback from '../interface/NavigationFallback';

type PanelType = 'about' | 'certificates' | 'projects' | 'blog' | 'contact' | 'settings' | 'nav' | null;

interface WorldCanvasProps {
  onFallback?: () => void;
}

function detectMobile() {
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || window.innerWidth < 768;
}

function hasWebGL(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
  } catch {
    return false;
  }
}

/** Cinematic slow-orbit preview camera framing the entire 2.5-story mansion + responsive mouse parallax */
function LandingShowcaseCamera({ isMobile }: { isMobile: boolean }) {
  const { camera } = useThree();
  const baseTarget = useRef(new THREE.Vector3(0, -1.5, -5.5));
  const desiredPos = useRef(new THREE.Vector3());
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      mouse.current.y = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 0.18;
    const x = Math.sin(t) * (isMobile ? 2.8 : 4.2) + mouse.current.x * 2.8;
    const y = (isMobile ? 5.6 : 5.1) + Math.sin(t * 1.3) * 0.3 - mouse.current.y * 1.2;
    const z = (isMobile ? 33.5 : 26.8) + Math.cos(t * 0.65) * 1.2;
    desiredPos.current.set(x, y, z);
    camera.position.lerp(desiredPos.current, 0.08);
    camera.lookAt(
      baseTarget.current.x + mouse.current.x * 1.1,
      baseTarget.current.y - mouse.current.y * 0.85,
      baseTarget.current.z
    );
  });

  return null;
}

export default function WorldCanvas({ onFallback }: WorldCanvasProps) {
  const playerGroupRef = useRef<THREE.Group>(null);
  const isMovingRef = useRef(false);
  const isRunningRef = useRef(false);

  const [scene, setScene] = useState<SceneName>('swamp');
  const [transitioning, setTransitioning] = useState(false);
  const [teleportToken, setTeleportToken] = useState(0);
  const [panel, setPanel] = useState<PanelType>(null);
  const [panelId, setPanelId] = useState<string | undefined>();
  const [isMobile, setIsMobile] = useState(detectMobile);
  const [webglSupported] = useState(hasWebGL);
  const [started, setStarted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [qs, setQs] = useState<QualitySettings>(PerformanceManager.settings);

  useEffect(() => {
    const onResize = () => setIsMobile(detectMobile());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    preloadCertificateTextures();
    return PerformanceManager.subscribe(setQs);
  }, []);

  useEffect(() => {
    return SceneTransition.subscribe((s, t, tok) => {
      setScene(s);
      setTransitioning(t);
      setTeleportToken(tok);
      AudioManager.setEnvironment(s);
    });
  }, []);

  const openPanel = useCallback((type: PanelType, id?: string) => {
    AudioManager.play('ui-open');
    setPanelId(id);
    setPanel(type);
  }, []);

  const closePanel = useCallback(() => {
    AudioManager.play('ui-close');
    setPanel(null);
    setPanelId(undefined);
  }, []);

  const handleNav = useCallback((section: string) => {
    const map: Record<string, PanelType> = {
      About: 'about',
      Certificates: 'certificates',
      Projects: 'projects',
      Blog: 'blog',
      Contact: 'contact',
    };
    openPanel(map[section] ?? null);
  }, [openPanel]);

  const handleEnterHouse = useCallback(() => {
    AudioManager.play('door-creak');
    SceneTransition.transition('entrance');
  }, []);

  const handleExitHouse = useCallback(() => {
    AudioManager.play('door-creak');
    SceneTransition.transition('swamp');
  }, []);

  const handleStart = (targetRoom?: Exclude<SceneName, 'swamp'>) => {
    AudioManager.init();
    AudioManager.startAmbience();
    setStarted(true);
    if (targetRoom) {
      setTimeout(() => {
        AudioManager.play('door-creak');
        SceneTransition.transition(targetRoom);
      }, 120);
    }
  };

  if (!webglSupported) {
    return (
      <div className="world-loading">
        <div className="world-landing-card">
          <div className="world-badge">2D FALLBACK MODE</div>
          <h1 className="world-title">The House of Aksht</h1>
          <p className="world-subtitle">WebGL is unavailable on this browser. Switch to the interactive 2D portfolio view.</p>
          <button className="world-start-btn" onClick={onFallback} autoFocus>
            Open Interactive Portfolio
          </button>
        </div>
      </div>
    );
  }

  const controlsDisabled = panel !== null || !started;

  return (
    <div className="world-root">
      <div className={`scene-fade ${transitioning ? 'active' : ''}`} aria-hidden="true" />

      {/* Live 3D World runs immediately behind the landing screen and during exploration */}
      <Canvas
        gl={{
          antialias: qs.antialias,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.32,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        dpr={qs.dpr}
        shadows={qs.shadowMap}
        performance={{ min: 0.5 }}
        camera={{ fov: 58, near: 0.1, far: 160, position: [0, 5.1, 27.0] }}
        style={{ background: '#0B1915' }}
      >
        <Suspense fallback={null}>
          {!started ? (
            <LandingShowcaseCamera isMobile={isMobile} />
          ) : (
            <>
              <group ref={playerGroupRef} position={[0, 0.25, 11.4]} rotation={[0, Math.PI, 0]}>
                <PlayerAvatar
                  isMovingRef={isMovingRef}
                  isRunningRef={isRunningRef}
                  reducedMotion={reducedMotion}
                />
              </group>

              {!isMobile ? (
                <DesktopControls
                  playerRef={playerGroupRef}
                  isMovingRef={isMovingRef}
                  isRunningRef={isRunningRef}
                  scene={scene}
                  teleportToken={teleportToken}
                  onInteract={() => InteractionSystem.activate()}
                  onPause={() => openPanel('settings')}
                  enabled={!controlsDisabled}
                  reducedMotion={reducedMotion}
                />
              ) : (
                <MobileControls
                  playerRef={playerGroupRef}
                  isMovingRef={isMovingRef}
                  isRunningRef={isRunningRef}
                  scene={scene}
                  teleportToken={teleportToken}
                  enabled={!controlsDisabled}
                />
              )}
            </>
          )}

          {scene === 'swamp' ? (
            <SwampScene onDoorClick={handleEnterHouse} qualityLevel={qs.level} />
          ) : (
            <HouseInterior
              onViewAbout={() => openPanel('about')}
              onSelectCertificate={(id) => openPanel('certificates', id)}
              onSelectProject={(id) => openPanel('projects', id)}
              onSelectPost={(id) => openPanel('blog', id)}
              onContact={() => openPanel('contact')}
              onExitSwamp={handleExitHouse}
            />
          )}
        </Suspense>
      </Canvas>

      {/* Atmospheric Frosted Glass Landing Hero over Live 3D Swamp & Mansion */}
      {!started && (
        <div className="world-landing-overlay">
          <div className="world-landing-card">
            <div className="world-badge">
              <span className="world-badge-dot" aria-hidden="true" />
              <span>LIVE 3D PORTFOLIO · CYBERSECURITY &amp; BLUE TEAM</span>
            </div>

            <h1 className="world-title">The House of Aksht</h1>
            <p className="world-role">Aksht Rana · B.Tech CSE · Threat Detection &amp; SOC Engineering</p>
            <p className="world-subtitle">
              Cross the moonlit swamp, speak with the caretaker, and explore five connected rooms housing live projects, certificates, technical blogs, and direct contact.
            </p>

            {/* Quick-entry room preview chips */}
            <div className="world-preview-grid" role="group" aria-label="Quick room entry">
              <button type="button" className="world-preview-chip" onClick={() => handleStart('entrance')}>
                <span className="chip-icon">🏚</span>
                <span className="chip-text">
                  <strong>Personal Study</strong>
                  <small>About &amp; Frog Lamp</small>
                </span>
              </button>
              <button type="button" className="world-preview-chip" onClick={() => handleStart('certificate')}>
                <span className="chip-icon">🏅</span>
                <span className="chip-text">
                  <strong>Certificates</strong>
                  <small>{certificates.length} Verified Pics</small>
                </span>
              </button>
              <button type="button" className="world-preview-chip" onClick={() => handleStart('laboratory')}>
                <span className="chip-icon">🔬</span>
                <span className="chip-text">
                  <strong>Cyber Lab</strong>
                  <small>{projects.length} Live Projects</small>
                </span>
              </button>
              <button type="button" className="world-preview-chip" onClick={() => handleStart('archive')}>
                <span className="chip-icon">📚</span>
                <span className="chip-text">
                  <strong>Blog Library</strong>
                  <small>{posts.length} Security Books</small>
                </span>
              </button>
              <button type="button" className="world-preview-chip" onClick={() => handleStart('contact')}>
                <span className="chip-icon">🦉</span>
                <span className="chip-text">
                  <strong>Owl Contact</strong>
                  <small>Email · Phone · Links</small>
                </span>
              </button>
            </div>

            <div className="world-cta-row">
              <button className="world-start-btn" onClick={() => handleStart()} autoFocus>
                Start Exploring the Swamp →
              </button>
              <button className="world-fallback-btn" onClick={onFallback}>
                Classic 2D View
              </button>
            </div>

            <div className="world-controls-bar">
              {isMobile ? (
                <span>Touch joystick to walk · Swipe to look · Tap objects or 👆 to interact</span>
              ) : (
                <>
                  <span><kbd>WASD</kbd> Walk</span>
                  <span><kbd>Shift</kbd> Run</span>
                  <span><kbd>Drag</kbd> Look</span>
                  <span><kbd>E</kbd> / Click Objects</span>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {started && (
        <>
          <HUD
            onNavigate={handleNav}
            onSettings={() => openPanel('settings')}
            scene={scene}
            isMobile={isMobile}
            onInteract={() => InteractionSystem.activate()}
          />
          <DialoguePanel />
        </>
      )}

      {panel === 'about' && <AboutPanel onClose={closePanel} />}
      {panel === 'certificates' && <CertificatePanel initialId={panelId} onClose={closePanel} />}
      {panel === 'projects' && <ProjectPanel initialId={panelId} onClose={closePanel} />}
      {panel === 'blog' && <BlogPanel initialId={panelId} onClose={closePanel} />}
      {panel === 'contact' && <ContactPanel onClose={closePanel} />}
      {panel === 'settings' && (
        <SettingsPanel
          onClose={closePanel}
          reducedMotion={reducedMotion}
          onReducedMotion={setReducedMotion}
        />
      )}
      {panel === 'nav' && (
        <NavigationFallback
          onClose={closePanel}
          onSelect={(s) => {
            const map: Record<string, PanelType> = {
              about: 'about', certificates: 'certificates', projects: 'projects', blog: 'blog', contact: 'contact',
            };
            openPanel(map[s] ?? null);
          }}
        />
      )}
    </div>
  );
}

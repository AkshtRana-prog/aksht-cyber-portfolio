import { useState, useEffect } from 'react';
import { InteractionSystem, WorldInteraction } from '../world/systems/InteractionSystem';
import { SceneName, SceneTransition } from '../world/systems/SceneTransition';
import { DialogueManager } from '../world/systems/DialogueManager';
import { AudioManager } from '../audio/proceduralAudio';

interface HUDProps {
  onNavigate: (section: string) => void;
  onSettings: () => void;
  scene: SceneName;
  isMobile: boolean;
  onInteract: () => void;
}

const SCENE_LABELS: Record<SceneName, string> = {
  swamp: 'The Swamp',
  entrance: 'Entrance & Personal Study',
  certificate: 'Certificate Gallery',
  laboratory: 'Underground Cyber Dungeon (Lab)',
  archive: 'Blog Library',
  contact: 'Contact Conservatory',
};

const ROOM_PILLS: { id: Exclude<SceneName, 'swamp'>; label: string }[] = [
  { id: 'entrance', label: 'Study' },
  { id: 'certificate', label: 'Certificates' },
  { id: 'laboratory', label: 'Cyber Lab' },
  { id: 'archive', label: 'Library' },
  { id: 'contact', label: 'Owl Contact' },
];

export default function HUD({ onNavigate, onSettings, scene, isMobile, onInteract }: HUDProps) {
  const [activeInteraction, setActiveInteraction] = useState<WorldInteraction | null>(null);
  const [dialogueOpen, setDialogueOpen] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [pointerLocked, setPointerLocked] = useState(false);

  useEffect(() => {
    return InteractionSystem.subscribe(setActiveInteraction);
  }, []);

  useEffect(() => {
    return DialogueManager.subscribe((s) => setDialogueOpen(s.open));
  }, []);

  useEffect(() => {
    const onLock = (e: Event) => {
      const detail = (e as CustomEvent<{ locked: boolean }>).detail;
      setPointerLocked(Boolean(detail?.locked));
    };
    window.addEventListener('world-pointerlock-change', onLock);
    return () => window.removeEventListener('world-pointerlock-change', onLock);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyH') setShowHelp((v) => !v);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const isInside = scene !== 'swamp';

  return (
    <>
      {/* ── Interaction prompt (hidden while DialoguePanel is open so nothing overlaps) ── */}
      {activeInteraction && !dialogueOpen && (
        <button
          type="button"
          className="hud-prompt"
          onClick={() => onInteract()}
          role="status"
          aria-live="polite"
        >
          <span className="hud-prompt-key">{isMobile ? '👆' : 'E'}</span>
          <span className="hud-prompt-label">{activeInteraction.prompt}: {activeInteraction.label}</span>
        </button>
      )}

      {/* ── Top navigation bar ────────────────────────── */}
      <div className="hud-topbar">
        <div className="hud-title">The House of Aksht</div>
        <nav className="hud-nav" aria-label="Portfolio sections">
          {['About', 'Certificates', 'Projects', 'Blog', 'Contact'].map((s) => (
            <button
              key={s}
              className="hud-nav-btn"
              onClick={() => { AudioManager.play('ui-click'); onNavigate(s); }}
            >
              {s}
            </button>
          ))}
        </nav>
        <button
          className="hud-icon-btn"
          onClick={() => {
            AudioManager.play('ui-click');
            window.dispatchEvent(new Event('world-toggle-pointerlock'));
          }}
          aria-label="Toggle free mouse look"
          title="Free Mouse Look (M)"
          style={!isMobile ? { marginRight: '0.25rem', fontSize: '0.78rem', width: 'auto', padding: '0 0.55rem' } : { display: 'none' }}
        >
          {pointerLocked ? '🔓 Esc' : '🖱 Look'}
        </button>
        <button className="hud-icon-btn" onClick={onSettings} aria-label="Settings">⚙</button>
      </div>

      {/* ── Room compass / quick room jump when exploring inside ── */}
      {isInside && (
        <div className="hud-room-pills" role="navigation" aria-label="House rooms">
          {ROOM_PILLS.map((r) => (
            <button
              key={r.id}
              className={`hud-room-pill ${scene === r.id ? 'active' : ''}`}
              onClick={() => { AudioManager.play('ui-click'); SceneTransition.transition(r.id); }}
            >
              {r.label}
            </button>
          ))}
          <button
            className="hud-room-pill exit"
            onClick={() => { AudioManager.play('door-creak'); SceneTransition.transition('swamp'); }}
          >
            Outside
          </button>
        </div>
      )}

      {/* ── Scene indicator (hidden while DialoguePanel covers bottom) ── */}
      {!dialogueOpen && (
        <div className="hud-scene-label" aria-label={`Current location: ${SCENE_LABELS[scene]}`}>
          <span>📍 {SCENE_LABELS[scene]}</span>
        </div>
      )}

      {/* ── Mobile interact button ────────────────────── */}
      {isMobile && (
        <button
          className="hud-interact-btn"
          onClick={() => onInteract()}
          aria-label="Interact"
        >
          {activeInteraction ? '✦' : '👆'}
        </button>
      )}

      {/* ── Mobile virtual joystick visual ────────────── */}
      {isMobile && (
        <div className="hud-joystick-area" aria-hidden="true">
          <div className="hud-joystick-ring" />
          <div className="hud-joystick-knob" />
        </div>
      )}

      {/* ── Controls help overlay ─────────────────────── */}
      {showHelp && (
        <div className="hud-help" role="dialog" aria-label="Controls help">
          <h3>Controls</h3>
          <table>
            <tbody>
              {[
                ['Move', 'W A S D / Arrow Keys'],
                ['Look', 'Move mouse · Drag · M Free-Look'],
                ['Zoom', 'Scroll wheel'],
                ['Interact', 'E or click glowing objects'],
                ['Run', 'Hold Shift'],
                ['Pause / Settings', 'Esc'],
                ['Help', 'H'],
              ].map(([action, key]) => (
                <tr key={action}>
                  <td className="help-action">{action}</td>
                  <td className="help-key">{key}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <button className="dialogue-btn" onClick={() => setShowHelp(false)}>Close</button>
        </div>
      )}

      {!isMobile && !showHelp && !dialogueOpen && (
        <div className="hud-hint">
          Move mouse to look · Drag or <kbd>M</kbd> 360° look · <kbd>H</kbd> controls
        </div>
      )}

      {!isMobile && pointerLocked && <div className="pointer-reticle" aria-hidden="true" />}
    </>
  );
}

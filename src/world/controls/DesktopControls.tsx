import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { InteractionSystem } from '../systems/InteractionSystem';
import { SceneName, SceneTransition } from '../systems/SceneTransition';
import { AudioManager } from '../../audio/proceduralAudio';
import {
  clampInteriorCamera,
  detectInteriorRoom,
  getInteriorWalkHeight,
  getSwampSurface,
  getSwampWalkHeight,
  resolveMovementCollision,
  ROOM_SPAWNS,
} from '../systems/floorPlan';

export interface ControlState {
  forward: boolean;
  back: boolean;
  left: boolean;
  right: boolean;
  run: boolean;
}

interface DesktopControlsProps {
  playerRef: React.RefObject<THREE.Group | null>;
  isMovingRef: React.MutableRefObject<boolean>;
  isRunningRef: React.MutableRefObject<boolean>;
  scene: SceneName;
  teleportToken: number;
  onInteract?: () => void;
  onPause?: () => void;
  enabled?: boolean;
  reducedMotion?: boolean;
}

export default function DesktopControls({
  playerRef,
  isMovingRef,
  isRunningRef,
  scene,
  teleportToken,
  onInteract,
  onPause,
  enabled = true,
  reducedMotion = false,
}: DesktopControlsProps) {
  const keys = useRef<ControlState>({
    forward: false, back: false, left: false, right: false, run: false,
  });
  const mouseDown = useRef(false);
  const pointerLocked = useRef(false);
  const justExitedLock = useRef(false);
  const dragDist = useRef(0);
  const lastMouse = useRef({ x: 0, y: 0 });
  const yaw = useRef(0);
  const pitch = useRef(0.08);
  const hoverTarget = useRef({ yaw: 0, pitch: 0 });
  const hoverCurrent = useRef({ yaw: 0, pitch: 0 });
  const zoom = useRef(5.4);
  const stepTimer = useRef(0);
  const lastTeleport = useRef(-1);
  const scratchDir = useRef(new THREE.Vector3());
  const scratchDesired = useRef(new THREE.Vector3());
  const scratchClamped = useRef(new THREE.Vector3());
  const { camera, gl } = useThree();

  const isInterior = scene !== 'swamp';

  // Release pointer lock automatically whenever a modal panel opens
  useEffect(() => {
    if (!enabled && document.pointerLockElement === gl.domElement) {
      document.exitPointerLock?.();
    }
  }, [enabled, gl.domElement]);

  // Reset player & camera cleanly whenever SceneTransition teleports (door enter/exit or room quick-jump)
  useEffect(() => {
    if (teleportToken === lastTeleport.current || !playerRef.current) return;
    lastTeleport.current = teleportToken;
    hoverTarget.current = { yaw: 0, pitch: 0 };
    hoverCurrent.current = { yaw: 0, pitch: 0 };

    if (scene === 'swamp') {
      const initialSpawn = teleportToken === 0;
      const sx = 0;
      const sy = initialSpawn ? 0.25 : 0.22;
      const sz = initialSpawn ? 11.4 : 1.6;
      playerRef.current.position.set(sx, sy, sz);
      playerRef.current.rotation.y = initialSpawn ? Math.PI : 0;
      yaw.current = initialSpawn ? 0 : Math.PI;
      pitch.current = initialSpawn ? 0.02 : 0.08;
      zoom.current = initialSpawn ? 6.8 : 4.5;
      camera.position.set(
        sx + Math.sin(yaw.current) * zoom.current,
        sy + (initialSpawn ? 2.1 : 2.0),
        sz + Math.cos(yaw.current) * zoom.current
      );
      if (initialSpawn) {
        camera.lookAt(sx, sy + 2.35, sz - 2.2);
      }
    } else {
      const spawn = ROOM_SPAWNS[scene] ?? ROOM_SPAWNS.entrance;
      playerRef.current.position.set(...spawn.pos);
      playerRef.current.rotation.y = Math.PI + spawn.yaw;
      yaw.current = spawn.yaw;
      pitch.current = 0.22;
      zoom.current = 3.7;
      const shoulder = 0.44;
      const rawCam = new THREE.Vector3(
        spawn.pos[0] + Math.sin(yaw.current) * 3.7 + Math.cos(yaw.current) * shoulder,
        spawn.pos[1] + 2.32,
        spawn.pos[2] + Math.cos(yaw.current) * 3.7 - Math.sin(yaw.current) * shoulder
      );
      camera.position.copy(clampInteriorCamera(rawCam, playerRef.current.position));
      camera.lookAt(
        spawn.pos[0] - Math.sin(yaw.current) * 0.85 + Math.cos(yaw.current) * (shoulder * 0.35),
        spawn.pos[1] + 1.44,
        spawn.pos[2] - Math.cos(yaw.current) * 0.85 - Math.sin(yaw.current) * (shoulder * 0.35)
      );
    }
  }, [scene, teleportToken, playerRef, camera]);

  useEffect(() => {
    const onPointerLockChange = () => {
      const locked = document.pointerLockElement === gl.domElement;
      if (pointerLocked.current && !locked) {
        justExitedLock.current = true;
        setTimeout(() => { justExitedLock.current = false; }, 120);
      }
      pointerLocked.current = locked;
      hoverTarget.current = { yaw: 0, pitch: 0 };
      window.dispatchEvent(new CustomEvent('world-pointerlock-change', { detail: { locked } }));
    };

    const togglePointerLock = () => {
      if (!enabled) return;
      if (document.pointerLockElement === gl.domElement) {
        document.exitPointerLock?.();
      } else {
        gl.domElement.requestPointerLock?.();
      }
    };

    const down = (e: KeyboardEvent) => {
      if (!enabled) return;
      switch (e.code) {
        case 'KeyW': case 'ArrowUp': keys.current.forward = true; break;
        case 'KeyS': case 'ArrowDown': keys.current.back = true; break;
        case 'KeyA': case 'ArrowLeft': keys.current.left = true; break;
        case 'KeyD': case 'ArrowRight': keys.current.right = true; break;
        case 'ShiftLeft': case 'ShiftRight': keys.current.run = true; break;
        case 'KeyM':
          togglePointerLock();
          break;
        case 'KeyE':
          if (onInteract) onInteract();
          else InteractionSystem.activate();
          break;
        case 'Escape':
          if (!pointerLocked.current && !justExitedLock.current) {
            onPause?.();
          }
          break;
      }
    };
    const up = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW': case 'ArrowUp': keys.current.forward = false; break;
        case 'KeyS': case 'ArrowDown': keys.current.back = false; break;
        case 'KeyA': case 'ArrowLeft': keys.current.left = false; break;
        case 'KeyD': case 'ArrowRight': keys.current.right = false; break;
        case 'ShiftLeft': case 'ShiftRight': keys.current.run = false; break;
      }
    };
    const mdown = (e: MouseEvent) => {
      if (!enabled) return;
      if (pointerLocked.current) return;
      if ((e.target as HTMLElement)?.tagName !== 'CANVAS') return;
      if (e.button === 2 || e.button === 0) {
        mouseDown.current = true;
        dragDist.current = 0;
        lastMouse.current = { x: e.clientX, y: e.clientY };
      }
    };
    const mup = () => { mouseDown.current = false; };

    const mmove = (e: MouseEvent) => {
      if (!enabled) return;

      // Mode 1: Continuous 360° Free Mouse Look when pointer-locked (M key or HUD toggle)
      if (pointerLocked.current) {
        yaw.current -= e.movementX * 0.0038;
        pitch.current = THREE.MathUtils.clamp(pitch.current + e.movementY * 0.003, -0.38, 0.78);
        return;
      }

      // Mode 2: Full 360° Orbit when dragging with Left or Right mouse button
      if (mouseDown.current) {
        const dx = e.clientX - lastMouse.current.x;
        const dy = e.clientY - lastMouse.current.y;
        dragDist.current += Math.abs(dx) + Math.abs(dy);
        yaw.current -= dx * 0.0052;
        pitch.current = THREE.MathUtils.clamp(pitch.current + dy * 0.0038, -0.38, 0.78);
        lastMouse.current = { x: e.clientX, y: e.clientY };
        return;
      }

      // Mode 3: Passive Mouse Glance — moving the cursor anywhere smoothly pans/tilts camera
      // (settles softly when hovering the top HUD nav bar so HUD clicks stay steady)
      if (e.clientY < 84) {
        hoverTarget.current = { yaw: 0, pitch: 0 };
        return;
      }
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      hoverTarget.current = {
        yaw: -nx * 0.36,
        pitch: ny * 0.16,
      };
    };

    const mleave = () => {
      hoverTarget.current = { yaw: 0, pitch: 0 };
    };

    const mwheel = (e: WheelEvent) => {
      if (!enabled) return;
      const minZ = isInterior ? 2.4 : 3.2;
      const maxZ = isInterior ? 4.8 : 9.5;
      zoom.current = THREE.MathUtils.clamp(zoom.current + e.deltaY * 0.003, minZ, maxZ);
    };
    const preventCtx = (e: MouseEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'CANVAS') e.preventDefault();
    };

    const onRequestToggleLock = () => togglePointerLock();

    document.addEventListener('pointerlockchange', onPointerLockChange);
    window.addEventListener('world-toggle-pointerlock', onRequestToggleLock);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('mousedown', mdown);
    window.addEventListener('mouseup', mup);
    window.addEventListener('mousemove', mmove);
    window.addEventListener('mouseleave', mleave);
    window.addEventListener('wheel', mwheel, { passive: true });
    window.addEventListener('contextmenu', preventCtx);

    return () => {
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      window.removeEventListener('world-toggle-pointerlock', onRequestToggleLock);
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('mousedown', mdown);
      window.removeEventListener('mouseup', mup);
      window.removeEventListener('mousemove', mmove);
      window.removeEventListener('mouseleave', mleave);
      window.removeEventListener('wheel', mwheel);
      window.removeEventListener('contextmenu', preventCtx);
    };
  }, [enabled, isInterior, onInteract, onPause, gl.domElement]);

  useFrame((_, delta) => {
    if (!playerRef.current) return;
    const player = playerRef.current;

    if (!enabled) {
      isMovingRef.current = false;
      isRunningRef.current = false;
      return;
    }

    const k = keys.current;
    const speed = k.run ? 5.8 : 3.4;

    const dir = scratchDir.current.set(0, 0, 0);
    if (k.forward) dir.z -= 1;
    if (k.back) dir.z += 1;
    if (k.left) dir.x -= 1;
    if (k.right) dir.x += 1;

    const moving = dir.lengthSq() > 0;
    isMovingRef.current = moving;
    isRunningRef.current = moving && k.run;

    if (moving) {
      dir.normalize();
      const angle = yaw.current;
      const moveX = dir.x * Math.cos(angle) + dir.z * Math.sin(angle);
      const moveZ = -dir.x * Math.sin(angle) + dir.z * Math.cos(angle);

      const nextX = player.position.x + moveX * speed * delta;
      const nextZ = player.position.z + moveZ * speed * delta;
      const resolved = resolveMovementCollision(
        player.position,
        nextX,
        nextZ,
        isInterior ? 'interior' : 'swamp',
        0.34
      );
      player.position.x = resolved.x;
      player.position.z = resolved.z;

      // Ground / Dungeon Stairs height
      player.position.y = isInterior
        ? THREE.MathUtils.lerp(player.position.y, getInteriorWalkHeight(resolved.x, resolved.z), 0.35)
        : THREE.MathUtils.lerp(player.position.y, getSwampWalkHeight(resolved.x, resolved.z), 0.25);

      // Shortest-angle turn toward movement vector
      const targetAngle = Math.atan2(moveX, moveZ);
      let diff = targetAngle - player.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      player.rotation.y += diff * Math.min(1, delta * (reducedMotion ? 20 : 11));

      // Surface-aware subtle footsteps
      stepTimer.current += delta * (k.run ? 2.8 : 1.9);
      if (stepTimer.current >= 1) {
        stepTimer.current = 0;
        if (!isInterior) {
          const surface = getSwampSurface(player.position.x, player.position.z);
          AudioManager.play(surface === 'wood' ? 'footstep-wood' : 'footstep-mud');
        } else {
          const room = detectInteriorRoom(player.position.x, player.position.z);
          AudioManager.play(room === 'laboratory' ? 'footstep-tile' : 'footstep-wood');
        }
      }

      // Live room tracking when walking across interior doorways
      if (isInterior) {
        const room = detectInteriorRoom(player.position.x, player.position.z);
        SceneTransition.setActiveRoom(room);
      }
    }

    InteractionSystem.update(player.position);

    // Smooth cursor glance interpolation
    const damp = reducedMotion ? 1.0 : Math.min(1, delta * 6.5);
    hoverCurrent.current.yaw = THREE.MathUtils.lerp(hoverCurrent.current.yaw, hoverTarget.current.yaw, damp);
    hoverCurrent.current.pitch = THREE.MathUtils.lerp(hoverCurrent.current.pitch, hoverTarget.current.pitch, damp);

    const effYaw = yaw.current + hoverCurrent.current.yaw;
    const effPitch = THREE.MathUtils.clamp(pitch.current + hoverCurrent.current.pitch, -0.38, 0.80);

    // Smooth camera FOV widening inside the house for better architectural view
    const persp = camera as THREE.PerspectiveCamera;
    if ('fov' in persp) {
      const targetFov = isInterior ? 68 : 58;
      if (Math.abs(persp.fov - targetFov) > 0.08) {
        persp.fov = THREE.MathUtils.lerp(persp.fov, targetFov, Math.min(1, delta * 8));
        persp.updateProjectionMatrix();
      }
    }

    // Elevated, forward-angled third-person framing inside rooms + natural mouse pan/tilt
    const camDist = isInterior ? Math.min(Math.max(zoom.current, 2.6), 4.4) : zoom.current;
    const camHeight = isInterior ? 1.98 + effPitch * 1.55 : 1.72 + effPitch * 3.0;
    const shoulder = isInterior ? 0.44 : 0;
    const camX = player.position.x + Math.sin(effYaw) * camDist + Math.cos(effYaw) * shoulder;
    const camZ = player.position.z + Math.cos(effYaw) * camDist - Math.sin(effYaw) * shoulder;
    const desired = scratchDesired.current.set(camX, player.position.y + camHeight, camZ);
    const finalCam = isInterior
      ? clampInteriorCamera(desired, player.position, scratchClamped.current)
      : desired;

    camera.position.lerp(finalCam, reducedMotion ? 1.0 : Math.min(1, delta * 10));
    const lookAhead = isInterior ? 0.85 : 2.2;
    const rawLookY = (isInterior ? 1.52 : 2.30) - effPitch * (isInterior ? 0.85 : 1.25);
    const lookY = THREE.MathUtils.clamp(rawLookY, 0.75, 3.4);
    camera.lookAt(
      player.position.x - Math.sin(effYaw) * lookAhead + Math.cos(effYaw) * (shoulder * 0.35),
      player.position.y + lookY,
      player.position.z - Math.cos(effYaw) * lookAhead - Math.sin(effYaw) * (shoulder * 0.35)
    );
  });

  return null;
}

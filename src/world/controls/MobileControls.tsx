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

interface MobileControlsProps {
  playerRef: React.RefObject<THREE.Group | null>;
  isMovingRef: React.MutableRefObject<boolean>;
  isRunningRef: React.MutableRefObject<boolean>;
  scene: SceneName;
  teleportToken: number;
  enabled?: boolean;
}

interface JoystickState {
  active: boolean;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  identifier: number;
}

export default function MobileControls({
  playerRef,
  isMovingRef,
  isRunningRef,
  scene,
  teleportToken,
  enabled = true,
}: MobileControlsProps) {
  const joystick = useRef<JoystickState>({
    active: false, startX: 0, startY: 0, currentX: 0, currentY: 0, identifier: -1,
  });
  const camYaw = useRef(0);
  const stepTimer = useRef(0);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const lastTeleport = useRef(-1);
  const scratchDesired = useRef(new THREE.Vector3());
  const scratchClamped = useRef(new THREE.Vector3());
  const { camera } = useThree();
  const isInterior = scene !== 'swamp';

  useEffect(() => {
    if (teleportToken === lastTeleport.current || !playerRef.current) return;
    lastTeleport.current = teleportToken;

    if (scene === 'swamp') {
      const initialSpawn = teleportToken === 0;
      playerRef.current.position.set(0, initialSpawn ? 0.25 : 0.22, initialSpawn ? 11.4 : 1.6);
      playerRef.current.rotation.y = initialSpawn ? Math.PI : 0;
      camYaw.current = initialSpawn ? 0 : Math.PI;
    } else {
      const spawn = ROOM_SPAWNS[scene] ?? ROOM_SPAWNS.entrance;
      playerRef.current.position.set(...spawn.pos);
      playerRef.current.rotation.y = Math.PI + spawn.yaw;
      camYaw.current = spawn.yaw;
    }
  }, [scene, teleportToken, playerRef]);

  useEffect(() => {
    const onTouchStart = (e: TouchEvent) => {
      if (!enabled) return;
      for (const touch of Array.from(e.changedTouches)) {
        const relX = touch.clientX / window.innerWidth;
        const relY = touch.clientY / window.innerHeight;
        if (relX < 0.45 && relY > 0.45 && !joystick.current.active) {
          joystick.current = {
            active: true,
            startX: touch.clientX,
            startY: touch.clientY,
            currentX: touch.clientX,
            currentY: touch.clientY,
            identifier: touch.identifier,
          };
        } else if (relX >= 0.45 && relY > 0.15) {
          swipeStart.current = { x: touch.clientX, y: touch.clientY };
        }
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!enabled) return;
      for (const touch of Array.from(e.changedTouches)) {
        if (touch.identifier === joystick.current.identifier) {
          joystick.current.currentX = touch.clientX;
          joystick.current.currentY = touch.clientY;
        } else if (swipeStart.current) {
          const dx = touch.clientX - swipeStart.current.x;
          camYaw.current -= dx * 0.006;
          swipeStart.current = { x: touch.clientX, y: touch.clientY };
        }
      }
    };
    const onTouchEnd = (e: TouchEvent) => {
      for (const touch of Array.from(e.changedTouches)) {
        if (touch.identifier === joystick.current.identifier) {
          joystick.current.active = false;
          joystick.current.identifier = -1;
        }
      }
      if (e.touches.length === 0) swipeStart.current = null;
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd);
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [enabled]);

  useFrame((_, delta) => {
    if (!playerRef.current) return;
    const player = playerRef.current;

    if (!enabled) {
      isMovingRef.current = false;
      isRunningRef.current = false;
      return;
    }

    const j = joystick.current;
    let moving = false;

    if (j.active) {
      const dx = THREE.MathUtils.clamp((j.currentX - j.startX) / 56, -1, 1);
      const dz = THREE.MathUtils.clamp((j.currentY - j.startY) / 56, -1, 1);
      if (Math.hypot(dx, dz) > 0.12) {
        moving = true;
        const speed = 3.5;
        const moveX = dx * Math.cos(camYaw.current) + dz * Math.sin(camYaw.current);
        const moveZ = -dx * Math.sin(camYaw.current) + dz * Math.cos(camYaw.current);

        const resolved = resolveMovementCollision(
          player.position,
          player.position.x + moveX * speed * delta,
          player.position.z + moveZ * speed * delta,
          isInterior ? 'interior' : 'swamp',
          0.34
        );
        player.position.x = resolved.x;
        player.position.z = resolved.z;
        player.position.y = isInterior
          ? THREE.MathUtils.lerp(player.position.y, getInteriorWalkHeight(resolved.x, resolved.z), 0.35)
          : THREE.MathUtils.lerp(player.position.y, getSwampWalkHeight(resolved.x, resolved.z), 0.25);

        const targetAngle = Math.atan2(moveX, moveZ);
        let diff = targetAngle - player.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        player.rotation.y += diff * Math.min(1, delta * 10);

        stepTimer.current += delta * 2.0;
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

        if (isInterior) {
          SceneTransition.setActiveRoom(detectInteriorRoom(player.position.x, player.position.z));
        }
      }
    }

    isMovingRef.current = moving;
    isRunningRef.current = false;

    InteractionSystem.update(player.position);

    const persp = camera as THREE.PerspectiveCamera;
    if ('fov' in persp) {
      const targetFov = isInterior ? 68 : 58;
      if (Math.abs(persp.fov - targetFov) > 0.08) {
        persp.fov = THREE.MathUtils.lerp(persp.fov, targetFov, Math.min(1, delta * 8));
        persp.updateProjectionMatrix();
      }
    }

    const camDist = isInterior ? 3.7 : 6.4;
    const camHeight = isInterior ? 2.32 : 2.15;
    const shoulder = isInterior ? 0.42 : 0;
    const desired = scratchDesired.current.set(
      player.position.x + Math.sin(camYaw.current) * camDist + Math.cos(camYaw.current) * shoulder,
      player.position.y + camHeight,
      player.position.z + Math.cos(camYaw.current) * camDist - Math.sin(camYaw.current) * shoulder
    );
    const finalCam = isInterior
      ? clampInteriorCamera(desired, player.position, scratchClamped.current)
      : desired;
    camera.position.lerp(finalCam, Math.min(1, delta * 8));
    const lookAhead = isInterior ? 0.85 : 2.2;
    camera.lookAt(
      player.position.x - Math.sin(camYaw.current) * lookAhead + Math.cos(camYaw.current) * (shoulder * 0.35),
      player.position.y + (isInterior ? 1.44 : 2.2),
      player.position.z - Math.cos(camYaw.current) * lookAhead - Math.sin(camYaw.current) * (shoulder * 0.35)
    );
  });

  return null;
}

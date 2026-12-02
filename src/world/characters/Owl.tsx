import { useRef, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { InteractionSystem } from '../systems/InteractionSystem';
import { AudioManager } from '../../audio/proceduralAudio';

interface OwlProps {
  onContact: () => void;
  worldPosition?: [number, number, number];
}

export default function Owl({ onContact, worldPosition = [12.9, 1.55, -11.4] }: OwlProps) {
  const groupRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const eyeLRef = useRef<THREE.Mesh>(null);
  const eyeRRef = useRef<THREE.Mesh>(null);
  const wingLRef = useRef<THREE.Mesh>(null);
  const wingRRef = useRef<THREE.Mesh>(null);
  const clock = useRef(0);
  const blinkTimer = useRef(0);
  const nextBlink = useRef(2.8);
  const isBlinking = useRef(false);
  const playerNear = useRef(false);
  const wingFlap = useRef(false);

  const featherMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#7D6744', roughness: 0.86 }), []);
  const bellyMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#C2AE88', roughness: 0.9 }), []);
  const eyeMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#FFB830', emissive: '#FF9A18', emissiveIntensity: 0.85 }),
    []
  );
  const pupilMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#111111' }), []);
  const beakMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#D49A2A', roughness: 0.5 }), []);

  const activateOwl = () => {
    AudioManager.play('owl-hoot');
    wingFlap.current = true;
    setTimeout(() => {
      wingFlap.current = false;
      onContact();
    }, 360);
  };

  useEffect(() => {
    const wp = new THREE.Vector3(...worldPosition);
    InteractionSystem.register({
      id: 'owl',
      label: 'Messenger Owl',
      prompt: 'Send Message / Contact',
      kind: 'contact',
      position: wp,
      radius: 3.2,
      onEnterRange: () => { playerNear.current = true; },
      onExitRange: () => { playerNear.current = false; wingFlap.current = false; },
      onActivate: activateOwl,
    });
    return () => InteractionSystem.unregister('owl');
  });

  useFrame((_, delta) => {
    if (!groupRef.current || !headRef.current) return;
    clock.current += delta;
    blinkTimer.current += delta;

    // Gentle body sway & breathing
    groupRef.current.rotation.z = Math.sin(clock.current * 0.8) * 0.03;

    // Head look-around & focus toward visitor
    const idleLook = Math.sin(clock.current * 0.55) * 0.35;
    const targetLook = playerNear.current ? -0.35 : idleLook;
    headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, targetLook, 0.06);

    // Real eye blinking via Y scale
    if (blinkTimer.current > nextBlink.current) {
      isBlinking.current = true;
      if (blinkTimer.current > nextBlink.current + 0.14) {
        isBlinking.current = false;
        blinkTimer.current = 0;
        nextBlink.current = 2.2 + Math.random() * 2.8;
      }
    }
    const eyeScaleY = isBlinking.current ? 0.1 : 1.0;
    if (eyeLRef.current) eyeLRef.current.scale.y = eyeScaleY;
    if (eyeRRef.current) eyeRRef.current.scale.y = eyeScaleY;

    // Wing flap on hover/activation & subtle feather ruffle
    const ruffle = Math.sin(clock.current * 1.1) > 0.96 ? 0.12 : 0;
    if (wingFlap.current && wingLRef.current && wingRRef.current) {
      const flap = Math.sin(clock.current * 18) * 0.55;
      wingLRef.current.rotation.z = 0.25 + flap;
      wingRRef.current.rotation.z = -0.25 - flap;
    } else {
      if (wingLRef.current) wingLRef.current.rotation.z = THREE.MathUtils.lerp(wingLRef.current.rotation.z, 0.12 + ruffle, 0.12);
      if (wingRRef.current) wingRRef.current.rotation.z = THREE.MathUtils.lerp(wingRRef.current.rotation.z, -0.12 - ruffle, 0.12);
    }
  });

  return (
    <group
      ref={groupRef}
      onClick={(e) => { e.stopPropagation(); activateOwl(); }}
      onPointerOver={(e) => {
        e.stopPropagation();
        wingFlap.current = true;
        AudioManager.play('owl-flutter');
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => { wingFlap.current = false; document.body.style.cursor = ''; }}
    >
      {/* Plump Feathered Body */}
      <mesh material={featherMat} castShadow scale={[0.92, 1.15, 0.9]}>
        <sphereGeometry args={[0.32, 10, 10]} />
      </mesh>
      <mesh position={[0, -0.04, 0.18]} material={bellyMat} scale={[0.75, 1.0, 0.65]}>
        <sphereGeometry args={[0.25, 8, 8]} />
      </mesh>

      {/* Wings */}
      <mesh ref={wingLRef} position={[-0.31, 0.02, -0.02]} rotation={[0, 0, 0.12]} material={featherMat} castShadow>
        <boxGeometry args={[0.14, 0.48, 0.24]} />
      </mesh>
      <mesh ref={wingRRef} position={[0.31, 0.02, -0.02]} rotation={[0, 0, -0.12]} material={featherMat} castShadow>
        <boxGeometry args={[0.14, 0.48, 0.24]} />
      </mesh>

      {/* Tail feathers */}
      <mesh position={[0, -0.32, -0.18]} rotation={[0.45, 0, 0]} material={featherMat}>
        <boxGeometry args={[0.24, 0.26, 0.06]} />
      </mesh>

      {/* Head */}
      <group ref={headRef} position={[0, 0.42, 0.02]}>
        <mesh material={featherMat} castShadow>
          <sphereGeometry args={[0.24, 10, 10]} />
        </mesh>
        {/* Ear tufts */}
        <mesh position={[-0.14, 0.21, 0]} rotation={[0, 0, 0.35]} material={featherMat}>
          <coneGeometry args={[0.05, 0.15, 5]} />
        </mesh>
        <mesh position={[0.14, 0.21, 0]} rotation={[0, 0, -0.35]} material={featherMat}>
          <coneGeometry args={[0.05, 0.15, 5]} />
        </mesh>
        {/* Blinking Eyes */}
        <mesh ref={eyeLRef} position={[-0.09, 0.03, 0.20]} material={eyeMat}>
          <sphereGeometry args={[0.068, 8, 8]} />
        </mesh>
        <mesh ref={eyeRRef} position={[0.09, 0.03, 0.20]} material={eyeMat}>
          <sphereGeometry args={[0.068, 8, 8]} />
        </mesh>
        <mesh position={[-0.09, 0.03, 0.258]} material={pupilMat}>
          <sphereGeometry args={[0.034, 6, 6]} />
        </mesh>
        <mesh position={[0.09, 0.03, 0.258]} material={pupilMat}>
          <sphereGeometry args={[0.034, 6, 6]} />
        </mesh>
        {/* Hooked Beak */}
        <mesh position={[0, -0.05, 0.24]} rotation={[1.2, 0, 0]} material={beakMat}>
          <coneGeometry args={[0.045, 0.11, 5]} />
        </mesh>
      </group>

      {/* Talons gripping perch */}
      <mesh position={[-0.1, -0.36, 0.06]} rotation={[0.3, 0, 0]} material={beakMat}>
        <cylinderGeometry args={[0.025, 0.02, 0.14, 5]} />
      </mesh>
      <mesh position={[0.1, -0.36, 0.06]} rotation={[0.3, 0, 0]} material={beakMat}>
        <cylinderGeometry args={[0.025, 0.02, 0.14, 5]} />
      </mesh>
    </group>
  );
}

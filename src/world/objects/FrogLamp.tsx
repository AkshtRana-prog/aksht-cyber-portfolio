import { useRef, useState, useEffect, useMemo, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { InteractionSystem } from '../systems/InteractionSystem';
import { AudioManager } from '../../audio/proceduralAudio';

interface FrogLampProps {
  position?: [number, number, number];
}

export default function FrogLamp({ position = [0, 0, 0] }: FrogLampProps) {
  const [on, setOn] = useState(true);
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef<THREE.Group>(null);
  const hopRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const clock = useRef(0);
  const bounce = useRef(0);

  const bodyMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#2F8840',
        emissive: '#1D5E29',
        emissiveIntensity: 0.75,
        roughness: 0.52,
      }),
    []
  );
  const eyeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#FFF498',
        emissive: '#FFCC38',
        emissiveIntensity: 3.0,
        roughness: 0.2,
      }),
    []
  );
  const bulbMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#FFE88A',
        emissive: '#FFB830',
        emissiveIntensity: 2.8,
        roughness: 0.25,
        transparent: true,
        opacity: 0.92,
      }),
    []
  );
  const baseMetalMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#5A4228', roughness: 0.55, metalness: 0.6 }),
    []
  );

  // Synchronize material emissives & light instantaneously whenever toggled
  useEffect(() => {
    bodyMat.color.set(on ? '#359446' : '#1E3323');
    bodyMat.emissive.set(on ? '#1E6E2C' : '#000000');
    bodyMat.emissiveIntensity = on ? 0.75 : 0;
    bodyMat.needsUpdate = true;

    eyeMat.color.set(on ? '#FFF5A6' : '#323A32');
    eyeMat.emissive.set(on ? '#FFCC38' : '#000000');
    eyeMat.emissiveIntensity = on ? 3.2 : 0;
    eyeMat.needsUpdate = true;

    bulbMat.color.set(on ? '#FFEFA8' : '#2C382E');
    bulbMat.emissive.set(on ? '#FFB636' : '#000000');
    bulbMat.emissiveIntensity = on ? 2.8 : 0;
    bulbMat.needsUpdate = true;
  }, [on, bodyMat, eyeMat, bulbMat]);

  const toggleLamp = useCallback(() => {
    AudioManager.play('lamp-toggle');
    bounce.current = 1.0;
    setOn((prev) => !prev);
  }, []);

  useEffect(() => {
    const wp = new THREE.Vector3(position[0] + 0.08, position[1], position[2] + 0.15);
    InteractionSystem.register({
      id: 'frog-lamp',
      label: 'Glowing Frog Lamp',
      prompt: on ? 'Turn Off Lamp' : 'Turn On Lamp',
      kind: 'toggle',
      position: wp,
      radius: 2.35,
      onActivate: toggleLamp,
    });
    return () => InteractionSystem.unregister('frog-lamp');
  }, [on, position, toggleLamp]);

  useFrame((_, delta) => {
    clock.current += delta;
    if (lightRef.current) {
      const target = on ? 18 + Math.sin(clock.current * 2.6) * 1.4 : 0;
      lightRef.current.intensity = THREE.MathUtils.lerp(lightRef.current.intensity, target, 0.24);
    }
    if (hopRef.current && bounce.current > 0.001) {
      bounce.current = Math.max(0, bounce.current - delta * 4);
      hopRef.current.position.y = Math.sin(bounce.current * Math.PI) * 0.07;
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      scale={hovered ? 1.08 : 1}
    >
      {/* Generous invisible hit-box so clicking anywhere near the Frog Lamp always toggles it */}
      <mesh
        position={[0, 0.28, 0]}
        onClick={(e) => { e.stopPropagation(); toggleLamp(); }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setHovered(false); document.body.style.cursor = ''; }}
      >
        <boxGeometry args={[0.78, 0.85, 0.78]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Brass lilypad stand */}
      <mesh position={[0, 0.02, 0]} material={baseMetalMat} castShadow>
        <cylinderGeometry args={[0.18, 0.2, 0.045, 12]} />
      </mesh>
      <group ref={hopRef}>
        {/* Frog Body */}
        <mesh position={[0, 0.15, 0]} scale={[1.15, 0.88, 1.2]} material={bodyMat} castShadow>
          <sphereGeometry args={[0.14, 12, 12]} />
        </mesh>
        {/* Frog Head */}
        <mesh position={[0, 0.26, 0.09]} scale={[1.08, 0.85, 1.05]} material={bodyMat} castShadow>
          <sphereGeometry args={[0.105, 10, 10]} />
        </mesh>
        {/* Glowing Frog Eyes */}
        <mesh position={[-0.065, 0.34, 0.12]} material={eyeMat}>
          <sphereGeometry args={[0.045, 8, 8]} />
        </mesh>
        <mesh position={[0.065, 0.34, 0.12]} material={eyeMat}>
          <sphereGeometry args={[0.045, 8, 8]} />
        </mesh>
        {/* Glowing Lantern Lotus Bulb perched above head */}
        <mesh position={[0, 0.48, -0.02]} material={bulbMat}>
          <sphereGeometry args={[0.095, 10, 10]} />
        </mesh>
        <mesh position={[0, 0.37, -0.02]} material={baseMetalMat}>
          <cylinderGeometry args={[0.022, 0.028, 0.18, 8]} />
        </mesh>
        {/* Front & Hind Legs */}
        <mesh position={[-0.13, 0.09, 0.09]} rotation={[0.4, 0, -0.4]} material={bodyMat}>
          <cylinderGeometry args={[0.024, 0.022, 0.15, 5]} />
        </mesh>
        <mesh position={[0.13, 0.09, 0.09]} rotation={[0.4, 0, 0.4]} material={bodyMat}>
          <cylinderGeometry args={[0.024, 0.022, 0.15, 5]} />
        </mesh>
      </group>

      {/* Strong warm desk & corner illumination (18 when ON, 0 when OFF) */}
      <pointLight
        ref={lightRef}
        position={[0, 0.56, 0.12]}
        color="#FFD866"
        intensity={18}
        distance={10}
        decay={2}
        castShadow={false}
      />
    </group>
  );
}

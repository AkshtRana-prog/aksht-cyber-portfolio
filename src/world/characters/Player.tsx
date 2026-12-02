import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface PlayerAvatarProps {
  isMovingRef?: React.MutableRefObject<boolean>;
  isRunningRef?: React.MutableRefObject<boolean>;
  reducedMotion?: boolean;
}

export default function PlayerAvatar({
  isMovingRef,
  isRunningRef,
  reducedMotion = false,
}: PlayerAvatarProps) {
  const bodyRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const phase = useRef(0);

  const skinMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#D2AD88', roughness: 0.68 }), []);
  const jacketMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2F4C3E', roughness: 0.78 }), []);
  const pantsMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#282E34', roughness: 0.85 }), []);
  const bootsMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1F1812', roughness: 0.9 }), []);
  const hairMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1F1610', roughness: 0.8 }), []);
  const packMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#4C3D2E', roughness: 0.88 }), []);
  const eyeMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1B1A22' }), []);

  useFrame((_, delta) => {
    const moving = isMovingRef?.current ?? false;
    const running = isRunningRef?.current ?? false;
    const speed = running ? 11.5 : 7.5;

    if (moving && !reducedMotion) {
      phase.current += delta * speed;
      const swing = Math.sin(phase.current) * (running ? 0.62 : 0.42);
      if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.8;
      if (rightArmRef.current) rightArmRef.current.rotation.x = swing * 0.8;
      if (bodyRef.current) bodyRef.current.position.y = Math.abs(Math.cos(phase.current)) * 0.04;
    } else {
      phase.current += delta * 2.0;
      const damp = Math.min(1, delta * 10);
      if (leftLegRef.current) leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0, damp);
      if (rightLegRef.current) rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, 0, damp);
      if (leftArmRef.current) leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, 0, damp);
      if (rightArmRef.current) rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, 0, damp);
      if (bodyRef.current) {
        bodyRef.current.position.y = reducedMotion ? 0 : Math.sin(phase.current) * 0.012;
      }
    }
  });

  return (
    <group ref={bodyRef}>
      {/* Left Leg Pivot (hip height 0.56) */}
      <group ref={leftLegRef} position={[-0.1, 0.56, 0]}>
        <mesh position={[0, -0.23, 0]} castShadow material={pantsMat}>
          <boxGeometry args={[0.13, 0.44, 0.14]} />
        </mesh>
        <mesh position={[0, -0.49, 0.03]} castShadow material={bootsMat}>
          <boxGeometry args={[0.14, 0.12, 0.22]} />
        </mesh>
      </group>

      {/* Right Leg Pivot */}
      <group ref={rightLegRef} position={[0.1, 0.56, 0]}>
        <mesh position={[0, -0.23, 0]} castShadow material={pantsMat}>
          <boxGeometry args={[0.13, 0.44, 0.14]} />
        </mesh>
        <mesh position={[0, -0.49, 0.03]} castShadow material={bootsMat}>
          <boxGeometry args={[0.14, 0.12, 0.22]} />
        </mesh>
      </group>

      {/* Jacket / Torso & Backpack */}
      <mesh position={[0, 0.88, 0]} castShadow material={jacketMat}>
        <boxGeometry args={[0.38, 0.54, 0.23]} />
      </mesh>
      <mesh position={[0, 0.89, -0.15]} castShadow material={packMat}>
        <boxGeometry args={[0.28, 0.36, 0.12]} />
      </mesh>
      {/* Subtle cyan shoulder trim */}
      <mesh position={[0, 1.15, 0]}>
        <boxGeometry args={[0.26, 0.04, 0.24]} />
        <meshStandardMaterial color="#3AA89A" roughness={0.6} />
      </mesh>

      {/* Left Arm Pivot (shoulder 1.09) */}
      <group ref={leftArmRef} position={[-0.25, 1.09, 0]}>
        <mesh position={[0, -0.2, 0]} castShadow material={jacketMat}>
          <boxGeometry args={[0.11, 0.4, 0.12]} />
        </mesh>
        <mesh position={[0, -0.43, 0]} material={skinMat}>
          <sphereGeometry args={[0.055, 6, 6]} />
        </mesh>
      </group>

      {/* Right Arm Pivot */}
      <group ref={rightArmRef} position={[0.25, 1.09, 0]}>
        <mesh position={[0, -0.2, 0]} castShadow material={jacketMat}>
          <boxGeometry args={[0.11, 0.4, 0.12]} />
        </mesh>
        <mesh position={[0, -0.43, 0]} material={skinMat}>
          <sphereGeometry args={[0.055, 6, 6]} />
        </mesh>
      </group>

      {/* Neck, Head, Hair */}
      <mesh position={[0, 1.21, 0]} material={skinMat}>
        <cylinderGeometry args={[0.065, 0.075, 0.1, 6]} />
      </mesh>
      <mesh position={[0, 1.38, 0]} castShadow material={skinMat}>
        <boxGeometry args={[0.25, 0.27, 0.23]} />
      </mesh>
      <mesh position={[0, 1.52, -0.01]} castShadow material={hairMat}>
        <boxGeometry args={[0.27, 0.11, 0.25]} />
      </mesh>
      <mesh position={[0, 1.41, -0.12]} material={hairMat}>
        <boxGeometry args={[0.26, 0.18, 0.05]} />
      </mesh>
      <mesh position={[-0.06, 1.39, 0.12]} material={eyeMat}>
        <boxGeometry args={[0.045, 0.035, 0.015]} />
      </mesh>
      <mesh position={[0.06, 1.39, 0.12]} material={eyeMat}>
        <boxGeometry args={[0.045, 0.035, 0.015]} />
      </mesh>
    </group>
  );
}

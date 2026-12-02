import { useRef, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { InteractionSystem } from '../systems/InteractionSystem';
import { DialogueManager } from '../systems/DialogueManager';
import { AudioManager } from '../../audio/proceduralAudio';

const CARETAKER_DIALOGUE =
  'This house contains the knowledge of a certain person. Go find out what you are here for.';

export default function Caretaker() {
  const groupRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const armRightRef = useRef<THREE.Group>(null);
  const lanternRef = useRef<THREE.Group>(null);
  const lanternLightRef = useRef<THREE.PointLight>(null);
  const clock = useRef(0);
  const greetingDone = useRef(false);
  const playerNear = useRef(false);

  const coatMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#3B342D', roughness: 0.88 }), []);
  const cloakMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#28362F', roughness: 0.9 }), []);
  const scarfMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#614834', roughness: 0.92 }), []);
  const skinMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#CAA37E', roughness: 0.72 }), []);
  const hatMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#24201C', roughness: 0.85 }), []);
  const bootMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2D2118', roughness: 0.9 }), []);
  const beardMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#9C968E', roughness: 0.92 }), []);
  const metalMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#4B453C', roughness: 0.5, metalness: 0.7 }), []);
  const glowMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#FFE499',
        emissive: '#FFA838',
        emissiveIntensity: 2.6,
        roughness: 0.25,
      }),
    []
  );

  // Positioned on the caretaker side dock near the wooden walkway entrance
  const basePos = useMemo(() => new THREE.Vector3(-2.45, 0.24, 7.2), []);

  const triggerDialogue = () => {
    AudioManager.play('caretaker-cue');
    DialogueManager.open({
      speaker: 'The Caretaker',
      voice: 'caretaker',
      text: CARETAKER_DIALOGUE,
    });
  };

  useEffect(() => {
    InteractionSystem.register({
      id: 'caretaker',
      label: 'The Caretaker',
      prompt: 'Talk',
      kind: 'dialogue',
      position: basePos.clone(),
      radius: 3.4,
      onEnterRange: () => { playerNear.current = true; },
      onExitRange: () => { playerNear.current = false; },
      onActivate: triggerDialogue,
    });
    return () => InteractionSystem.unregister('caretaker');
  }, [basePos]);

  useFrame((_, delta) => {
    if (!groupRef.current || !headRef.current) return;
    clock.current += delta;

    // Gentle idle breathing & subtle weight shift
    groupRef.current.position.y = basePos.y + Math.sin(clock.current * 1.5) * 0.015;
    groupRef.current.rotation.z = Math.sin(clock.current * 0.7) * 0.014;

    // Lantern sway & warm flicker
    const flicker = 1 + Math.sin(clock.current * 7.8) * 0.08 + Math.sin(clock.current * 15.1) * 0.04;
    if (lanternRef.current) {
      lanternRef.current.rotation.z = Math.sin(clock.current * 1.9) * 0.06;
    }
    if (lanternLightRef.current) {
      lanternLightRef.current.intensity = 10.5 * flicker;
    }

    // Head looks toward visitor on walkway when nearby, otherwise scans the swamp
    const targetHeadY = playerNear.current ? 0.35 : Math.sin(clock.current * 0.45) * 0.22;
    headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, targetHeadY, 0.04);

    // Subtle greeting nod & lantern raise when visitor approaches
    if (armRightRef.current) {
      const targetArmX = playerNear.current ? -0.45 : -0.22;
      armRightRef.current.rotation.x = THREE.MathUtils.lerp(armRightRef.current.rotation.x, targetArmX, 0.06);
    }

    if (playerNear.current && !greetingDone.current) {
      greetingDone.current = true;
    } else if (!playerNear.current) {
      greetingDone.current = false;
    }
  });

  return (
    <group
      ref={groupRef}
      position={[basePos.x, basePos.y, basePos.z]}
      rotation={[0, 0.92, 0]}
      onClick={(e) => { e.stopPropagation(); triggerDialogue(); }}
      onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = ''; }}
    >
      {/* Boots */}
      <mesh position={[-0.12, 0.08, 0.04]} castShadow material={bootMat}>
        <boxGeometry args={[0.14, 0.16, 0.26]} />
      </mesh>
      <mesh position={[0.12, 0.08, 0.04]} castShadow material={bootMat}>
        <boxGeometry args={[0.14, 0.16, 0.26]} />
      </mesh>

      {/* Legs */}
      <mesh position={[-0.12, 0.36, 0]} castShadow material={coatMat}>
        <cylinderGeometry args={[0.075, 0.07, 0.44, 6]} />
      </mesh>
      <mesh position={[0.12, 0.36, 0]} castShadow material={coatMat}>
        <cylinderGeometry args={[0.075, 0.07, 0.44, 6]} />
      </mesh>

      {/* Layered Long Overcoat & Cloak Shoulder Cape */}
      <mesh position={[0, 0.72, 0]} castShadow material={coatMat}>
        <cylinderGeometry args={[0.24, 0.30, 0.62, 8]} />
      </mesh>
      <mesh position={[0, 1.16, 0]} castShadow material={coatMat}>
        <cylinderGeometry args={[0.22, 0.25, 0.56, 8]} />
      </mesh>
      <mesh position={[0, 1.32, -0.02]} castShadow material={cloakMat}>
        <cylinderGeometry args={[0.20, 0.32, 0.36, 8]} />
      </mesh>
      {/* Weathered Collar / Scarf */}
      <mesh position={[0, 1.44, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={scarfMat}>
        <torusGeometry args={[0.17, 0.055, 6, 12]} />
      </mesh>

      {/* Left Arm */}
      <group position={[-0.27, 1.32, 0]} rotation={[0.08, 0, 0.1]}>
        <mesh position={[0, -0.22, 0]} castShadow material={coatMat}>
          <cylinderGeometry args={[0.06, 0.055, 0.48, 6]} />
        </mesh>
        <mesh position={[0, -0.46, 0]} material={skinMat}>
          <sphereGeometry args={[0.055, 6, 6]} />
        </mesh>
      </group>

      {/* Right Arm holding Glowing Brass Lantern */}
      <group ref={armRightRef} position={[0.27, 1.32, 0.02]} rotation={[-0.22, 0, -0.08]}>
        <mesh position={[0, -0.22, 0]} castShadow material={coatMat}>
          <cylinderGeometry args={[0.06, 0.055, 0.48, 6]} />
        </mesh>
        <mesh position={[0, -0.46, 0.02]} material={skinMat}>
          <sphereGeometry args={[0.055, 6, 6]} />
        </mesh>

        {/* Hanging Hand Lantern */}
        <group ref={lanternRef} position={[0, -0.52, 0.08]}>
          <mesh position={[0, -0.06, 0]} material={metalMat}>
            <cylinderGeometry args={[0.02, 0.02, 0.12, 5]} />
          </mesh>
          <mesh position={[0, -0.14, 0]} material={metalMat}>
            <coneGeometry args={[0.11, 0.08, 6]} />
          </mesh>
          <mesh position={[0, -0.24, 0]} material={glowMat}>
            <cylinderGeometry args={[0.075, 0.065, 0.16, 6]} />
          </mesh>
          <mesh position={[0, -0.33, 0]} material={metalMat}>
            <cylinderGeometry args={[0.09, 0.08, 0.04, 6]} />
          </mesh>
          <pointLight
            ref={lanternLightRef}
            position={[0.05, -0.24, 0.12]}
            color="#FFB44A"
            intensity={10.5}
            distance={10}
            decay={2}
            castShadow={false}
          />
        </group>
      </group>

      {/* Neck & Head Assembly */}
      <mesh position={[0, 1.50, 0]} material={skinMat}>
        <cylinderGeometry args={[0.07, 0.08, 0.12, 6]} />
      </mesh>
      <group ref={headRef} position={[0, 1.68, 0]}>
        <mesh castShadow material={skinMat}>
          <boxGeometry args={[0.26, 0.28, 0.25]} />
        </mesh>
        {/* Nose */}
        <mesh position={[0, -0.01, 0.14]} material={skinMat}>
          <boxGeometry args={[0.05, 0.07, 0.05]} />
        </mesh>
        {/* Eyes & Bushy Brows */}
        <mesh position={[-0.06, 0.03, 0.13]} material={hatMat}>
          <sphereGeometry args={[0.022, 5, 5]} />
        </mesh>
        <mesh position={[0.06, 0.03, 0.13]} material={hatMat}>
          <sphereGeometry args={[0.022, 5, 5]} />
        </mesh>
        <mesh position={[-0.06, 0.08, 0.135]} material={beardMat}>
          <boxGeometry args={[0.075, 0.025, 0.025]} />
        </mesh>
        <mesh position={[0.06, 0.08, 0.135]} material={beardMat}>
          <boxGeometry args={[0.075, 0.025, 0.025]} />
        </mesh>
        {/* Full Layered Old Man Beard */}
        <mesh position={[0, -0.11, 0.11]} material={beardMat} castShadow>
          <coneGeometry args={[0.12, 0.24, 6]} />
        </mesh>
        {/* Wide-brimmed weathered hat */}
        <mesh position={[0, 0.15, 0]} material={hatMat} castShadow>
          <cylinderGeometry args={[0.29, 0.30, 0.04, 10]} />
        </mesh>
        <mesh position={[0, 0.30, 0]} material={hatMat} castShadow>
          <cylinderGeometry args={[0.14, 0.17, 0.28, 10]} />
        </mesh>
        <mesh position={[0, 0.18, 0]} material={scarfMat}>
          <cylinderGeometry args={[0.175, 0.175, 0.05, 10]} />
        </mesh>
      </group>
    </group>
  );
}

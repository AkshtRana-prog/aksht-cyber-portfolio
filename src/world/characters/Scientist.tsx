import { useRef, useEffect, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { InteractionSystem } from '../systems/InteractionSystem';
import { DialogueManager } from '../systems/DialogueManager';
import { AudioManager } from '../../audio/proceduralAudio';

interface ScientistProps {
  position?: [number, number, number];
  onSelectProject?: (id: string) => void;
}

const SCIENTIST_TOPICS = {
  intro:
    "Welcome to Aksht's Cybersecurity Laboratory! Here we dissect threats across his multi-modal Phishing Detector, the Wazuh SIEM monitoring stack, and this procedural 3D cyber console. Choose a briefing below or inspect any workstation.",
  phishing:
    'The Phishing Detector evolved from rule-based heuristics into an AI-assisted multi-modal analyzer covering suspicious URLs, .eml email headers, security logs, PCAP packet captures, and media deepfakes.',
  wazuh:
    'In the Wazuh Home Lab, Linux virtual endpoints stream real-time telemetry to a centralized SIEM manager — enabling alert triage, integrity monitoring, and defensive detection rule tuning.',
};

export default function Scientist({ position = [1.9, 0, -15.3], onSelectProject }: ScientistProps) {
  const groupRef = useRef<THREE.Group>(null);
  const armRightRef = useRef<THREE.Group>(null);
  const armLeftRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const visorMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const clock = useRef(0);
  const playerNear = useRef(false);
  const [isTalking, setIsTalking] = useState(false);

  const labCoatMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#DFE4E2', roughness: 0.72 }), []);
  const shirtMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#274659', roughness: 0.78 }), []);
  const trouserMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2C3440', roughness: 0.85 }), []);
  const skinMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#CCA982', roughness: 0.7 }), []);
  const hairMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#696E72', roughness: 0.88 }), []);
  const tabletGlowMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#38E89A', emissive: '#1EC880', emissiveIntensity: 1.2 }),
    []
  );

  useEffect(() => {
    return DialogueManager.subscribe((st) => {
      setIsTalking(st.open && st.voice === 'scientist' && st.isSpeaking);
    });
  }, []);

  const talkScientistTopic = (topic: 'intro' | 'phishing' | 'wazuh' = 'intro') => {
    AudioManager.play('scientist-cue');
    const actions = [
      {
        label: 'Brief: Phishing Detector',
        onSelect: () => talkScientistTopic('phishing'),
      },
      {
        label: 'Brief: Wazuh SIEM',
        onSelect: () => talkScientistTopic('wazuh'),
      },
      ...(onSelectProject
        ? [
            {
              label: 'Inspect Lab Projects →',
              primary: true,
              onSelect: () => {
                DialogueManager.close();
                onSelectProject(topic === 'wazuh' ? 'wazuh-home-lab' : 'phishing-detector');
              },
            },
          ]
        : []),
    ];

    DialogueManager.open({
      speaker: 'Dr. Cyber · Lab Researcher',
      voice: 'scientist',
      text: SCIENTIST_TOPICS[topic],
      actions,
    });
  };

  useEffect(() => {
    const pos = new THREE.Vector3(...position);
    InteractionSystem.register({
      id: 'scientist',
      label: 'Lab Researcher (Dr. Cyber)',
      prompt: 'Talk to Researcher',
      kind: 'dialogue',
      position: pos,
      radius: 2.9,
      onEnterRange: () => { playerNear.current = true; },
      onExitRange: () => { playerNear.current = false; },
      onActivate: () => talkScientistTopic('intro'),
    });
    return () => InteractionSystem.unregister('scientist');
  }, [position, onSelectProject]);

  useFrame((_, delta) => {
    if (!groupRef.current || !armRightRef.current || !headRef.current) return;
    clock.current += delta;

    // Animated working + active speaking gestures
    const gestureSpeed = isTalking ? 5.2 : 2.2;
    const gestureAmp = isTalking ? 0.34 : 0.2;
    armRightRef.current.rotation.x = -0.75 + Math.sin(clock.current * gestureSpeed) * gestureAmp;
    if (armLeftRef.current) {
      armLeftRef.current.rotation.x = -0.6 + Math.cos(clock.current * 1.4) * 0.08;
    }
    groupRef.current.position.y = position[1] + Math.sin(clock.current * 1.6) * 0.012;

    const targetYaw = playerNear.current || isTalking ? -0.45 : Math.sin(clock.current * 0.6) * 0.22;
    headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, targetYaw, 0.07);
    headRef.current.rotation.x = isTalking ? Math.sin(clock.current * 7.5) * 0.05 : 0;

    if (visorMatRef.current) {
      visorMatRef.current.emissiveIntensity = isTalking
        ? 0.9 + Math.sin(clock.current * 10) * 0.4
        : 0.5;
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={[0, -0.45, 0]}
      onClick={(e) => { e.stopPropagation(); talkScientistTopic('intro'); }}
      onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = ''; }}
    >
      {/* Shoes */}
      <mesh position={[-0.1, 0.06, 0.03]} material={trouserMat}>
        <boxGeometry args={[0.13, 0.12, 0.23]} />
      </mesh>
      <mesh position={[0.1, 0.06, 0.03]} material={trouserMat}>
        <boxGeometry args={[0.13, 0.12, 0.23]} />
      </mesh>
      {/* Trousers */}
      <mesh position={[-0.1, 0.34, 0]} castShadow material={trouserMat}>
        <boxGeometry args={[0.13, 0.44, 0.15]} />
      </mesh>
      <mesh position={[0.1, 0.34, 0]} castShadow material={trouserMat}>
        <boxGeometry args={[0.13, 0.44, 0.15]} />
      </mesh>
      {/* Shirt + Long White Lab Coat */}
      <mesh position={[0, 0.92, 0.04]} material={shirtMat}>
        <boxGeometry args={[0.36, 0.56, 0.20]} />
      </mesh>
      <mesh position={[0, 0.84, -0.01]} castShadow material={labCoatMat}>
        <boxGeometry args={[0.44, 0.72, 0.25]} />
      </mesh>

      {/* Left Arm holding Diagnostic Tablet */}
      <group ref={armLeftRef} position={[-0.27, 1.12, 0.02]}>
        <mesh position={[0, -0.2, 0]} castShadow material={labCoatMat}>
          <boxGeometry args={[0.12, 0.44, 0.13]} />
        </mesh>
        <mesh position={[0.04, -0.44, 0.16]} rotation={[0.4, 0, 0]} material={trouserMat}>
          <boxGeometry args={[0.24, 0.025, 0.18]} />
        </mesh>
        <mesh position={[0.04, -0.425, 0.16]} rotation={[0.4, 0, 0]} material={tabletGlowMat}>
          <boxGeometry args={[0.20, 0.008, 0.14]} />
        </mesh>
      </group>

      {/* Right Arm (animated) */}
      <group ref={armRightRef} position={[0.27, 1.12, 0.02]}>
        <mesh position={[0, -0.2, 0]} castShadow material={labCoatMat}>
          <boxGeometry args={[0.12, 0.44, 0.13]} />
        </mesh>
        <mesh position={[0, -0.44, 0]} material={skinMat}>
          <sphereGeometry args={[0.052, 6, 6]} />
        </mesh>
      </group>

      {/* Neck & Head */}
      <mesh position={[0, 1.24, 0]} material={skinMat}>
        <cylinderGeometry args={[0.065, 0.075, 0.1, 6]} />
      </mesh>
      <group ref={headRef} position={[0, 1.42, 0]}>
        <mesh castShadow material={skinMat}>
          <boxGeometry args={[0.25, 0.27, 0.23]} />
        </mesh>
        <mesh position={[0, 0.15, 0]} material={hairMat}>
          <boxGeometry args={[0.28, 0.1, 0.26]} />
        </mesh>
        {/* Glowing Cyber Safety Goggles / Glasses (pulses when speaking!) */}
        <mesh position={[-0.065, 0.02, 0.125]}>
          <boxGeometry args={[0.09, 0.055, 0.02]} />
          <meshStandardMaterial ref={visorMatRef} color="#64DFEE" emissive="#2EA8B8" emissiveIntensity={0.5} transparent opacity={0.8} />
        </mesh>
        <mesh position={[0.065, 0.02, 0.125]}>
          <boxGeometry args={[0.09, 0.055, 0.02]} />
          <meshStandardMaterial color="#64DFEE" emissive="#2EA8B8" emissiveIntensity={isTalking ? 1.0 : 0.5} transparent opacity={0.8} />
        </mesh>
        <mesh position={[0, 0.02, 0.125]} material={trouserMat}>
          <boxGeometry args={[0.04, 0.015, 0.02]} />
        </mesh>
      </group>
    </group>
  );
}

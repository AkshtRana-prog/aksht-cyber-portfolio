import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface SwampWaterProps {
  segments?: number;
}

const WATER_VERTEX = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorldPos;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    float w1 = sin(worldPosition.x * 0.65 + uTime * 1.1) * cos(worldPosition.z * 0.55 + uTime * 0.85);
    float w2 = sin((worldPosition.x + worldPosition.z) * 1.3 - uTime * 1.4);
    worldPosition.y += w1 * 0.025 + w2 * 0.01;
    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const WATER_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  varying vec3 vWorldPos;
  varying vec2 vUv;

  vec2 rippleNormal(vec2 p, float t) {
    float n1 = sin(p.x * 2.5 + t * 1.5) * cos(p.y * 2.2 - t * 1.15);
    float n2 = cos(p.x * 4.8 - p.y * 3.9 + t * 2.0);
    float dBoat = length(p - vec2(-5.1, 8.6));
    float boatWave = sin(dBoat * 4.2 - t * 2.4) * exp(-dBoat * 0.28);
    return vec2(n1 * 0.085 + n2 * 0.04 + boatWave * 0.08, n1 * 0.075 - n2 * 0.045 + boatWave * 0.08);
  }

  void main() {
    vec2 p = vWorldPos.xz;
    vec2 r = rippleNormal(p, uTime);
    vec3 normal = normalize(vec3(r.x, 1.0, r.y));
    vec3 viewDir = normalize(cameraPosition - vWorldPos);

    float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 2.8);

    // Rich dark teal/green swamp water with cool moonlight sky bounce
    vec3 deepWater = vec3(0.055, 0.175, 0.155);
    vec3 skyReflect = vec3(0.18, 0.34, 0.36);
    vec3 col = mix(deepWater, skyReflect, fresnel * 0.72 + 0.14);

    // Moonlight directional specular glints
    vec3 moonDir = normalize(vec3(0.45, 0.52, 0.42));
    vec3 halfMoon = normalize(moonDir + viewDir);
    float moonSpec = pow(max(dot(normal, halfMoon), 0.0), 36.0);
    col += vec3(0.76, 0.90, 0.98) * moonSpec * 0.9;

    // Warm mansion windows & porch light reflection column across water (Note: p.y is world Z!)
    float winBandX = exp(-pow(p.x * 0.22, 2.0));
    float winDistZ = smoothstep(-5.0, -0.5, p.y) * exp(-max(0.0, p.y + 1.5) * 0.085);
    float rippleStreak = 0.55 + 0.45 * sin(p.x * 3.5 + r.x * 16.0 + uTime * 1.8);
    col += vec3(0.98, 0.65, 0.24) * winBandX * winDistZ * rippleStreak * 0.65;

    // Walkway lantern reflections in water on both sides of bridge
    for (int i = 0; i < 3; i++) {
      float lz = float(i) * 4.9 - 0.3;
      float dL = length(p - vec2(-1.85, lz));
      float dR = length(p - vec2(1.85, lz));
      float glow = exp(-dL * 0.48) + exp(-dR * 0.48);
      col += vec3(1.0, 0.68, 0.26) * glow * (0.34 + 0.14 * sin(p.y * 5.5 + uTime * 2.4));
    }

    // Smooth exponential distance fog
    float dist = length(cameraPosition - vWorldPos);
    float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * dist * dist);
    col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

    gl_FragColor = vec4(col, 0.90);
  }
`;

export default function SwampWater({ segments = 48 }: SwampWaterProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uFogColor: { value: new THREE.Color('#11241E') },
      uFogDensity: { value: 0.017 },
    }),
    []
  );

  useFrame((_, delta) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value += delta;
    }
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[140, 140, segments, segments]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={WATER_VERTEX}
        fragmentShader={WATER_FRAGMENT}
        uniforms={uniforms}
        transparent
      />
    </mesh>
  );
}

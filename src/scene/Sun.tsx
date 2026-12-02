import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useSunTexture } from "./planetTextures";

interface SunProps {
  paused: boolean;
  speed: number;
}

export function Sun({ paused, speed }: SunProps) {
  const glowRef = useRef<THREE.Mesh>(null);
  const coronaRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const map = useSunTexture();

  useFrame((state, delta) => {
    if (paused) return;
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.02 * speed;
    }
    const t = state.clock.elapsedTime;
    if (glowRef.current) {
      glowRef.current.scale.setScalar(1 + Math.sin(t * 1.3) * 0.025);
    }
    if (coronaRef.current) {
      coronaRef.current.scale.setScalar(1 + Math.sin(t * 0.8 + 1.5) * 0.035);
    }
  });

  return (
    <group>
      {/* Wide, faint corona */}
      <mesh ref={coronaRef}>
        <sphereGeometry args={[13.2, 32, 32]} />
        <meshBasicMaterial
          color="#ff9a2a"
          transparent
          opacity={0.07}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      {/* Inner pulsing glow */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[9.6, 32, 32]} />
        <meshBasicMaterial
          color="#ffb84d"
          transparent
          opacity={0.16}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      {/* Photosphere */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[8, 64, 64]} />
        <meshBasicMaterial
          map={map}
          color="#fffbe8"
          toneMapped={false}
        />
      </mesh>
      <pointLight
        color="#fff3e0"
        intensity={2600}
        distance={450}
        decay={1.6}
      />
    </group>
  );
}

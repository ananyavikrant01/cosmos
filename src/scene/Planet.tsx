import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import type { PlanetInfo } from "@/data/planets";
import { PlanetBody } from "./PlanetBody";

interface PlanetProps {
  planet: PlanetInfo;
  /** Shared orbital angles, advanced by the parent each frame */
  orbitAnglesRef: React.MutableRefObject<number[]>;
  elapsedDaysRef: { current: number };
  index: number;
  paused: boolean;
  realistic: boolean;
  showLabels: boolean;
  isSelected: boolean;
  isFocused: boolean;
  onSelect: (planet: PlanetInfo) => void;
  onFocus: (planet: PlanetInfo) => void;
}

export function Planet({
  planet,
  orbitAnglesRef,
  elapsedDaysRef,
  index,
  paused,
  realistic,
  showLabels,
  isSelected,
  isFocused,
  onSelect,
  onFocus,
}: PlanetProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (groupRef.current) {
      const angle = orbitAnglesRef.current[index];
      groupRef.current.position.set(
        Math.cos(angle) * planet.orbitRadius,
        0,
        Math.sin(angle) * planet.orbitRadius,
      );
    }
  });

  const labelStyle = isSelected
    ? "text-amber-100 border-amber-200/60 bg-black/70"
    : isFocused
      ? "text-sky-100 border-sky-200/50 bg-black/70"
      : "text-white/60 border-white/15 bg-black/55";

  return (
    <>
      <group ref={groupRef}>
        <PlanetBody
          planet={planet}
          sim={{ paused, elapsedDaysRef, realistic }}
        />

        {/* Invisible larger hit target for easy clicking */}
        <mesh
          visible={false}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(planet);
          }}
        >
          <sphereGeometry args={[planet.radius * 2.1, 12, 12]} />
        </mesh>

        {showLabels && (
          <Html
            position={[0, planet.radius * 1.75 + 0.6, 0]}
            center
            zIndexRange={[20, 0]}
            style={{ pointerEvents: "auto" }}
          >
            <button
              onClick={() => {
                onSelect(planet);
                onFocus(planet);
              }}
              className={`whitespace-nowrap rounded-full border px-2 py-[3px] text-[9px] font-medium uppercase tracking-[0.14em] leading-none backdrop-blur-sm transition-colors duration-200 hover:border-white/60 hover:text-white ${labelStyle}`}
            >
              {planet.name}
            </button>
          </Html>
        )}
      </group>

      {/* Thick, softly illuminated orbital path */}
      <OrbitRing
        orbitRadius={planet.orbitRadius}
        isFocused={isFocused}
        accent={planet.color}
      />
    </>
  );
}

function OrbitRing({
  orbitRadius,
  isFocused,
  accent,
}: {
  orbitRadius: number;
  isFocused: boolean;
  accent: string;
}) {
  const matRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame((state) => {
    if (matRef.current && isFocused) {
      const pulse = 0.55 + Math.sin(state.clock.elapsedTime * 2.2) * 0.15;
      matRef.current.opacity = pulse;
    }
  });

  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      {/* wide soft base band */}
      <mesh>
        <ringGeometry args={[orbitRadius - 0.35, orbitRadius + 0.35, 256, 1]} />
        <meshBasicMaterial
          color={accent}
          transparent
          opacity={isFocused ? 0.22 : 0.1}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      {/* crisp bright core line */}
      <mesh>
        <ringGeometry args={[orbitRadius - 0.12, orbitRadius + 0.12, 256, 1]} />
        <meshBasicMaterial
          ref={matRef}
          color={isFocused ? "#bae6fd" : "#94a3b8"}
          transparent
          opacity={isFocused ? 0.7 : 0.38}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

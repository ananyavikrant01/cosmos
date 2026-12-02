import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PlanetInfo } from "@/data/planets";
import {
  usePlanetTexture,
  useEarthCloudTexture,
  useSaturnRingTexture,
} from "./planetTextures";
import { rotationAngle } from "./simulation";

interface PlanetBodyProps {
  planet: PlanetInfo;
  /** Scale factor for the whole body (exploration view renders it larger) */
  scale?: number;
  /** Shared simulation state; when null the body spins slowly and idly */
  sim?: {
    paused: boolean;
    elapsedDaysRef: { current: number };
    realistic: boolean;
  };
  spin?: number;
  /** Higher segment count for the exploration close-up */
  detail?: boolean;
}

/**
 * The actual 3D planet body: NASA-mapped sphere + optional clouds + rings.
 * Reused by the solar system view and the planet exploration view.
 */
export function PlanetBody({
  planet,
  scale = 1,
  sim,
  spin = 1,
  detail = false,
}: PlanetBodyProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const cloudRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Group>(null);

  const map = usePlanetTexture(planet.id);
  const cloudMap = useEarthCloudTexture();
  const ringMap = useSaturnRingTexture();

  const segments = detail ? 96 : 48;
  const isEarth = planet.id === "earth";
  const isVenus = planet.id === "venus";
  const hasRings = planet.id === "saturn";

  useFrame((_, delta) => {
    if (!sim) {
      // Idle exploration spin: gentle continuous rotation
      if (meshRef.current) meshRef.current.rotation.y += delta * 0.03 * spin;
      if (cloudRef.current) cloudRef.current.rotation.y += delta * 0.042 * spin;
      return;
    }
    if (sim.paused) return;

    if (sim.realistic) {
      const angle = rotationAngle(planet, sim.elapsedDaysRef.current);
      if (meshRef.current) meshRef.current.rotation.y = angle;
      if (cloudRef.current) cloudRef.current.rotation.y = angle * 1.08;
    } else {
      if (meshRef.current) meshRef.current.rotation.y += delta * 0.015 * spin;
      if (cloudRef.current) cloudRef.current.rotation.y += delta * 0.022 * spin;
    }
  });

  return (
    <group scale={scale}>
      <group rotation={[0, 0, THREE.MathUtils.degToRad(planet.axialTilt)]}>
        {/* Venus: opaque cloud deck hides the surface entirely */}
        <mesh ref={meshRef}>
          <sphereGeometry args={[planet.radius, segments, segments]} />
          {isVenus ? (
            <meshStandardMaterial
              map={map}
              roughness={0.9}
              metalness={0}
              emissive={new THREE.Color(planet.emissiveColor)}
              emissiveIntensity={0.08}
            />
          ) : (
            <meshStandardMaterial
              map={map}
              roughness={0.92}
              metalness={0.02}
            />
          )}
        </mesh>

        {/* Earth: separate slowly counter-drifting cloud layer */}
        {isEarth && (
          <mesh ref={cloudRef}>
            <sphereGeometry args={[planet.radius * 1.018, segments, segments]} />
            <meshStandardMaterial
              alphaMap={cloudMap}
              transparent
              opacity={0.85}
              roughness={1}
              metalness={0}
              color="#ffffff"
              depthWrite={false}
            />
          </mesh>
        )}

        {/* Saturn: real ring alpha strip, correctly stretched radially */}
        {hasRings && (
          <group ref={ringRef}>
            <Rings planet={planet} ringMap={ringMap} />
          </group>
        )}
      </group>
    </group>
  );
}

/** Saturn ring built from the alpha strip texture, mapping radius -> U */
function Rings({
  planet,
  ringMap,
}: {
  planet: PlanetInfo;
  ringMap: THREE.Texture;
}) {
  const inner = planet.radius * 1.24;
  const outer = planet.radius * 2.32;

  const ringGeo = useMemo(() => {
    const geo = new THREE.RingGeometry(inner, outer, 256, 1);
    // remap UVs so the strip texture runs radially
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const t = (v.length() - inner) / (outer - inner);
      uv.setXY(i, t, (uv.getY(i) - 0.5) * 0.5 + 0.5);
    }
    return geo;
  }, [inner, outer]);

  return (
    <mesh geometry={ringGeo} rotation={[Math.PI / 2, 0, 0]}>
      <meshBasicMaterial
        map={ringMap}
        side={THREE.DoubleSide}
        transparent
        opacity={0.96}
        depthWrite={false}
      />
    </mesh>
  );
}

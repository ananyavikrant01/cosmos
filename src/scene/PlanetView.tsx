import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { PlanetInfo } from "@/data/planets";
import { PlanetBody } from "./PlanetBody";
import { Stars } from "./Stars";

/** Soft rim glow shell around the planet */
function AtmosphereGlow({
  planet,
  intensity,
}: {
  planet: PlanetInfo;
  intensity: number;
}) {
  return (
    <mesh scale={1.09}>
      <sphereGeometry args={[planet.radius, 48, 48]} />
      <shaderMaterial
        transparent
        side={THREE.BackSide}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={{
          uColor: { value: new THREE.Color(planet.color) },
          uIntensity: { value: intensity },
        }}
        vertexShader={`
          varying vec3 vNormal;
          varying vec3 vViewDir;
          void main() {
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            vNormal = normalize(normalMatrix * normal);
            vViewDir = normalize(-mvPosition.xyz);
            gl_Position = projectionMatrix * mvPosition;
          }
        `}
        fragmentShader={`
          uniform vec3 uColor;
          uniform float uIntensity;
          varying vec3 vNormal;
          varying vec3 vViewDir;
          void main() {
            float rim = pow(1.0 - abs(dot(vNormal, vViewDir)), 2.2);
            gl_FragColor = vec4(uColor, rim * uIntensity);
          }
        `}
      />
    </mesh>
  );
}

interface PlanetViewProps {
  planet: PlanetInfo;
  resetSignal: number;
}

/**
 * Individual planet exploration view: the actual 3D planet body, large and
 * centred. Drag rotates the camera around it, wheel zooms. A fly-in transition
 * plays on mount and whenever resetSignal changes.
 */
export function PlanetView({ planet, resetSignal }: PlanetViewProps) {
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  const { camera } = useThree();

  const defaultPos = useMemoVector3(
    planet.radius * 3.6,
    planet.radius * 1.1,
    planet.radius * 3,
  );
  const transitioning = useRef(true);

  useEffect(() => {
    // fly-in on mount and on reset
    transitioning.current = true;
  }, [resetSignal, planet.id]);

  useFrame((_, delta) => {
    const controls = controlsRef.current as unknown as {
      target: THREE.Vector3;
      update: () => void;
    } | null;
    if (!controls) return;
    if (transitioning.current) {
      controls.target.lerp(ORIGIN, Math.min(1, delta * 3));
      camera.position.lerp(defaultPos, Math.min(1, delta * 3));
      if (camera.position.distanceTo(defaultPos) < 0.3) {
        transitioning.current = false;
      }
    }
    controls.update();
  });

  return (
    <>
      <color attach="background" args={["#000003"]} />
      <ambientLight intensity={0.16} />
      <directionalLight
        position={[40, 14, 22]}
        intensity={3.1}
        color="#fff4e0"
        castShadow
      />
      <directionalLight
        position={[-25, -8, -15]}
        intensity={0.18}
        color="#7dd3fc"
      />

      <Stars />

      <PlanetBody planet={planet} detail />
      <AtmosphereGlow planet={planet} intensity={planet.category === "rocky" ? 0.55 : 0.95} />

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.08}
        enablePan={false}
        minDistance={planet.radius * 1.15}
        maxDistance={planet.radius * 14}
        rotateSpeed={0.6}
        zoomSpeed={0.8}
        onStart={() => {
          transitioning.current = false;
        }}
      />
    </>
  );
}

const ORIGIN = new THREE.Vector3(0, 0, 0);

function useMemoVector3(x: number, y: number, z: number) {
  return useMemo(() => new THREE.Vector3(x, y, z), [x, y, z]);
}

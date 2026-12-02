import { useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { PLANETS, type PlanetInfo } from "@/data/planets";
import { advanceOrbits } from "./simulation";
import { Sun } from "./Sun";
import { Planet } from "./Planet";
import { Stars } from "./Stars";

interface SolarSystemProps {
  paused: boolean;
  /** Simulation acceleration: 0 = static mode, >0 = realistic orbit mode */
  acceleration: number;
  realistic: boolean;
  showLabels: boolean;
  focusedId: string | null;
  onExplore: (planet: PlanetInfo) => void;
  onFocus: (planet: PlanetInfo) => void;
  resetSignal: number;
  /** Refs shared with the App so sim time can be displayed in the HUD */
  orbitAnglesRef: React.MutableRefObject<number[]>;
  elapsedDaysRef: React.MutableRefObject<number>;
}

export function SolarSystem({
  paused,
  acceleration,
  realistic,
  showLabels,
  focusedId,
  onExplore,
  onFocus,
  resetSignal,
  orbitAnglesRef,
  elapsedDaysRef,
}: SolarSystemProps) {
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  const { camera } = useThree();

  const targetPos = useRef(new THREE.Vector3(0, 0, 0));
  const desiredCam = useRef(new THREE.Vector3(0, 55, 110));
  const transitioning = useRef(false);

  // Single frame loop: advance simulation, then run camera transitions
  useFrame((_, delta) => {
    advanceOrbits(
      orbitAnglesRef.current,
      elapsedDaysRef,
      PLANETS,
      delta,
      acceleration,
      paused,
    );

    const controls = controlsRef.current as unknown as {
      target: THREE.Vector3;
      update: () => void;
    } | null;

    if (focusedId) {
      if (focusedId === "sun") {
        targetPos.current.set(0, 0, 0);
        desiredCam.current.set(0, 14, 30);
      } else {
        const pIndex = PLANETS.findIndex((pl) => pl.id === focusedId);
        const p = pIndex >= 0 ? PLANETS[pIndex] : undefined;
        if (p) {
          const angle = orbitAnglesRef.current[pIndex];
          targetPos.current.set(
            Math.cos(angle) * p.orbitRadius,
            0,
            Math.sin(angle) * p.orbitRadius,
          );
          desiredCam.current
            .copy(targetPos.current)
            .add(new THREE.Vector3(0, p.radius * 3 + 3, p.radius * 6 + 6));
        }
      }
    }

    if (controls) {
      if (transitioning.current || focusedId) {
        controls.target.lerp(targetPos.current, Math.min(1, delta * 3));
        camera.position.lerp(desiredCam.current, Math.min(1, delta * 3));
        if (
          transitioning.current &&
          camera.position.distanceTo(desiredCam.current) < 1.5
        ) {
          transitioning.current = false;
        }
      }
      controls.update();
    }
  });

  // Reset: zoom back out to the overview
  useEffect(() => {
    if (resetSignal === 0) return;
    targetPos.current.set(0, 0, 0);
    desiredCam.current.set(0, 55, 110);
    transitioning.current = true;
  }, [resetSignal]);

  return (
    <>
      <color attach="background" args={["#000005"]} />
      <fog attach="fog" args={["#000005", 250, 600]} />

      <ambientLight intensity={0.12} />
      <hemisphereLight intensity={0.05} color="#3b82f6" groundColor="#0f0f1a" />

      <Stars />

      <Sun paused={paused} speed={realistic ? acceleration : 1} />

      {/* Sun click target -> opens sun info / exploration */}
      <mesh
        visible={false}
        onClick={(e) => {
          e.stopPropagation();
          const sun = { id: "sun", name: "Sun" } as PlanetInfo;
          onFocus(sun);
        }}
      >
        <sphereGeometry args={[7.2, 24, 24]} />
      </mesh>

      {PLANETS.map((planet, index) => (
        <Planet
          key={planet.id}
          planet={planet}
          orbitAnglesRef={orbitAnglesRef}
          elapsedDaysRef={elapsedDaysRef}
          index={index}
          paused={paused}
          realistic={realistic}
          showLabels={showLabels}
          isSelected={false}
          isFocused={focusedId === planet.id}
          onSelect={onExplore}
          onFocus={onFocus}
        />
      ))}

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.06}
        minDistance={8}
        maxDistance={320}
        maxPolarAngle={Math.PI * 0.92}
        onStart={() => {
          transitioning.current = false;
        }}
      />
    </>
  );
}

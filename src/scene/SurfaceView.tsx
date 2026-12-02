import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { PlanetInfo } from "@/data/planets";
import { createTerrainHeight, generateCloudTexture } from "./textures";

/** First-person WASD + mouse-drag look controller over a heightfield */
function useFirstPerson(planet: PlanetInfo) {
  const { camera, gl } = useThree();
  const keys = useRef<Record<string, boolean>>({});
  const yaw = useRef(Math.PI * 0.25);
  const pitch = useRef(-0.12);
  const dragging = useRef(false);
  const last = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const el = gl.domElement;
    const down = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
    };
    const up = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };
    const pointerDown = (e: PointerEvent) => {
      dragging.current = true;
      last.current = { x: e.clientX, y: e.clientY };
    };
    const pointerUp = () => {
      dragging.current = false;
    };
    const pointerMove = (e: PointerEvent) => {
      if (!dragging.current) return;
      yaw.current -= (e.clientX - last.current.x) * 0.0035;
      pitch.current = THREE.MathUtils.clamp(
        pitch.current - (e.clientY - last.current.y) * 0.0035,
        -1.2,
        1.2,
      );
      last.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    el.addEventListener("pointerdown", pointerDown);
    window.addEventListener("pointerup", pointerUp);
    window.addEventListener("pointermove", pointerMove);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      el.removeEventListener("pointerdown", pointerDown);
      window.removeEventListener("pointerup", pointerUp);
      window.removeEventListener("pointermove", pointerMove);
    };
  }, [gl]);

  useFrame((_, delta) => {
    const speed = (keys.current["ShiftLeft"] ? 26 : 13) * delta;
    const forward = new THREE.Vector3(
      -Math.sin(yaw.current),
      0,
      -Math.cos(yaw.current),
    );
    const right = new THREE.Vector3(
      Math.cos(yaw.current),
      0,
      -Math.sin(yaw.current),
    );
    const move = new THREE.Vector3();
    if (keys.current["KeyW"] || keys.current["ArrowUp"])
      move.add(forward.clone().multiplyScalar(speed));
    if (keys.current["KeyS"] || keys.current["ArrowDown"])
      move.sub(forward.clone().multiplyScalar(speed));
    if (keys.current["KeyA"] || keys.current["ArrowLeft"])
      move.sub(right.clone().multiplyScalar(speed));
    if (keys.current["KeyD"] || keys.current["ArrowRight"])
      move.add(right.clone().multiplyScalar(speed));

    camera.position.add(move);

    // keep the walker above the terrain / cloud deck
    const minY = planet.category === "rocky" ? 2.4 : 1.2;
    camera.position.y = Math.max(camera.position.y, minY);

    camera.rotation.order = "YXZ";
    camera.rotation.y = yaw.current;
    camera.rotation.x = pitch.current;
  });
}

const SURFACE_PALETTES: Record<string, { low: string; high: string; sky: string }> = {
  mercury: { low: "#4a3a2c", high: "#9c7a5b", sky: "#0a0806" },
  venus: { low: "#a4763a", high: "#e8c37e", sky: "#c78f3d" },
  earth: { low: "#2d5a27", high: "#8a7a55", sky: "#87b5d8" },
  mars: { low: "#5e230a", high: "#c1440e", sky: "#a3552b" },
};

function SurfaceTerrain({ planet }: { planet: PlanetInfo }) {
  const palette = SURFACE_PALETTES[planet.id] ?? {
    low: "#3a3a3a",
    high: planet.color,
    sky: "#050505",
  };

  const geometry = useMemo(() => {
    const size = 340;
    const segments = 180;
    const geo = new THREE.PlaneGeometry(size, size, segments, segments);
    const height = createTerrainHeight(
      planet.id.split("").reduce((a, c) => a + c.charCodeAt(0), 0),
    );
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const low = new THREE.Color(palette.low);
    const high = new THREE.Color(palette.high);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const h = height(x, y);
      pos.setZ(i, h);
      // vertex colour by altitude
      const t = THREE.MathUtils.clamp(h / 8, 0, 1);
      const c = low.clone().lerp(high, t);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, [planet.id, palette.low, palette.high]);

  return (
    <mesh geometry={geometry} position={[0, -2.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <meshStandardMaterial vertexColors roughness={0.95} metalness={0} />
    </mesh>
  );
}

/** Scattered terrain rocks/craters for depth cues */
function SurfaceRocks({ planet }: { planet: PlanetInfo }) {
  const rocks = useMemo(() => {
    const rng = (n: number) => {
      const x = Math.sin(n * 127.1 + planet.id.length * 311.7) * 43758.5453;
      return x - Math.floor(x);
    };
    return Array.from({ length: 60 }, (_, i) => ({
      pos: [(rng(i) - 0.5) * 300, 0, (rng(i + 100) - 0.5) * 300] as const,
      scale: 0.6 + rng(i + 200) * 2.4,
      rot: rng(i + 300) * Math.PI,
    }));
  }, [planet.id]);

  return (
    <group>
      {rocks.map((r, i) => (
        <mesh
          key={i}
          position={[r.pos[0], -2.2 + r.scale * 0.3, r.pos[2]]}
          scale={r.scale}
          rotation={[0, r.rot, 0]}
        >
          <dodecahedronGeometry args={[0.7, 0]} />
          <meshStandardMaterial color={planet.color} roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
}

/** Drifting cloud puffs the camera flies through */
function CloudPuffs({ planet }: { planet: PlanetInfo }) {
  const texture = useMemo(
    () =>
      generateCloudTexture(
        planet.color,
        planet.id.split("").reduce((a, c) => a + c.charCodeAt(0), 0),
      ),
    [planet],
  );
  const groupRef = useRef<THREE.Group>(null);

  const puffs = useMemo(() => {
    const rng = (n: number) => {
      const x = Math.sin(n * 91.7 + 47.3) * 12345.678;
      return x - Math.floor(x);
    };
    return Array.from({ length: 90 }, (_, i) => ({
      pos: [
        (rng(i) - 0.5) * 260,
        -14 + rng(i + 50) * 40,
        (rng(i + 100) - 0.5) * 260,
      ] as const,
      scale: 18 + rng(i + 150) * 26,
    }));
  }, []);

  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.position.x += delta * 1.2;
  });

  return (
    <group ref={groupRef}>
      {puffs.map((p, i) => (
        <mesh key={i} position={[p.pos[0], p.pos[1], p.pos[2]]}>
          <sphereGeometry args={[p.scale, 16, 16]} />
          <meshStandardMaterial
            map={texture}
            transparent
            opacity={0.35}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

interface SurfaceViewProps {
  planet: PlanetInfo;
}

export function SurfaceView({ planet }: SurfaceViewProps) {
  useFirstPerson(planet);
  const { camera } = useThree();
  const palette = SURFACE_PALETTES[planet.id];
  const isRocky = planet.category === "rocky";

  useEffect(() => {
    camera.position.set(0, 4, 0);
    return () => {
      camera.rotation.set(0, 0, 0);
    };
  }, [camera]);

  return (
    <>
      <color attach="background" args={[palette?.sky ?? "#020204"]} />
      <fog attach="fog" args={[palette?.sky ?? "#050505", isRocky ? 40 : 8, isRocky ? 260 : 90]} />
      <ambientLight intensity={isRocky ? 0.5 : 0.75} />
      <directionalLight position={[60, 40, 20]} intensity={isRocky ? 1.6 : 0.9} />

      {isRocky ? (
        <>
          <SurfaceTerrain planet={planet} />
          <SurfaceRocks planet={planet} />
        </>
      ) : (
        <CloudPuffs planet={planet} />
      )}

      {/* crosshair */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/70" />
    </>
  );
}

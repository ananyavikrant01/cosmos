import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** Twinkling starfield built from two rotating point clouds */
export function Stars() {
  const groupRef = useRef<THREE.Group>(null);

  const { bright, dim } = useMemo(() => {
    const make = (count: number, spread: number, size: number) => {
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        // shell distribution far away
        const r = spread * (0.55 + Math.random() * 0.45);
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.cos(phi);
        positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

        const tint = new THREE.Color();
        const roll = Math.random();
        if (roll > 0.85) tint.set("#aaccff");
        else if (roll > 0.7) tint.set("#ffddaa");
        else tint.set("#ffffff");
        tint.multiplyScalar(0.5 + Math.random() * 0.5);
        colors[i * 3] = tint.r;
        colors[i * 3 + 1] = tint.g;
        colors[i * 3 + 2] = tint.b;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      const mat = new THREE.PointsMaterial({
        size,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        sizeAttenuation: true,
      });
      return new THREE.Points(geo, mat);
    };
    return { bright: make(2500, 600, 1.6), dim: make(6000, 500, 0.8) };
  }, []);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.004;
      groupRef.current.rotation.x += delta * 0.0012;
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={bright} />
      <primitive object={dim} />
    </group>
  );
}

import { useLoader } from "@react-three/fiber";
import {
  TextureLoader,
  SRGBColorSpace,
  RepeatWrapping,
  type Texture,
} from "three";

/** Local NASA-derived texture maps (solarsystemscope.com, CC BY 4.0) */
const BASE = "/textures";

export const PLANET_TEXTURE_FILES: Record<string, string> = {
  mercury: `${BASE}/2k_mercury.jpg`,
  venus: `${BASE}/2k_venus_atmosphere.jpg`,
  earth: `${BASE}/2k_earth_daymap.jpg`,
  mars: `${BASE}/2k_mars.jpg`,
  jupiter: `${BASE}/2k_jupiter.jpg`,
  saturn: `${BASE}/2k_saturn.jpg`,
  uranus: `${BASE}/2k_uranus.jpg`,
  neptune: `${BASE}/2k_neptune.jpg`,
};

const configured = new Set<string>();

function setup(tex: Texture): Texture {
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  tex.wrapS = RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/** Suspense-friendly texture hooks; configured once per file */
export function usePlanetTexture(planetId: string): Texture {
  const file = PLANET_TEXTURE_FILES[planetId] ?? `${BASE}/2k_mercury.jpg`;
  const tex = useLoader(TextureLoader, file);
  if (!configured.has(file)) {
    setup(tex);
    configured.add(file);
  }
  return tex;
}

export function useEarthCloudTexture(): Texture {
  const file = `${BASE}/2k_earth_clouds.jpg`;
  const tex = useLoader(TextureLoader, file);
  if (!configured.has(file)) {
    setup(tex);
    configured.add(file);
  }
  return tex;
}

export function useSaturnRingTexture(): Texture {
  const file = `${BASE}/2k_saturn_ring_alpha.png`;
  const tex = useLoader(TextureLoader, file);
  if (!configured.has(file)) {
    setup(tex);
    configured.add(file);
  }
  return tex;
}

export function useSunTexture(): Texture {
  const file = `${BASE}/2k_sun.jpg`;
  const tex = useLoader(TextureLoader, file);
  if (!configured.has(file)) {
    setup(tex);
    configured.add(file);
  }
  return tex;
}

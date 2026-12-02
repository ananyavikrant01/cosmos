import { useMemo } from "react";
import * as THREE from "three";

type Noise2D = (x: number, y: number) => number;

function makeNoise(seed = 1337): Noise2D {
  const perm = new Uint8Array(512);
  const p = new Uint8Array(256);
  let s = seed % 2147483647;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  for (let i = 0; i < 256; i++) p[i] = i;
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];

  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a: number, b: number, t: number) => a + t * (b - a);
  const grad = (hash: number, x: number, y: number) => {
    switch (hash & 3) {
      case 0: return x + y;
      case 1: return -x + y;
      case 2: return x - y;
      default: return -x - y;
    }
  };

  return (x: number, y: number) => {
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;
    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);
    const u = fade(xf);
    const v = fade(yf);
    const aa = perm[perm[X] + Y];
    const ab = perm[perm[X] + Y + 1];
    const ba = perm[perm[X + 1] + Y];
    const bb = perm[perm[X + 1] + Y + 1];
    const x1 = lerp(grad(aa, xf, yf), grad(ba, xf - 1, yf), u);
    const x2 = lerp(grad(ab, xf, yf - 1), grad(bb, xf - 1, yf - 1), u);
    return lerp(x1, x2, v);
  };
}

export type TextureStyle = "rocky" | "gas" | "ice" | "earth";

interface PlanetTextureOptions {
  baseColor: THREE.Color;
  style: TextureStyle;
  seed: number;
}

/** Procedural per-planet surface texture drawn on a canvas */
type Fbm = (x: number, y: number, octaves?: number) => number;

export function createFbm(seed: number): Fbm {
  const noise = makeNoise(Math.abs(seed) * 977 + 13);
  return (x: number, y: number, octaves = 5) => {
    let value = 0;
    let amp = 0.5;
    let freq = 1;
    for (let o = 0; o < octaves; o++) {
      value += amp * noise(x * freq, y * freq);
      amp *= 0.5;
      freq *= 2;
    }
    return value;
  };
}

/** Deterministic terrain height for surface exploration (matches the visual terrain) */
export function createTerrainHeight(seed: number) {
  const fbm = createFbm(seed + 1);
  return (x: number, z: number): number =>
    fbm(x * 0.02, z * 0.02, 5) * 7 +
    fbm(x * 0.09, z * 0.09, 4) * 2.2 +
    fbm(x * 0.3, z * 0.3, 3) * 0.5;
}

export function generatePlanetTexture(
  hexColor: string,
  style: TextureStyle,
  seed: number,
): THREE.CanvasTexture {
  const fbm = createFbm(seed + 3);

  const width = 1024;
  const height = 512;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const base = new THREE.Color(hexColor);

  const img = ctx.createImageData(width, height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const u = x / width;
      const v = y / height;

      let r = base.r;
      let g = base.g;
      let b = base.b;
      let shade = 0;

      if (style === "gas") {
        // Horizontal bands with slight turbulence (Jupiter / Saturn)
        const turb = fbm(u * 6, v * 24, 4) * 0.08;
        const band = Math.sin((v + turb) * Math.PI * 14 + seed);
        shade = band * 0.22 + fbm(u * 14, v * 40, 3) * 0.1;
        // Great Red Spot style swirl
        const dx = (u - (0.3 + seed * 0.1)) * 2.2;
        const dy = (v - 0.62) * 7;
        const spot = Math.exp(-(dx * dx + dy * dy) * 3);
        r = Math.min(1, r + spot * 0.25);
        g = Math.max(0, g - spot * 0.1);
        b = Math.max(0, b - spot * 0.15);
      } else if (style === "earth") {
        const continent = fbm(u * 4, v * 4, 6);
        const land = continent > 0.02;
        if (land) {
          r = 0.16 + fbm(u * 10, v * 10, 3) * 0.12;
          g = 0.34 + fbm(u * 12 + 5, v * 12 + 5, 3) * 0.16;
          b = 0.12;
          // polar caps
          const polar = Math.abs(v - 0.5) > 0.42 ? (Math.abs(v - 0.5) - 0.42) / 0.08 : 0;
          r = r + (base.r - r) * polar;
          g = g + (base.g - g) * polar;
          b = b + (base.b - b) * polar;
        } else {
          const deep = Math.min(1, (0.02 - continent) * 4);
          r = base.r * (1 - deep * 0.45);
          g = base.g * (1 - deep * 0.25);
          b = base.b;
          // shallow water glow near coasts
          if (continent > -0.02) {
            r += 0.05;
            g += 0.1;
            b += 0.05;
          }
        }
        // cloud swirls baked lightly
        const cloud = fbm(u * 8 + 40, v * 8 + 40, 4);
        if (cloud > 0.14) {
          const c = Math.min(0.55, (cloud - 0.14) * 3);
          r = r + (0.95 - r) * c;
          g = g + (0.95 - g) * c;
          b = b + (0.95 - b) * c;
        }
      } else if (style === "ice") {
        const n = fbm(u * 10, v * 10, 5);
        shade = n * 0.3;
        b = Math.min(1, b + n * 0.1);
      } else {
        // rocky: cratered / dusty surface
        const n = fbm(u * 12, v * 12, 5);
        shade = n * 0.35;
        const crater = fbm(u * 60, v * 60, 2) > 0.2 ? -0.12 : 0;
        shade += crater;
      }

      r = THREE.MathUtils.clamp(r + shade, 0, 1);
      g = THREE.MathUtils.clamp(g + shade, 0, 1);
      b = THREE.MathUtils.clamp(b + shade, 0, 1);

      img.data[i] = Math.round(r * 255);
      img.data[i + 1] = Math.round(g * 255);
      img.data[i + 2] = Math.round(b * 255);
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

/** Soft cloud sheet with alpha, used for atmospheric flight layers */
export function generateCloudTexture(
  tintHex: string,
  seed: number,
): THREE.CanvasTexture {
  const fbm = createFbm(seed + 17);
  const width = 1024;
  const height = 512;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const tint = new THREE.Color(tintHex);

  const img = ctx.createImageData(width, height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const u = x / width;
      const v = y / height;
      // stretched horizontally to look like wind-sheared cloud bands
      const n = fbm(u * 5, v * 14, 5);
      const band = Math.sin((v + n * 0.15) * Math.PI * 10 + seed) * 0.5 + 0.5;
      const density = THREE.MathUtils.clamp(n * 0.9 + band * 0.35 - 0.35, 0, 1);
      const shade = 0.8 + fbm(u * 20 + 7, v * 30 + 7, 3) * 0.35;
      img.data[i] = Math.round(Math.min(1, tint.r * shade + 0.25) * 255);
      img.data[i + 1] = Math.round(Math.min(1, tint.g * shade + 0.25) * 255);
      img.data[i + 2] = Math.round(Math.min(1, tint.b * shade + 0.25) * 255);
      img.data[i + 3] = Math.round(density * 235);
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

interface RingTextureOptions {
  innerColor: string;
}

export function generateRingTexture(innerColor: string): THREE.CanvasTexture {
  const width = 512;
  const height = 64;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const base = new THREE.Color(innerColor);
  const noise = makeNoise();

  for (let x = 0; x < width; x++) {
    const t = x / width;
    // Cassini division and density bands
    let alpha = 0.5 + 0.5 * Math.sin(t * Math.PI);
    const bandNoise = noise(t * 80, 0) * 0.5 + noise(t * 200, 10) * 0.3;
    alpha *= 0.55 + bandNoise * 0.6;
    // gaps
    if (t > 0.32 && t < 0.36) alpha *= 0.12;
    if (t > 0.62 && t < 0.64) alpha *= 0.3;
    if (t < 0.05 || t > 0.97) alpha *= 0.1;

    const shade = 0.75 + noise(t * 120, 5) * 0.4;
    ctx.fillStyle = `rgba(${Math.round(base.r * 255 * shade)},${Math.round(
      base.g * 255 * shade,
    )},${Math.round(base.b * 255 * shade)},${THREE.MathUtils.clamp(alpha, 0, 1)})`;
    ctx.fillRect(x, 0, 1, height);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Shared cache so textures are built once even with HMR re-renders */
const textureCache = new Map<string, THREE.CanvasTexture>();
export function getCachedPlanetTexture(
  hexColor: string,
  style: TextureStyle,
  seed: number,
): THREE.CanvasTexture {
  const key = `${hexColor}-${style}-${seed}`;
  let tex = textureCache.get(key);
  if (!tex) {
    tex = generatePlanetTexture(hexColor, style, seed);
    textureCache.set(key, tex);
  }
  return tex;
}

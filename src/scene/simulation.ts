import type { PlanetInfo } from "@/data/planets";

/**
 * Realistic orbit mode: each planet advances by (2π / orbitalPeriodDays) per
 * simulated day. TIME_SCALE converts real seconds into simulated days so
 * outer-planet motion stays visible during a demonstration.
 */
export const TIME_SCALE = 20; // simulated days per real second at 1x

/** Advance all orbital angles. elapsedDays drives axial rotation too. */
export function advanceOrbits(
  orbitAngles: number[],
  elapsedDaysRef: { current: number },
  planets: PlanetInfo[],
  deltaSeconds: number,
  acceleration: number,
  paused: boolean,
) {
  if (paused || acceleration === 0) return;
  const simDays = deltaSeconds * TIME_SCALE * acceleration;
  elapsedDaysRef.current += simDays;
  planets.forEach((p, i) => {
    orbitAngles[i] -= (simDays / p.orbitalPeriodDays) * Math.PI * 2;
  });
}

/** Planet spin angle in radians for a given simulated elapsed time */
export function rotationAngle(
  planet: PlanetInfo,
  elapsedDays: number,
): number {
  const turns = (elapsedDays * 24) / planet.rotationPeriodHours;
  return (turns % 1) * Math.PI * 2;
}

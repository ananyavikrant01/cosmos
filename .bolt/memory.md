# Project memory

## Product intent & audience

- COSMOS — an interactive 3D Solar System Explorer, planetarium-style.
- Audience: general users/browsers; intended to be production-worthy and visually stunning.
- Scope: all eight planets orbiting and rotating the Sun with real-time controls and info panels.

## Brand personality & voice

- Professional planetarium aesthetic; immersive, scientific but approachable.
- UI is control-driven and information-rich; emphasizes real planetary data.

## Visual design & UX direction

- Deep black space background; glowing central Sun as the real scene light source.
- Procedurally generated planet textures (no external image assets): banded gas giants (incl. Jupiter Red Spot), cratered rocky worlds, icy Neptune, Earth with continents/oceans/poles + drifting cloud layer.
- Saturn rings with gaps and density bands; visible orbital path rings; ~8,500 twinkling drifting stars.
- Responsive layout: adaptive planet quick-select rail + control bar for small screens.
- Interactions: drag-to-orbit, scroll-zoom, right-drag-pan; click planet/label/rail item opens info panel.
- Keyboard shortcuts: Space pause/resume, R reset view, Escape close panel.

## Decisions, constraints & rationale

- Stack: React 18 + Three.js + React Three Fiber + Drei + Tailwind (per user request). No UI/icon theme packages beyond Lucide.
- Constraint: React 18 requires R3F v8 (not v9); installed compatible older versions.
- Modular structure: planet data module, `Planet`, `SolarSystem` scene, info panel, control bar, `App`.
- Each planet has distinct orbital and rotation speeds; Venus and Uranus rotate retrograde for realism.
- Architecture decision: lift shared orbit angle tracking into the scene level rather than per-planet refs. Rationale: camera focus math duplicates orbit math and drifts out of sync when simulation speed changes; a single source of truth for planet positions keeps focus-following accurate.
- Speed control range: 0x–5x; includes pause/resume.
- Procedural textures chosen over image files to keep project self-contained and preview-runnable.

## Open questions & assumptions

- Visual correctness of rendered WebGL scene can't be self-verified; relies on user feedback from preview.
- "Realistic textures" implemented as procedural approximations, not photographic maps — acceptable unless user requests high-res image textures.
- Planetary data shown in info panel is real-world factual data (diameter, distance, temperature, moons, etc.).
- Assumes R3F v8 + React 18 pairing remains stable; revisit if React is upgraded.
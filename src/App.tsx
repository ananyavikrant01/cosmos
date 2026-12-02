import { useCallback, useEffect, useRef, useState, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { Orbit, Play, Pause, Telescope } from "lucide-react";
import { SolarSystem } from "@/scene/SolarSystem";
import { PlanetView } from "@/scene/PlanetView";
import { SurfaceView } from "@/scene/SurfaceView";
import { InfoPanel, type SelectionInfo } from "@/components/InfoPanel";
import { ControlBar } from "@/components/ControlBar";
import { ExploreSidebar } from "@/components/ExploreSidebar";
import { ExplorationHud } from "@/components/ExplorationHud";
import {
  PLANETS,
  formatSimulatedTime,
  type PlanetInfo,
} from "@/data/planets";

type ViewMode = "system" | "planet" | "surface";
type SimMode = "static" | "realistic";

/** Time acceleration options for realistic orbit mode (days per second) */
const TIME_STEPS = [
  { label: "1 hr/s", value: 1 / 24 },
  { label: "1 day/s", value: 1 },
  { label: "1 wk/s", value: 7 },
  { label: "1 mo/s", value: 30 },
];

const toSelection = (p: PlanetInfo | null): SelectionInfo | null => {
  if (!p) return null;
  const data = PLANETS.find((pl) => pl.id === p.id);
  if (!data) return null;
  return {
    id: data.id,
    name: data.name,
    description: data.description,
    facts: data.facts,
  };
};

export default function App() {
  const [simMode, setSimMode] = useState<SimMode>("static");
  const [paused, setPaused] = useState(false);
  const [timeStep, setTimeStep] = useState(1);
  const [showLabels, setShowLabels] = useState(true);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("system");
  const [explorePlanet, setExplorePlanet] = useState<PlanetInfo | null>(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [simClock, setSimClock] = useState(0);

  const orbitAnglesRef = useRef<number[]>(PLANETS.map((p) => p.startAngle));
  const elapsedDaysRef = useRef(0);

  const realistic = simMode === "realistic";
  const acceleration = realistic ? timeStep : 0;

  // Poll the shared sim clock for the HUD readout
  useEffect(() => {
    const id = window.setInterval(() => {
      setSimClock(elapsedDaysRef.current);
    }, 200);
    return () => window.clearInterval(id);
  }, []);

  const handleFocus = useCallback((planet: PlanetInfo) => {
    setFocusedId((current) => (current === planet.id ? null : planet.id));
  }, []);

  const handleExplore = useCallback((planet: PlanetInfo) => {
    setExplorePlanet(planet);
    setViewMode("planet");
    setFocusedId(null);
  }, []);

  const handleBackToSystem = useCallback(() => {
    setViewMode("system");
    setExplorePlanet(null);
  }, []);

  const handleReset = useCallback(() => {
    setFocusedId(null);
    setResetSignal((n) => n + 1);
  }, []);

  // Keyboard shortcuts (system view only)
  useEffect(() => {
    if (viewMode !== "system") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.key === "r" || e.key === "R") {
        handleReset();
      } else if (e.key === "Escape") {
        setFocusedId(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewMode, handleReset]);

  const selectionInfo = toSelection(
    PLANETS.find((p) => p.id === focusedId) ?? null,
  );

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-black font-sans">
      <Canvas
        camera={{ position: [0, 55, 110], fov: 50, near: 0.1, far: 2000 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.1;
        }}
        className="absolute inset-0"
      >
        {viewMode === "system" && (
          <Suspense fallback={null}>
            <SolarSystem
              paused={paused}
              acceleration={acceleration}
              realistic={realistic}
              showLabels={showLabels}
              focusedId={focusedId}
              onExplore={handleExplore}
              onFocus={handleFocus}
              resetSignal={resetSignal}
              orbitAnglesRef={orbitAnglesRef}
              elapsedDaysRef={elapsedDaysRef}
            />
          </Suspense>
        )}
        {viewMode === "planet" && explorePlanet && (
          <Suspense fallback={null}>
            <PlanetView planet={explorePlanet} resetSignal={resetSignal} />
          </Suspense>
        )}
        {viewMode === "surface" && explorePlanet && (
          <Suspense fallback={null}>
            <SurfaceView planet={explorePlanet} />
          </Suspense>
        )}
      </Canvas>

      {/* ============ SYSTEM VIEW UI ============ */}
      {viewMode === "system" && (
        <>
          <header className="pointer-events-none absolute left-0 right-0 top-0 z-20 flex items-start justify-between p-4 sm:p-6">
            <div>
              <h1 className="text-2xl font-bold tracking-[0.35em] text-white sm:text-3xl">
                COSMOS
              </h1>
              <p className="mt-1 text-[10px] uppercase tracking-[0.3em] text-slate-400 sm:text-xs">
                Interactive Solar System Explorer
              </p>
            </div>

            {/* Mode selector */}
            <div className="pointer-events-auto flex overflow-hidden rounded-xl border border-white/15 bg-black/60 backdrop-blur-xl">
              <button
                onClick={() => setSimMode("static")}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium transition-colors sm:px-4 sm:text-sm ${
                  simMode === "static"
                    ? "bg-sky-500/80 text-white"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Orbit size={14} />
                Static
              </button>
              <button
                onClick={() => setSimMode("realistic")}
                className={`flex items-center gap-1.5 border-l border-white/15 px-3 py-2 text-xs font-medium transition-colors sm:px-4 sm:text-sm ${
                  simMode === "realistic"
                    ? "bg-sky-500/80 text-white"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Telescope size={14} />
                Realistic Orbit
              </button>
            </div>
          </header>

          {/* Realistic mode HUD: elapsed sim time + velocity readouts */}
          {realistic && (
            <div className="pointer-events-none absolute right-4 top-20 z-20 rounded-xl border border-white/10 bg-black/70 px-4 py-3 backdrop-blur-xl sm:right-6 sm:top-24">
              <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400">
                Elapsed simulated time
              </p>
              <p className="mt-1 font-mono text-lg text-sky-200">
                {formatSimulatedTime(simClock)}
              </p>
              <div className="mt-2 space-y-0.5 border-t border-white/10 pt-2">
                {PLANETS.slice(0, 4).map((p) => (
                  <p key={p.id} className="text-[10px] text-slate-400">
                    {p.name} · {p.orbitalVelocityKms.toFixed(1)} km/s
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Planet quick-select rail */}
          <nav className="pointer-events-auto absolute left-1/2 top-16 z-20 flex -translate-x-1/2 gap-1 overflow-x-auto rounded-full border border-white/10 bg-black/60 px-2 py-1.5 backdrop-blur-xl sm:bottom-24 sm:left-6 sm:top-auto sm:translate-x-0 sm:flex-col sm:rounded-2xl sm:px-1.5 sm:py-2">
            {PLANETS.map((p) => (
              <button
                key={p.id}
                onClick={() => handleExplore(p)}
                className={`flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1.5 text-xs transition-all sm:rounded-xl ${
                  explorePlanet?.id === p.id
                    ? "bg-white/15 text-white"
                    : "text-slate-400 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{
                    backgroundColor: p.color,
                    boxShadow: `0 0 8px ${p.color}`,
                  }}
                />
                <span className="hidden sm:inline">{p.name}</span>
              </button>
            ))}
          </nav>

          {/* Controls */}
          <div className="pointer-events-none absolute bottom-4 left-0 right-0 z-20 flex justify-center px-4 sm:bottom-6">
            <ControlBar
              paused={paused}
              realistic={realistic}
              timeStep={timeStep}
              showLabels={showLabels}
              onTogglePause={() => setPaused((p) => !p)}
              onTimeStepChange={setTimeStep}
              onToggleLabels={() => setShowLabels((s) => !s)}
              onReset={handleReset}
            />
          </div>

          {/* Info panel for focused object */}
          {selectionInfo && (
            <div className="pointer-events-none absolute right-4 top-20 z-30 sm:right-6 sm:top-24">
              <InfoPanel
                info={selectionInfo}
                focusedId={focusedId}
                onFocus={() => setFocusedId((c) => (c ? null : selectionInfo.id))}
                onClose={() => setFocusedId(null)}
              />
            </div>
          )}
        </>
      )}

      {/* ============ PLANET EXPLORATION UI ============ */}
      {viewMode === "planet" && explorePlanet && (
        <>
          <div className="pointer-events-none absolute right-4 top-4 z-30 sm:right-6 sm:top-6">
            <ExploreSidebar
              planet={explorePlanet}
              onBack={handleBackToSystem}
              onExplore={() => setViewMode("surface")}
            />
          </div>
          <button
            onClick={handleBackToSystem}
            className="absolute left-4 top-4 z-30 rounded-xl border border-white/20 bg-black/70 px-4 py-2 text-sm font-medium text-white backdrop-blur-xl transition-colors hover:bg-white/15 sm:left-6"
          >
            ← Back to Solar System
          </button>
          <div className="pointer-events-none absolute bottom-6 left-1/2 z-20 -translate-x-1/2 rounded-xl border border-white/10 bg-black/60 px-4 py-2 text-[11px] text-slate-300 backdrop-blur-xl">
            Drag to rotate · scroll to zoom
          </div>
        </>
      )}

      {/* ============ SURFACE / ATMOSPHERE EXPLORATION UI ============ */}
      {viewMode === "surface" && explorePlanet && (
        <ExplorationHud
          planetName={explorePlanet.name}
          planetColor={explorePlanet.color}
          rocky={explorePlanet.category === "rocky"}
          onExit={() => setViewMode("planet")}
        />
      )}

      {/* Pause badge when paused in system view */}
      {viewMode === "system" && paused && (
        <div className="pointer-events-none absolute bottom-24 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-4 py-1.5 text-xs text-amber-200 backdrop-blur-xl">
          <Pause size={13} />
          Simulation paused
        </div>
      )}
      {viewMode === "system" && !paused && realistic && (
        <div className="pointer-events-none absolute bottom-24 left-1/2 z-20 hidden -translate-x-1/2 items-center gap-2 text-xs text-slate-500 sm:flex">
          <Play size={11} />
          time accelerated
        </div>
      )}
    </div>
  );
}

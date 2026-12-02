import {
  ArrowLeft,
  Telescope,
  Globe2,
  Ruler,
  Orbit,
  Clock,
  Gauge,
  Moon,
  Wind,
  Thermometer,
  Sparkles,
} from "lucide-react";
import type { PlanetInfo } from "@/data/planets";

function Row({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 border-b border-white/5 last:border-0">
      <span className="flex shrink-0 items-center gap-2 pt-0.5 text-xs text-slate-400">
        {icon}
        {label}
      </span>
      <span className="text-right text-sm font-medium leading-snug text-slate-100">
        {value}
      </span>
    </div>
  );
}

interface ExploreSidebarProps {
  planet: PlanetInfo;
  onBack: () => void;
  onExplore: () => void;
}

export function ExploreSidebar({
  planet,
  onBack,
  onExplore,
}: ExploreSidebarProps) {
  return (
    <div className="pointer-events-auto flex max-h-[calc(100vh-2rem)] w-[calc(100vw-2rem)] sm:w-[26rem] flex-col overflow-hidden rounded-2xl border border-white/10 bg-black/80 backdrop-blur-xl shadow-2xl shadow-black/60">
      <div
        className="border-b border-white/10 p-5"
        style={{ boxShadow: `inset 0 2px 0 ${planet.color}` }}
      >
        <div className="flex items-center gap-3">
          <span
            className="h-3.5 w-3.5 rounded-full"
            style={{
              backgroundColor: planet.color,
              boxShadow: `0 0 14px ${planet.color}`,
            }}
          />
          <div>
            <h2 className="text-2xl font-semibold tracking-wide text-white">
              {planet.name}
            </h2>
            <p className="text-[11px] uppercase tracking-[0.22em] text-slate-400">
              {planet.type}
            </p>
          </div>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          {planet.description}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        <Row icon={<Ruler size={14} />} label="Diameter" value={planet.facts.diameter} />
        <Row
          icon={<Orbit size={14} />}
          label="Distance from Sun"
          value={planet.facts.distanceFromSun}
        />
        <Row
          icon={<Globe2 size={14} />}
          label="Orbital period"
          value={planet.facts.orbitalPeriod}
        />
        <Row icon={<Clock size={14} />} label="Rotation period" value={planet.facts.dayLength} />
        <Row
          icon={<Gauge size={14} />}
          label="Avg. orbital velocity"
          value={`${planet.orbitalVelocityKms.toFixed(2)} km/s`}
        />
        <Row icon={<Moon size={14} />} label="Known moons" value={planet.facts.moons} />
        <Row
          icon={<Wind size={14} />}
          label="Atmosphere"
          value={planet.atmosphere}
        />
        <Row
          icon={<Thermometer size={14} />}
          label="Temperature"
          value={planet.facts.temperature}
        />

        <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] p-4">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-300">
            <Sparkles size={13} />
            Scientific highlights
          </p>
          <ul className="mt-3 space-y-2.5">
            {planet.scienceFacts.map((fact) => (
              <li
                key={fact.slice(0, 32)}
                className="flex gap-2 text-[13px] leading-relaxed text-slate-300"
              >
                <span
                  className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: planet.color }}
                />
                {fact}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex gap-2 border-t border-white/10 p-4">
        <button
          onClick={onBack}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/15 hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to Solar System
        </button>
        <button
          onClick={onExplore}
          className="flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors"
          style={{
            borderColor: `${planet.color}88`,
            backgroundColor: `${planet.color}22`,
            color: "#fff",
          }}
        >
          <Telescope size={16} />
          Explore
        </button>
      </div>
    </div>
  );
}

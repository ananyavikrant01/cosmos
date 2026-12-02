import { X, Crosshair, Moon, Thermometer, Clock, Orbit, Ruler, Sun as SunIcon } from "lucide-react";
import { PLANETS, SUN_INFO } from "@/data/planets";

export interface SelectionInfo {
  id: string;
  name: string;
  description: string;
  facts: {
    diameter: string;
    distanceFromSun: string;
    orbitalPeriod: string;
    dayLength: string;
    temperature: string;
    moons: string;
  };
}

interface InfoPanelProps {
  info: SelectionInfo;
  focusedId: string | null;
  onFocus: () => void;
  onClose: () => void;
}

function FactRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2 border-b border-white/5 last:border-0">
      <span className="flex items-center gap-2 text-xs text-slate-400">
        {icon}
        {label}
      </span>
      <span className="text-sm font-medium text-slate-100 text-right">
        {value}
      </span>
    </div>
  );
}

export function InfoPanel({
  info,
  focusedId,
  onFocus,
  onClose,
}: InfoPanelProps) {
  const isSun = info.id === "sun";
  const planet = PLANETS.find((p) => p.id === info.id);
  const accent = isSun ? "#fbbf24" : (planet?.color ?? "#38bdf8");

  return (
    <div className="pointer-events-auto w-[calc(100vw-2rem)] sm:w-96 max-h-[62vh] sm:max-h-[80vh] overflow-y-auto rounded-2xl border border-white/10 bg-black/80 backdrop-blur-xl shadow-2xl shadow-black/60">
      <div
        className="sticky top-0 flex items-start justify-between gap-3 border-b border-white/10 bg-black/70 p-5 backdrop-blur-xl"
        style={{ boxShadow: `inset 0 2px 0 ${accent}` }}
      >
        <div>
          <div className="flex items-center gap-3">
            <span
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: accent, boxShadow: `0 0 12px ${accent}` }}
            />
            <h2 className="text-xl font-semibold tracking-wide text-white">
              {info.name}
            </h2>
          </div>
          <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-400">
            {isSun ? "G-type main-sequence star" : "Planet of the Solar System"}
          </p>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Close panel"
        >
          <X size={18} />
        </button>
      </div>

      <div className="p-5">
        <p className="text-sm leading-relaxed text-slate-300">
          {info.description}
        </p>

        <div className="mt-5">
          <FactRow
            icon={<Ruler size={14} />}
            label="Diameter"
            value={info.facts.diameter}
          />
          {!isSun && (
            <FactRow
              icon={<Orbit size={14} />}
              label="Distance from Sun"
              value={info.facts.distanceFromSun}
            />
          )}
          {!isSun && (
            <FactRow
              icon={<Clock size={14} />}
              label="Orbital period"
              value={info.facts.orbitalPeriod}
            />
          )}
          <FactRow
            icon={<SunIcon size={14} />}
            label="Day length"
            value={info.facts.dayLength}
          />
          <FactRow
            icon={<Thermometer size={14} />}
            label="Temperature"
            value={info.facts.temperature}
          />
          <FactRow
            icon={<Moon size={14} />}
            label="Moons"
            value={info.facts.moons}
          />
        </div>

        {!isSun && (
          <button
            onClick={onFocus}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-sky-400/40 bg-sky-500/10 px-4 py-2.5 text-sm font-medium text-sky-200 transition-colors hover:bg-sky-500/20 hover:text-white"
          >
            <Crosshair size={16} />
            {focusedId === info.id ? "Tracking" : "Focus on planet"}
          </button>
        )}
        {isSun && focusedId === "sun" && (
          <p className="mt-4 text-center text-xs text-amber-200/80">
            Currently tracking the Sun
          </p>
        )}
      </div>
    </div>
  );
}

import { Pause, Play, Tag, EyeOff, Maximize2, FastForward } from "lucide-react";

interface ControlBarProps {
  paused: boolean;
  realistic: boolean;
  timeStep: number;
  showLabels: boolean;
  onTogglePause: () => void;
  onTimeStepChange: (step: number) => void;
  onToggleLabels: () => void;
  onReset: () => void;
}

export const TIME_STEPS = [
  { label: "1 hr/s", value: 1 / 24 },
  { label: "1 day/s", value: 1 },
  { label: "1 wk/s", value: 7 },
  { label: "1 mo/s", value: 30 },
];

export function ControlBar({
  paused,
  realistic,
  timeStep,
  showLabels,
  onTogglePause,
  onTimeStepChange,
  onToggleLabels,
  onReset,
}: ControlBarProps) {
  return (
    <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/10 bg-black/70 px-3 py-2 backdrop-blur-xl sm:gap-3 sm:px-4">
      <button
        onClick={onTogglePause}
        className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-sm text-slate-200 transition-colors hover:bg-white/15 hover:text-white"
        aria-label={paused ? "Resume simulation" : "Pause simulation"}
      >
        {paused ? <Play size={15} /> : <Pause size={15} />}
        <span className="hidden sm:inline">{paused ? "Resume" : "Pause"}</span>
      </button>

      {realistic && (
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1 text-xs uppercase tracking-wider text-slate-400 sm:flex">
            <FastForward size={12} />
            Time
          </span>
          <div className="flex overflow-hidden rounded-xl border border-white/15">
            {TIME_STEPS.map((t) => (
              <button
                key={t.label}
                onClick={() => onTimeStepChange(t.value)}
                className={`px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  timeStep === t.value
                    ? "bg-sky-500/80 text-white"
                    : "bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        onClick={onToggleLabels}
        className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-sm transition-colors ${
          showLabels
            ? "border-sky-400/50 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25"
            : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white"
        }`}
        aria-label="Toggle planet labels"
      >
        {showLabels ? <Tag size={15} /> : <EyeOff size={15} />}
        <span className="hidden sm:inline">Labels</span>
      </button>

      <button
        onClick={onReset}
        className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-sm text-slate-200 transition-colors hover:bg-white/15 hover:text-white"
        aria-label="Reset camera"
      >
        <Maximize2 size={15} />
        <span className="hidden sm:inline">Reset view</span>
      </button>
    </div>
  );
}

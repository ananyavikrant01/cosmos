import { Keyboard, MousePointer2, ArrowUpDown } from "lucide-react";

interface ExplorationHudProps {
  planetName: string;
  planetColor: string;
  onExit: () => void;
  rocky: boolean;
}

export function ExplorationHud({
  planetName,
  planetColor,
  onExit,
  rocky,
}: ExplorationHudProps) {
  return (
    <>
      <div className="pointer-events-none absolute left-1/2 top-4 z-20 -translate-x-1/2 rounded-full border border-white/15 bg-black/70 px-5 py-2 backdrop-blur-xl">
        <p className="text-sm font-medium tracking-wide text-white">
          {rocky ? "Surface" : "Atmospheric"} exploration —{" "}
          <span style={{ color: planetColor }}>{planetName}</span>
        </p>
      </div>

      <div className="pointer-events-none absolute bottom-24 left-1/2 z-20 -translate-x-1/2 rounded-xl border border-white/10 bg-black/70 px-4 py-2 backdrop-blur-xl sm:bottom-6">
        <div className="flex items-center gap-4 text-[11px] text-slate-300">
          <span className="flex items-center gap-1.5">
            <Keyboard size={13} />
            WASD / arrows to move · Shift to boost
          </span>
          <span className="flex items-center gap-1.5">
            <MousePointer2 size={13} />
            drag to look
          </span>
          {rocky && (
            <span className="hidden items-center gap-1.5 sm:flex">
              <ArrowUpDown size={13} />
              walk over terrain
            </span>
          )}
        </div>
      </div>

      <button
        onClick={onExit}
        className="absolute right-4 top-4 z-30 rounded-xl border border-white/20 bg-black/70 px-4 py-2 text-sm font-medium text-white backdrop-blur-xl transition-colors hover:bg-white/15 sm:right-6"
      >
        Exit Exploration
      </button>
    </>
  );
}

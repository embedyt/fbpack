import { Pause, Play, X } from 'lucide-react';

interface ReplayBarProps {
  frameIndex: number;
  totalFrames: number;
  currentTime?: number;
  playing: boolean;
  speed: number;
  onTogglePlay: () => void;
  onScrub: (index: number) => void;
  onChangeSpeed: (speed: number) => void;
  onExit: () => void;
}

const SPEEDS = [0.25, 0.5, 1];

export function ReplayBar({
  frameIndex,
  totalFrames,
  currentTime,
  playing,
  speed,
  onTogglePlay,
  onScrub,
  onChangeSpeed,
  onExit,
}: ReplayBarProps) {
  return (
    <div className="absolute inset-x-0 bottom-0 z-30 bg-slate-950/92 backdrop-blur-md border-t border-slate-800 px-3 sm:px-6 py-3 pb-safe">
      <div className="max-w-3xl mx-auto flex flex-col gap-2.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={playing ? 'Pause' : 'Play'}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 active:scale-95 transition-transform shrink-0"
          >
            {playing ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
          </button>

          <input
            type="range"
            min={0}
            max={Math.max(0, totalFrames - 1)}
            value={frameIndex}
            onChange={(e) => onScrub(Number(e.target.value))}
            aria-label="Replay timeline"
            className="flex-1 accent-orange-500 h-2 bg-slate-800 rounded-lg cursor-pointer"
          />

          <span className="text-xs font-mono-num text-slate-400 shrink-0 w-16 text-right">
            {(currentTime ?? frameIndex / 60).toFixed(1)}s
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-xl border border-slate-800">
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onChangeSpeed(s)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-mono-num font-medium transition-colors whitespace-nowrap shrink-0 ${
                  speed === s
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {s}×
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onExit}
            className="min-h-[44px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs sm:text-sm font-medium flex items-center gap-1.5 active:scale-95 transition-transform whitespace-nowrap shrink-0"
          >
            <X className="w-4 h-4" />
            <span>Exit Replay</span>
          </button>
        </div>
      </div>
    </div>
  );
}

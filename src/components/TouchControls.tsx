import React, { useRef } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, CircleDot, Coins, Play, RotateCcw, Star } from 'lucide-react';
import { ControlInput } from '../types/game';

interface TouchControlsProps {
  inputState: ControlInput;
  onBar: boolean;
  grounded: boolean;
  crashed: boolean;
  goalReached: boolean;
  isBonusStage?: boolean;
  isCustomStage?: boolean;
  nextStageNumber: number;
  earnedCoins?: number;
  hasReplay: boolean;
  score: number;
  flips: number;
  barTransfers: number;
  bestCombo: number;
  starsCollected: number;
  totalStars: number;
  onInputChange: (key: keyof ControlInput, pressed: boolean) => void;
  onReset: () => void;
  onOpenReplay: () => void;
  onNextMap: () => void;
}

interface TouchButtonProps {
  label: string;
  hintKey: string;
  active: boolean;
  accent?: boolean;
  secondaryAccent?: boolean;
  dimmed?: boolean;
  icon: React.ReactNode;
  onPressChange: (pressed: boolean) => void;
}

function TouchButton({
  label,
  hintKey,
  active,
  accent,
  secondaryAccent,
  dimmed,
  icon,
  onPressChange,
}: TouchButtonProps) {
  const activePointers = useRef<Set<number>>(new Set());

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Some mobile WebViews throw if pointer capture is unavailable
    }
    const wasEmpty = activePointers.current.size === 0;
    activePointers.current.add(e.pointerId);
    if (wasEmpty) {
      onPressChange(true);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!activePointers.current.has(e.pointerId)) return;
    activePointers.current.delete(e.pointerId);
    if (activePointers.current.size === 0) {
      onPressChange(false);
    }
  };

  let surfaceClasses =
    'bg-slate-900/88 border-slate-700/80 text-slate-100 hover:bg-slate-800/90';
  if (accent) {
    surfaceClasses = active
      ? 'bg-orange-400 border-orange-300 text-slate-950 scale-95'
      : 'bg-orange-500/95 border-orange-400/80 text-slate-950 hover:bg-orange-400';
  } else if (secondaryAccent) {
    surfaceClasses = active
      ? 'bg-sky-400 border-sky-300 text-slate-950 scale-95'
      : 'bg-slate-800/92 border-sky-500/50 text-sky-100 hover:bg-slate-800';
  } else if (active) {
    surfaceClasses = 'bg-slate-700 border-slate-400 text-white scale-95';
  }

  return (
    <button
      type="button"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onLostPointerCapture={handlePointerUp}
      onContextMenu={(e) => e.preventDefault()}
      className={`touch-control flex flex-col items-center justify-center min-h-[64px] sm:min-h-[68px] px-3 sm:px-5 rounded-2xl border backdrop-blur-md shadow-lg transition-transform duration-75 select-none ${surfaceClasses} ${
        dimmed && !active ? 'opacity-70' : ''
      }`}
    >
      <div className="flex items-center gap-1.5">
        {icon}
        <span className="text-xs sm:text-sm font-semibold whitespace-nowrap">{label}</span>
      </div>
      <span className="hidden md:block text-[10px] opacity-65 font-mono-num mt-0.5">
        {hintKey}
      </span>
    </button>
  );
}

export function TouchControls({
  inputState,
  onBar,
  grounded,
  crashed,
  goalReached,
  isBonusStage,
  isCustomStage = false,
  nextStageNumber,
  earnedCoins = 0,
  hasReplay,
  score,
  flips,
  barTransfers,
  bestCombo,
  starsCollected,
  totalStars,
  onInputChange,
  onReset,
  onOpenReplay,
  onNextMap,
}: TouchControlsProps) {
  if (crashed) {
    if (isBonusStage) {
      return (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2.5 p-4 pb-safe">
          <div className="pointer-events-auto w-full max-w-md bg-slate-950/92 backdrop-blur-md border border-red-500/40 rounded-3xl p-4 shadow-2xl text-slate-100">
            <div className="text-center mb-3">
              <div className="font-display text-lg font-extrabold text-red-400">
                Bonus Attempt Failed!
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                Every 10th Bonus Stage allows 1 attempt only. Advance to the next level!
              </div>
            </div>
            <div className="flex items-center gap-2">
              {hasReplay && (
                <button
                  type="button"
                  onClick={onOpenReplay}
                  className="min-h-[48px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-display font-semibold text-sm flex items-center justify-center gap-1.5 active:scale-95 transition-transform whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-current text-orange-400" />
                  <span>Replay</span>
                </button>
              )}
              <button
                type="button"
                onClick={onNextMap}
                className="flex-1 min-h-[48px] px-5 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-display font-bold text-sm flex items-center justify-center gap-1.5 active:scale-95 transition-transform whitespace-nowrap"
              >
                <span>Continue to Level {nextStageNumber}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2.5 p-4 pb-safe">
        <div className="pointer-events-auto flex items-center gap-2.5">
          {hasReplay && (
            <button
              type="button"
              onClick={onOpenReplay}
              className="min-h-[52px] px-5 rounded-2xl bg-slate-900/95 hover:bg-slate-800 border border-slate-700 text-slate-100 font-display font-semibold text-sm flex items-center gap-2 shadow-xl active:scale-95 transition-transform whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current text-orange-400" />
              <span>Replay</span>
            </button>
          )}
          <button
            type="button"
            onClick={onReset}
            className="min-h-[52px] px-7 rounded-2xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-display font-bold text-base flex items-center gap-2 shadow-xl active:scale-95 transition-transform whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try Again</span>
          </button>
        </div>
      </div>
    );
  }

  if (goalReached && grounded) {
    const rank =
      starsCollected >= totalStars && score >= 950
        ? 'S'
        : starsCollected >= 2 || score >= 750
        ? 'A'
        : 'B';
    const rankColor =
      rank === 'S'
        ? 'text-amber-400 border-amber-400/50 bg-amber-500/10'
        : rank === 'A'
        ? 'text-emerald-400 border-emerald-400/50 bg-emerald-500/10'
        : 'text-sky-400 border-sky-400/50 bg-sky-500/10';
    const nextIsBonus = nextStageNumber % 10 === 0;

    return (
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center p-3 sm:p-5 pb-safe">
        <div
          className={`pointer-events-auto w-full max-w-md bg-slate-950/92 backdrop-blur-md border rounded-3xl p-4 shadow-2xl text-slate-100 ${
            isBonusStage ? 'border-amber-400/50' : 'border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-11 h-11 rounded-2xl border flex items-center justify-center font-display text-xl font-extrabold shrink-0 ${rankColor}`}
                aria-label={`Rank ${rank}`}
              >
                {rank}
              </div>
              <div className="min-w-0">
                <div
                  className={`font-display text-lg font-extrabold ${
                    isBonusStage ? 'text-amber-300' : 'text-emerald-400'
                  }`}
                >
                  {isBonusStage ? 'Bonus Stage Cleared!' : 'Level Cleared!'}
                </div>
                <div className="text-xs text-slate-400 font-mono-num mt-0.5 truncate">
                  {score.toLocaleString('en-US')} pts · {flips} flips · {barTransfers} bars · {bestCombo}× max
                </div>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1 shrink-0">
              {totalStars > 0 && (
                <div className="flex items-center gap-0.5" aria-label={`Stars earned: ${starsCollected} of ${totalStars}`}>
                  {Array.from({ length: Math.min(6, totalStars) }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`w-4 h-4 ${
                        idx < starsCollected
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-700'
                      }`}
                    />
                  ))}
                </div>
              )}
              <div className="flex items-center gap-1 text-xs font-mono-num font-bold text-amber-300">
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                <span>+{earnedCoins}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isBonusStage && (
              <button
                type="button"
                onClick={onReset}
                className="min-h-[46px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition-transform whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retry</span>
              </button>
            )}

            {hasReplay && (
              <button
                type="button"
                onClick={onOpenReplay}
                className="min-h-[46px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition-transform whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current text-orange-400" />
                <span>Replay</span>
              </button>
            )}

            <button
              type="button"
              onClick={onNextMap}
              className={`flex-1 min-h-[46px] px-4 rounded-xl font-display font-bold text-sm flex items-center justify-center gap-1.5 active:scale-95 transition-transform whitespace-nowrap ${
                !isCustomStage && nextIsBonus
                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                  : 'bg-orange-500 hover:bg-orange-400 text-slate-950'
              }`}
            >
              <span>
                {isCustomStage
                  ? 'Next Arena Map'
                  : nextIsBonus
                  ? `Level ${nextStageNumber} ★ Bonus`
                  : `Next Level (${nextStageNumber})`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  const actionLabel = onBar ? 'Release' : 'Jump';
  const actionDimmed = !onBar && !grounded;

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-3 px-3 sm:px-6 pb-safe pt-2">
      {/* Left thumb zone: Arch & Drive */}
      <div className="pointer-events-auto grid grid-cols-2 gap-2 w-[48%] max-w-[260px]">
        <TouchButton
          label="Arch"
          hintKey="← / A"
          active={inputState.arch}
          icon={<ArrowLeft className="w-4 h-4 shrink-0" />}
          onPressChange={(p) => onInputChange('arch', p)}
        />
        <TouchButton
          label="Drive"
          hintKey="→ / D"
          active={inputState.forward}
          icon={<ArrowRight className="w-4 h-4 shrink-0" />}
          onPressChange={(p) => onInputChange('forward', p)}
        />
      </div>

      {/* Right thumb zone: Tuck & Action */}
      <div className="pointer-events-auto grid grid-cols-2 gap-2 w-[48%] max-w-[270px]">
        <TouchButton
          label="Tuck"
          hintKey="Space"
          active={inputState.tuck}
          secondaryAccent
          icon={<CircleDot className="w-4 h-4 shrink-0" />}
          onPressChange={(p) => onInputChange('tuck', p)}
        />
        <TouchButton
          label={actionLabel}
          hintKey="↑ / W"
          active={inputState.action}
          accent
          dimmed={actionDimmed}
          icon={<ArrowUp className="w-4 h-4 shrink-0" />}
          onPressChange={(p) => onInputChange('action', p)}
        />
      </div>
    </div>
  );
}

import React from 'react';
import { ChevronLeft, Coins, Play, RotateCcw, Star, Volume2, VolumeX } from 'lucide-react';
import { GameMode } from '../types/game';

interface TopHudProps {
  mapName: string;
  mode: GameMode;
  score: number;
  bestScore: number;
  combo: number;
  starsCollected: number;
  totalStars: number;
  runCoins: number;
  hasDoubleCoins?: boolean;
  isBonusStage?: boolean;
  muted: boolean;
  hasReplay: boolean;
  isReplayMode: boolean;
  progressBarRef: React.RefObject<HTMLDivElement | null>;
  onBackToMenu: () => void;
  onReset: () => void;
  onToggleMute: () => void;
  onOpenReplay: () => void;
}

export function TopHud({
  mapName,
  mode,
  score,
  bestScore,
  combo,
  starsCollected,
  totalStars,
  runCoins,
  hasDoubleCoins,
  isBonusStage,
  muted,
  hasReplay,
  isReplayMode,
  progressBarRef,
  onBackToMenu,
  onReset,
  onToggleMute,
  onOpenReplay,
}: TopHudProps) {
  const modeText =
    mode === 'bars' ? 'Bars (60%)' : mode === 'tumbling' ? 'Parkour (30%)' : 'Freestyle (10%)';

  return (
    <header className="relative z-30 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80 text-slate-50">
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 pt-safe">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={onBackToMenu}
            aria-label="Back to level line"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 active:scale-95 transition-transform"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className={`text-sm font-semibold truncate leading-tight ${
                  isBonusStage ? 'text-amber-300' : 'text-slate-100'
                }`}
              >
                {mapName}
              </span>
            </div>
            <div
              className={`text-[11px] font-mono-num truncate ${
                isBonusStage ? 'text-amber-400 font-semibold' : 'text-slate-400'
              }`}
            >
              {isBonusStage
                ? '★ 1 Attempt Only · Bonus'
                : `${modeText}${bestScore > 0 ? ` · Best ${bestScore.toLocaleString('en-US')}` : ''}`}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {totalStars > 0 && (
            <div
              className="hidden sm:flex items-center gap-0.5 pr-0.5"
              aria-label={`Stars: ${starsCollected} of ${totalStars}`}
            >
              {Array.from({ length: Math.min(6, totalStars) }).map((_, idx) => (
                <Star
                  key={idx}
                  className={`w-3.5 h-3.5 ${
                    idx < starsCollected
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-slate-700'
                  }`}
                />
              ))}
            </div>
          )}

          {hasDoubleCoins && (
            <div
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-mono-num text-[11px] font-bold"
              title="Quest buff active: 2x Coins"
            >
              <span>2× Coins</span>
            </div>
          )}

          <div className="hidden xs:flex sm:flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/10 border border-amber-400/25 text-amber-300 font-mono-num text-xs font-semibold">
            <Coins className="w-3.5 h-3.5 text-amber-400" />
            <span>{runCoins}</span>
          </div>

          <div className="text-right pr-1">
            <div className="text-base sm:text-lg font-bold font-mono-num leading-none text-white">
              {score.toLocaleString('en-US')}
            </div>
            <div className="text-[11px] font-mono-num text-orange-400 leading-tight mt-0.5">
              {combo > 1 ? `Combo ×${combo}` : 'Score'}
            </div>
          </div>

          {!isReplayMode && hasReplay && (
            <button
              type="button"
              onClick={onOpenReplay}
              aria-label="Replay"
              title="Replay"
              className="min-w-[44px] min-h-[44px] px-2.5 flex items-center justify-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-medium active:scale-95 transition-transform whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4 fill-current" />
              <span className="hidden sm:inline">Replay</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-slate-800/70 hover:bg-slate-800 text-slate-300 hover:text-white active:scale-95 transition-transform"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {!isReplayMode && !isBonusStage && (
            <button
              type="button"
              onClick={onReset}
              aria-label="Restart"
              title="Restart (R)"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-semibold active:scale-95 transition-transform"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="h-[2px] w-full bg-slate-900">
        <div
          ref={progressBarRef}
          className={`h-full transition-[width] duration-75 ${
            isBonusStage ? 'bg-amber-400' : 'bg-orange-500'
          }`}
          style={{ width: '0%' }}
        />
      </div>
    </header>
  );
}

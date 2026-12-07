import { Coins, Flame, Orbit, Shirt, ShoppingBag, Target } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { renderGameFrame } from '../canvas/renderer';
import { RagdollEngine } from '../physics/ragdollEngine';
import {
  CharacterStyle,
  ControlInput,
  GameMap,
  PassId,
  ReplayFrame,
  RunSummary,
  TrickEvent,
} from '../types/game';
import { ReplayBar } from './ReplayBar';
import { TopHud } from './TopHud';
import { TouchControls } from './TouchControls';

interface GamePlayViewProps {
  map: GameMap;
  style: CharacterStyle;
  equippedPasses: PassId[];
  hasDoubleCoins: boolean;
  coins: number;
  doubleCoinCharges: number;
  claimableQuestsCount: number;
  bestScore: number;
  bestStars: number;
  stageNumber: number;
  isCustomStage?: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onBestScoreUpdate: (stageNumber: number, score: number) => void;
  onBestStarsUpdate: (stageNumber: number, stars: number) => void;
  onCoinsEarned: (coins: number) => void;
  onStageCleared: (stageNumber: number) => void;
  onBonusAttemptConsumed: (stageNumber: number) => void;
  onRunStatsCommit: (delta: {
    flips: number;
    bars: number;
    score: number;
    stars: number;
    coins: number;
    levels: number;
    trampolines: number;
    rings: number;
    landings: number;
  }) => void;
  onOpenQuests: () => void;
  onOpenShop: () => void;
  onOpenCustomize: () => void;
  onNextMap: () => void;
  onBackToMenu: () => void;
}

const EMPTY_INPUT: ControlInput = {
  arch: false,
  tuck: false,
  action: false,
  forward: false,
};

export function GamePlayView({
  map,
  style,
  equippedPasses,
  hasDoubleCoins,
  coins,
  doubleCoinCharges,
  claimableQuestsCount,
  bestScore,
  bestStars,
  stageNumber,
  isCustomStage = false,
  muted,
  onToggleMute,
  onBestScoreUpdate,
  onBestStarsUpdate,
  onCoinsEarned,
  onStageCleared,
  onBonusAttemptConsumed,
  onRunStatsCommit,
  onOpenQuests,
  onOpenShop,
  onOpenCustomize,
  onNextMap,
  onBackToMenu,
}: GamePlayViewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<RagdollEngine | null>(null);
  const inputRef = useRef<ControlInput>({ ...EMPTY_INPUT });
  const styleRef = useRef<CharacterStyle>(style);
  styleRef.current = style;
  const passesRef = useRef<PassId[]>(equippedPasses);
  passesRef.current = equippedPasses;
  const doubleCoinsRef = useRef<boolean>(hasDoubleCoins);
  doubleCoinsRef.current = hasDoubleCoins;
  const awardedClearRef = useRef(false);
  const bonusConsumedRef = useRef(false);
  const committedAttemptRef = useRef(false);

  const [hasStartedAction, setHasStartedAction] = useState(false);
  const [inputUi, setInputUi] = useState<ControlInput>({ ...EMPTY_INPUT });
  const [summary, setSummary] = useState<RunSummary>({
    score: 0,
    combo: 1,
    bestCombo: 1,
    flips: 0,
    barTransfers: 0,
    trampolinesBounced: 0,
    ringsCollected: 0,
    cleanLandings: 0,
    starsCollected: 0,
    totalStars: map.stars.length,
    coinsCollected: 0,
    landedClean: false,
    goalReached: false,
    crashed: false,
  });
  const [earnedClearCoins, setEarnedClearCoins] = useState(0);
  const [onBar, setOnBar] = useState(Boolean(map.startOnBarId));
  const [grounded, setGrounded] = useState(!map.startOnBarId);
  const [hasReplay, setHasReplay] = useState(false);
  const [tricks, setTricks] = useState<TrickEvent[]>([]);

  // Mode Spin reveal banner at the start of a level
  const [spinVisible, setSpinVisible] = useState(true);
  const [spinHighlight, setSpinHighlight] = useState<'bars' | 'tumbling' | 'freestyle'>(
    map.mode
  );
  const [spinLocked, setSpinLocked] = useState(false);

  // Replay state
  const [replayMode, setReplayMode] = useState(false);
  const [replayFrames, setReplayFrames] = useState<ReplayFrame[]>([]);
  const [replayIndex, setReplayIndex] = useState(0);
  const [replayPlaying, setReplayPlaying] = useState(true);
  const [replaySpeed, setReplaySpeed] = useState(0.5);
  const replayStateRef = useRef({
    mode: false,
    frames: [] as ReplayFrame[],
    index: 0,
    playing: true,
    speed: 0.5,
    simTime: 0,
  });

  useEffect(() => {
    replayStateRef.current.mode = replayMode;
    replayStateRef.current.frames = replayFrames;
    replayStateRef.current.index = replayIndex;
    replayStateRef.current.playing = replayPlaying;
    replayStateRef.current.speed = replaySpeed;
  }, [replayMode, replayFrames, replayIndex, replayPlaying, replaySpeed]);

  // Brief non-blocking mode roulette spin reveal on entering a new level
  useEffect(() => {
    if (map.isBonusStage || map.theme === 'lava' || map.theme === 'void') {
      setSpinVisible(true);
      setSpinLocked(true);
      const t = window.setTimeout(() => setSpinVisible(false), 2300);
      return () => window.clearTimeout(t);
    }

    const cycle: ('bars' | 'tumbling' | 'freestyle')[] = [
      'bars',
      'tumbling',
      'freestyle',
      'bars',
      'tumbling',
      map.mode,
    ];
    let step = 0;
    setSpinVisible(true);
    setSpinLocked(false);
    setSpinHighlight(cycle[0]);

    const interval = window.setInterval(() => {
      step++;
      if (step >= cycle.length - 1) {
        setSpinHighlight(map.mode);
        setSpinLocked(true);
        window.clearInterval(interval);
      } else {
        setSpinHighlight(cycle[step]);
      }
    }, 85);

    const hideTimer = window.setTimeout(() => setSpinVisible(false), 2050);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(hideTimer);
    };
  }, [map.id, map.mode, map.isBonusStage, map.theme]);

  // Commit best score, stars, coin rewards, and quest/career stats cleanly
  useEffect(() => {
    if (summary.score > bestScore) {
      onBestScoreUpdate(stageNumber, summary.score);
    }

    if (summary.goalReached && !summary.crashed) {
      if (summary.starsCollected > bestStars) {
        onBestStarsUpdate(stageNumber, summary.starsCollected);
      }
      if (!awardedClearRef.current) {
        awardedClearRef.current = true;
        const baseReward = map.isBonusStage
          ? 80
          : map.difficulty === 'Hard'
          ? 45
          : map.difficulty === 'Medium'
          ? 32
          : 20;
        const starReward = summary.starsCollected * (map.isBonusStage ? 16 : 6);
        const doubleMult = hasDoubleCoins ? 2 : 1;
        const clearBonus = Math.round((baseReward + starReward) * doubleMult);
        const totalCoins = summary.coinsCollected + clearBonus;
        setEarnedClearCoins(totalCoins);
        onCoinsEarned(totalCoins);
        onStageCleared(stageNumber);

        const commitActivity = !committedAttemptRef.current;
        committedAttemptRef.current = true;
        onRunStatsCommit({
          flips: commitActivity ? summary.flips : 0,
          bars: commitActivity ? summary.barTransfers : 0,
          score: commitActivity ? summary.score : 0,
          stars: summary.starsCollected,
          coins: totalCoins,
          levels: 1,
          trampolines: commitActivity ? summary.trampolinesBounced : 0,
          rings: commitActivity ? summary.ringsCollected : 0,
          landings: commitActivity ? summary.cleanLandings : 0,
        });
      }
    } else if (summary.crashed && !committedAttemptRef.current) {
      committedAttemptRef.current = true;
      if (
        summary.flips > 0 ||
        summary.barTransfers > 0 ||
        summary.score > 0 ||
        summary.trampolinesBounced > 0 ||
        summary.ringsCollected > 0 ||
        summary.cleanLandings > 0
      ) {
        onRunStatsCommit({
          flips: summary.flips,
          bars: summary.barTransfers,
          score: summary.score,
          stars: 0,
          coins: 0,
          levels: 0,
          trampolines: summary.trampolinesBounced,
          rings: summary.ringsCollected,
          landings: summary.cleanLandings,
        });
      }
    }
  }, [
    summary.score,
    summary.flips,
    summary.barTransfers,
    summary.trampolinesBounced,
    summary.ringsCollected,
    summary.cleanLandings,
    summary.starsCollected,
    summary.coinsCollected,
    summary.goalReached,
    summary.crashed,
    bestScore,
    bestStars,
    stageNumber,
    map.difficulty,
    map.isBonusStage,
    hasDoubleCoins,
    onBestScoreUpdate,
    onBestStarsUpdate,
    onCoinsEarned,
    onStageCleared,
    onRunStatsCommit,
  ]);

  // Initialize engine
  useEffect(() => {
    const engine = new RagdollEngine(
      map,
      {
        onSummaryChange: (next) => {
          setSummary(next);
        },
        onTrick: (ev) => {
          setTricks((prev) => [ev, ...prev].slice(0, 3));
        },
      },
      passesRef.current,
      doubleCoinsRef.current
    );
    engineRef.current = engine;
    awardedClearRef.current = false;
    bonusConsumedRef.current = false;
    committedAttemptRef.current = false;
    setHasStartedAction(false);
    setEarnedClearCoins(0);
    setOnBar(engine.grippedBarId !== null);
    setGrounded(engine.grounded);
    setHasReplay(false);
    setTricks([]);
    setReplayMode(false);
    inputRef.current = { ...EMPTY_INPUT };
    setInputUi({ ...EMPTY_INPUT });
    if (progressBarRef.current) {
      progressBarRef.current.style.width = '0%';
    }

    return () => {
      engineRef.current = null;
    };
  }, [map]);

  // Keep passes and quest 2x coins buff synced dynamically
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setPasses(equippedPasses);
    }
  }, [equippedPasses]);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setDoubleCoins(hasDoubleCoins);
    }
  }, [hasDoubleCoins]);

  // Fade old tricks out after 2.2s
  useEffect(() => {
    if (tricks.length === 0) return;
    const timer = window.setInterval(() => {
      const now = performance.now();
      setTricks((prev) => prev.filter((t) => now - t.timestamp < 2200));
    }, 300);
    return () => window.clearInterval(timer);
  }, [tricks.length]);

  const handleReset = useCallback(() => {
    // Every 10th Bonus Stage allows 1 attempt only — ignore reset triggers
    if (map.isBonusStage) return;
    soundEngine.unlock();
    const eng = engineRef.current;
    if (!eng) return;
    eng.setPasses(passesRef.current);
    eng.setDoubleCoins(doubleCoinsRef.current);
    eng.reset(map);
    awardedClearRef.current = false;
    committedAttemptRef.current = false;
    setHasStartedAction(false);
    setEarnedClearCoins(0);
    inputRef.current = { ...EMPTY_INPUT };
    setInputUi({ ...EMPTY_INPUT });
    setOnBar(eng.grippedBarId !== null);
    setGrounded(eng.grounded);
    setHasReplay(false);
    setTricks([]);
    setReplayMode(false);
    if (progressBarRef.current) {
      progressBarRef.current.style.width = '0%';
    }
  }, [map]);

  const handleInputChange = useCallback((key: keyof ControlInput, pressed: boolean) => {
    soundEngine.unlock();
    if (pressed) {
      setHasStartedAction(true);
    }
    if (key === 'action' && pressed && !inputRef.current.action) {
      engineRef.current?.queueActionTap();
    }
    if (inputRef.current[key] === pressed) return;
    inputRef.current = { ...inputRef.current, [key]: pressed };
    setInputUi({ ...inputRef.current });
  }, []);

  const handleOpenReplay = useCallback(() => {
    const eng = engineRef.current;
    if (!eng || eng.replayBuffer.length < 10) return;
    const snapshot = eng.replayBuffer.map((f) => ({
      ...f,
      nodes: f.nodes.map((n) => ({ ...n })),
      collectedStars: [...f.collectedStars],
      collectedRings: [...(f.collectedRings ?? [])],
      collectedCoins: [...(f.collectedCoins ?? [])],
    }));
    replayStateRef.current.simTime = 0;
    setReplayFrames(snapshot);
    setReplayIndex(0);
    setReplayPlaying(true);
    setReplaySpeed(0.5);
    setReplayMode(true);
  }, []);

  const handleExitReplay = useCallback(() => {
    setReplayMode(false);
  }, []);

  // Keyboard support
  useEffect(() => {
    const mapKey = (code: string): keyof ControlInput | 'reset' | null => {
      if (code === 'ArrowLeft' || code === 'KeyA') return 'arch';
      if (code === 'ArrowRight' || code === 'KeyD') return 'forward';
      if (code === 'Space' || code === 'ArrowDown' || code === 'KeyS') return 'tuck';
      if (code === 'ArrowUp' || code === 'KeyW') return 'action';
      if (code === 'KeyR') return 'reset';
      return null;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const mapped = mapKey(e.code);
      if (!mapped) return;
      if (e.code === 'Space' || e.code.startsWith('Arrow')) {
        e.preventDefault();
      }
      if (mapped === 'reset') {
        if (!e.repeat) handleReset();
        return;
      }
      if (!e.repeat) {
        handleInputChange(mapped, true);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const mapped = mapKey(e.code);
      if (!mapped || mapped === 'reset') return;
      handleInputChange(mapped, false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [handleInputChange, handleReset]);

  // Main Canvas Resize & Animation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let width = container.clientWidth;
    let height = container.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = container.clientWidth;
      height = container.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    let prevOnBar = Boolean(map.startOnBarId);
    let prevGrounded = !map.startOnBarId;

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const ctx = canvas.getContext('2d');
      const eng = engineRef.current;

      if (ctx && eng) {
        ctx.save();
        ctx.scale(dpr, dpr);

        const activePasses = passesRef.current;
        const trailFx: PassId | null =
          activePasses.includes('void_rift')
            ? 'void_rift'
            : activePasses.includes('flame_surge')
            ? 'flame_surge'
            : activePasses.includes('aurora_mist')
            ? 'aurora_mist'
            : activePasses.includes('golden_aura')
            ? 'golden_aura'
            : activePasses.includes('neon_aura')
            ? 'neon_aura'
            : null;

        const rs = replayStateRef.current;
        if (rs.mode && rs.frames.length > 0) {
          if (rs.playing) {
            const totalDuration = rs.frames[rs.frames.length - 1]?.elapsedTime ?? 0;
            if (totalDuration > 0) {
              rs.simTime += dt * rs.speed;
              if (rs.simTime > totalDuration) {
                rs.simTime = 0;
                rs.index = 0;
              }
              let nextIdx = rs.index;
              while (
                nextIdx + 1 < rs.frames.length &&
                (rs.frames[nextIdx + 1].elapsedTime ?? 0) <= rs.simTime
              ) {
                nextIdx++;
              }
              if (nextIdx !== rs.index) {
                rs.index = nextIdx;
                setReplayIndex(nextIdx);
              }
            }
          }
          const f = rs.frames[Math.min(rs.index, rs.frames.length - 1)];
          renderGameFrame(ctx, width, height, {
            map: eng.map,
            nodes: f.nodes,
            style: styleRef.current,
            grippedBarId: f.grippedBarId,
            crashed: f.crashed,
            camX: f.camX,
            camY: f.camY,
            camZoom: f.camZoom,
            shake: 0,
            elapsedTime: f.elapsedTime ?? 0,
            trampolinePress: f.trampolinePress,
            particles: [],
            shockwaves: [],
            popups: [],
            trailPoints: [],
            isActionHeld: false,
            barCooldownId: null,
            barCooldownTimer: 0,
            collectedStars: f.collectedStars,
            collectedRings: f.collectedRings ?? [],
            collectedCoins: f.collectedCoins ?? [],
            trailEffect: trailFx,
            releaseTrajectory: null,
            landingForecast: null,
            isRunning: false,
            runPhase: 0,
            vx: 0,
            vy: 0,
          });
        } else {
          eng.step(dt, inputRef.current);

          // Consume 1-attempt token on 10th bonus stage once run starts or ends
          if (
            map.isBonusStage &&
            !bonusConsumedRef.current &&
            (eng.elapsedTime > 0.35 || eng.crashed || eng.goalReached)
          ) {
            bonusConsumedRef.current = true;
            onBonusAttemptConsumed(stageNumber);
          }

          const curOnBar = eng.grippedBarId !== null;
          if (curOnBar !== prevOnBar) {
            prevOnBar = curOnBar;
            setOnBar(curOnBar);
          }
          if (eng.grounded !== prevGrounded) {
            prevGrounded = eng.grounded;
            setGrounded(eng.grounded);
          }
          if (eng.replayBuffer.length > 25) {
            setHasReplay((prev) => (prev ? prev : true));
          }
          if (progressBarRef.current) {
            progressBarRef.current.style.width = `${Math.round(eng.getProgressRatio() * 100)}%`;
          }

          const isRunning =
            eng.grounded &&
            !eng.crashed &&
            (inputRef.current.forward || inputRef.current.arch);

          renderGameFrame(ctx, width, height, {
            map: eng.map,
            nodes: eng.pos,
            style: styleRef.current,
            grippedBarId: eng.grippedBarId,
            crashed: eng.crashed,
            camX: eng.camX,
            camY: eng.camY,
            camZoom: eng.camZoom,
            shake: eng.shake,
            elapsedTime: eng.elapsedTime,
            trampolinePress: eng.trampolinePress,
            particles: eng.particles,
            shockwaves: eng.shockwaves,
            popups: eng.popups,
            trailPoints: eng.trailPoints,
            isActionHeld: inputRef.current.action,
            barCooldownId: eng.barCooldownId,
            barCooldownTimer: eng.barCooldownTimer,
            collectedStars: Array.from(eng.collectedStars),
            collectedRings: Array.from(eng.collectedRings),
            collectedCoins: Array.from(eng.collectedCoins),
            coinPositions: eng.coinPositions,
            trailEffect: trailFx,
            releaseTrajectory: eng.getReleaseTrajectory(),
            landingForecast: eng.getLandingForecast(),
            isRunning,
            runPhase: eng.runPhase,
            vx: eng.vx,
            vy: eng.vy,
          });
        }

        ctx.restore();
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [map, stageNumber, onBonusAttemptConsumed]);

  return (
    <div className="relative flex flex-col h-full w-full bg-slate-950 overflow-hidden select-none">
      <TopHud
        mapName={map.name}
        mode={map.mode}
        score={summary.score}
        bestScore={Math.max(bestScore, summary.score)}
        combo={summary.combo}
        starsCollected={summary.starsCollected}
        totalStars={summary.totalStars}
        runCoins={summary.coinsCollected}
        hasDoubleCoins={hasDoubleCoins}
        isBonusStage={map.isBonusStage}
        muted={muted}
        hasReplay={hasReplay}
        isReplayMode={replayMode}
        progressBarRef={progressBarRef}
        onBackToMenu={onBackToMenu}
        onReset={handleReset}
        onToggleMute={onToggleMute}
        onOpenReplay={handleOpenReplay}
      />

      <div ref={containerRef} className="relative flex-1 w-full overflow-hidden">
        <canvas ref={canvasRef} className="block w-full h-full touch-control" />

        {/* Non-blocking Mode Spin / Hazard Reveal Banner */}
        {!replayMode && spinVisible && (
          <div className="pointer-events-none absolute top-3 inset-x-0 z-10 flex flex-col items-center gap-1.5 px-3">
            {map.isBonusStage ? (
              <div className="px-4 py-2 rounded-2xl bg-slate-950/88 backdrop-blur-md border border-amber-400/60 shadow-xl text-center">
                <div className="text-xs font-mono-num font-bold text-amber-300 uppercase tracking-wider">
                  ★ Bonus Stage · 1 Attempt Only
                </div>
              </div>
            ) : map.theme === 'lava' ? (
              <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-slate-950/90 backdrop-blur-md border border-rose-500/60 shadow-xl text-center">
                <Flame className="w-4 h-4 text-rose-400 shrink-0" />
                <span className="text-xs font-mono-num font-bold text-rose-200 uppercase tracking-wider">
                  Rare Map · Floor is Lava!
                </span>
              </div>
            ) : map.theme === 'void' ? (
              <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-slate-950/90 backdrop-blur-md border border-purple-500/60 shadow-xl text-center">
                <Orbit className="w-4 h-4 text-purple-400 shrink-0" />
                <span className="text-xs font-mono-num font-bold text-purple-200 uppercase tracking-wider">
                  Rare Map · Cosmic Void Abyss!
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-slate-950/85 backdrop-blur-md border border-slate-700/80 shadow-xl text-[11px] font-mono-num">
                <span
                  className={`px-2 py-0.5 rounded-lg transition-colors ${
                    spinHighlight === 'bars'
                      ? spinLocked
                        ? 'bg-orange-500 text-slate-950 font-bold'
                        : 'bg-slate-700 text-white font-semibold'
                      : 'text-slate-400'
                  }`}
                >
                  Bars 60%
                </span>
                <span
                  className={`px-2 py-0.5 rounded-lg transition-colors ${
                    spinHighlight === 'tumbling'
                      ? spinLocked
                        ? 'bg-orange-500 text-slate-950 font-bold'
                        : 'bg-slate-700 text-white font-semibold'
                      : 'text-slate-400'
                  }`}
                >
                  Parkour 30%
                </span>
                <span
                  className={`px-2 py-0.5 rounded-lg transition-colors ${
                    spinHighlight === 'freestyle'
                      ? spinLocked
                        ? 'bg-orange-500 text-slate-950 font-bold'
                        : 'bg-slate-700 text-white font-semibold'
                      : 'text-slate-400'
                  }`}
                >
                  Freestyle 10%
                </span>
              </div>
            )}
          </div>
        )}

        {/* Pre-Action Quick Access Bar (disappears immediately when player makes any move) */}
        {!hasStartedAction && !replayMode && !summary.crashed && !summary.goalReached && (
          <div className="pointer-events-none absolute bottom-36 sm:bottom-32 inset-x-0 z-20 flex flex-col items-center gap-1.5 px-3">
            <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 p-1.5 rounded-2xl bg-slate-950/90 backdrop-blur-md border border-slate-800 shadow-2xl">
              <button
                type="button"
                onClick={onOpenQuests}
                className={`min-h-[44px] px-3 rounded-xl border text-xs sm:text-sm font-semibold flex items-center gap-1.5 active:scale-95 transition-transform whitespace-nowrap ${
                  claimableQuestsCount > 0
                    ? 'bg-emerald-500/20 hover:bg-emerald-500/30 border-emerald-400/50 text-emerald-200'
                    : 'bg-slate-900 hover:bg-slate-800 border-slate-700/80 text-slate-100'
                }`}
              >
                <Target className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Quests</span>
                {claimableQuestsCount > 0 ? (
                  <span className="font-mono-num text-[11px] font-bold text-emerald-300">
                    {claimableQuestsCount} Ready
                  </span>
                ) : (
                  doubleCoinCharges > 0 && (
                    <span className="px-1.5 py-0.5 rounded-md bg-emerald-400 text-slate-950 font-mono-num text-[10px] font-extrabold">
                      2×
                    </span>
                  )
                )}
              </button>

              <button
                type="button"
                onClick={onOpenShop}
                className="min-h-[44px] px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-amber-200 text-xs sm:text-sm font-semibold flex items-center gap-1.5 active:scale-95 transition-transform whitespace-nowrap"
              >
                <ShoppingBag className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Shop</span>
                <span className="flex items-center gap-1 font-mono-num text-amber-300 font-bold">
                  <Coins className="w-3.5 h-3.5 text-amber-400" />
                  {coins.toLocaleString('en-US')}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenCustomize}
                className="min-h-[44px] px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-100 text-xs sm:text-sm font-medium flex items-center gap-1.5 active:scale-95 transition-transform whitespace-nowrap"
              >
                <Shirt className="w-4 h-4 text-orange-400 shrink-0" />
                <span>Athlete</span>
              </button>
            </div>
            <span className="text-[11px] text-slate-400 bg-slate-950/70 px-2.5 py-0.5 rounded-lg">
              Ready before launch — press any control to start
            </span>
          </div>
        )}

        {/* Floating live trick callouts (non-blocking) */}
        {!replayMode && tricks.length > 0 && (
          <div className="pointer-events-none absolute top-3 left-3 sm:left-5 z-10 flex flex-col gap-1">
            {tricks.map((t, idx) => (
              <div
                key={t.id}
                className={`text-sm sm:text-base font-display font-bold drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)] transition-opacity ${
                  idx === 0 ? 'opacity-100' : 'opacity-70 text-xs sm:text-sm'
                } ${
                  t.kind === 'crash'
                    ? 'text-red-400'
                    : t.kind === 'landing'
                    ? 'text-emerald-400'
                    : t.kind === 'star' || t.kind === 'coin'
                    ? 'text-amber-300'
                    : t.kind === 'ring'
                    ? 'text-sky-300'
                    : t.kind === 'bar'
                    ? 'text-orange-400'
                    : 'text-white'
                }`}
              >
                {t.label}
                {t.points > 0 && (
                  <span className="ml-1.5 font-mono-num text-amber-300">+{t.points}</span>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Replay Header Banner */}
        {replayMode && (
          <div className="pointer-events-none absolute top-3 inset-x-0 z-10 flex justify-center">
            <div className="px-3.5 py-1.5 rounded-xl bg-slate-950/80 backdrop-blur-md border border-slate-700/70 text-xs font-medium text-slate-200">
              Trick Replay · {replaySpeed}×
            </div>
          </div>
        )}

        {/* Bottom Controls */}
        {replayMode ? (
          <ReplayBar
            frameIndex={replayIndex}
            totalFrames={replayFrames.length}
            currentTime={replayFrames[replayIndex]?.elapsedTime ?? replayIndex / 60}
            playing={replayPlaying}
            speed={replaySpeed}
            onTogglePlay={() => setReplayPlaying((p) => !p)}
            onScrub={(idx) => {
              setReplayPlaying(false);
              replayStateRef.current.index = idx;
              replayStateRef.current.simTime = replayFrames[idx]?.elapsedTime ?? idx / 60;
              setReplayIndex(idx);
            }}
            onChangeSpeed={(s) => setReplaySpeed(s)}
            onExit={handleExitReplay}
          />
        ) : (
          <TouchControls
            inputState={inputUi}
            onBar={onBar}
            grounded={grounded}
            crashed={summary.crashed}
            goalReached={summary.goalReached}
            isBonusStage={map.isBonusStage}
            isCustomStage={isCustomStage}
            nextStageNumber={stageNumber + 1}
            earnedCoins={earnedClearCoins}
            hasReplay={hasReplay}
            score={summary.score}
            flips={summary.flips}
            barTransfers={summary.barTransfers}
            bestCombo={summary.bestCombo}
            starsCollected={summary.starsCollected}
            totalStars={summary.totalStars}
            onInputChange={handleInputChange}
            onReset={handleReset}
            onOpenReplay={handleOpenReplay}
            onNextMap={onNextMap}
          />
        )}
      </div>
    </div>
  );
}

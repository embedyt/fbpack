import { useCallback, useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Cloud,
  CloudAlert,
  Coins,
  Compass,
  Crown,
  Flame,
  Lock,
  Orbit,
  Play,
  RefreshCw,
  Shield,
  Shirt,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  Target,
  Trees,
  Trophy,
  Wind,
  Zap,
} from 'lucide-react';
import { GAME_MAPS, OUTFIT_PRESETS } from '../data/maps';
import { loadLeaderboard } from '../services/cloudSync';
import {
  GameMap,
  GameMode,
  LeaderboardEntry,
  MapTheme,
  PassId,
  QuestItem,
} from '../types/game';

interface ModeMapSelectorProps {
  bestScores: Record<string, number>;
  bestStars: Record<string, number>;
  coins: number;
  careerFlips: number;
  careerBars: number;
  doubleCoinCharges: number;
  quests: QuestItem[];
  currentLevel: number;
  equippedPasses: PassId[];
  user: User | null;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  onOpenAuth: () => void;
  onStartCampaign: () => void;
  onPlayCustomMap: (map: GameMap) => void;
  onOpenCustomize: () => void;
  onOpenShop: () => void;
  onOpenQuests: () => void;
}

type MenuTab = 'campaign' | 'maps' | 'leaderboard';
type ThemeFilter = 'all' | MapTheme;

const THEME_FILTERS: { id: ThemeFilter; label: string; badge?: string }[] = [
  { id: 'all', label: 'All Maps' },
  { id: 'void', label: 'Void', badge: 'New' },
  { id: 'atmospheric', label: 'Atmospheric', badge: 'New' },
  { id: 'bunker', label: 'Bunker', badge: 'New' },
  { id: 'mall', label: 'Mall', badge: 'New' },
  { id: 'lava', label: 'Lava' },
  { id: 'city', label: 'City' },
  { id: 'arena', label: 'Arena' },
  { id: 'park', label: 'Park' },
  { id: 'gym', label: 'Gym' },
];

function getThemeMeta(theme: MapTheme): {
  label: string;
  accentText: string;
  borderClass: string;
  bgTint: string;
  icon: typeof Orbit;
} {
  switch (theme) {
    case 'void':
      return {
        label: 'Void Abyss',
        accentText: 'text-purple-300',
        borderClass: 'border-purple-500/40 hover:border-purple-400/70',
        bgTint: 'from-purple-950/60 via-slate-900 to-slate-900',
        icon: Orbit,
      };
    case 'atmospheric':
      return {
        label: 'Atmospheric',
        accentText: 'text-teal-300',
        borderClass: 'border-teal-500/40 hover:border-teal-400/70',
        bgTint: 'from-teal-950/50 via-slate-900 to-slate-900',
        icon: Wind,
      };
    case 'bunker':
      return {
        label: 'Bunker',
        accentText: 'text-amber-300',
        borderClass: 'border-amber-500/40 hover:border-amber-400/70',
        bgTint: 'from-stone-900 via-slate-900 to-slate-900',
        icon: Shield,
      };
    case 'mall':
      return {
        label: 'Mega Mall',
        accentText: 'text-pink-300',
        borderClass: 'border-pink-500/40 hover:border-pink-400/70',
        bgTint: 'from-pink-950/45 via-slate-900 to-slate-900',
        icon: Store,
      };
    case 'lava':
      return {
        label: 'Lava Pit',
        accentText: 'text-rose-300',
        borderClass: 'border-rose-500/40 hover:border-rose-400/70',
        bgTint: 'from-rose-950/45 via-slate-900 to-slate-900',
        icon: Flame,
      };
    case 'city':
      return {
        label: 'Night City',
        accentText: 'text-sky-300',
        borderClass: 'border-sky-500/35 hover:border-sky-400/60',
        bgTint: 'from-sky-950/40 via-slate-900 to-slate-900',
        icon: Building2,
      };
    case 'arena':
      return {
        label: 'Arena',
        accentText: 'text-orange-300',
        borderClass: 'border-orange-500/35 hover:border-orange-400/60',
        bgTint: 'from-orange-950/35 via-slate-900 to-slate-900',
        icon: Zap,
      };
    case 'park':
      return {
        label: 'Park',
        accentText: 'text-emerald-300',
        borderClass: 'border-emerald-500/35 hover:border-emerald-400/60',
        bgTint: 'from-emerald-950/35 via-slate-900 to-slate-900',
        icon: Trees,
      };
    default:
      return {
        label: 'Gym Hall',
        accentText: 'text-blue-300',
        borderClass: 'border-blue-500/35 hover:border-blue-400/60',
        bgTint: 'from-blue-950/35 via-slate-900 to-slate-900',
        icon: Trophy,
      };
  }
}

function getModeLabel(mode: GameMode): string {
  if (mode === 'bars') return 'High Bars';
  if (mode === 'tumbling') return 'Parkour';
  return 'Freestyle';
}

export function ModeMapSelector({
  bestScores,
  bestStars,
  coins,
  careerFlips,
  careerBars,
  doubleCoinCharges,
  quests,
  currentLevel,
  equippedPasses,
  user,
  syncStatus,
  onOpenAuth,
  onStartCampaign,
  onPlayCustomMap,
  onOpenCustomize,
  onOpenShop,
  onOpenQuests,
}: ModeMapSelectorProps) {
  const [activeTab, setActiveTab] = useState<MenuTab>('campaign');
  const [themeFilter, setThemeFilter] = useState<ThemeFilter>('all');
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [lbLoading, setLbLoading] = useState(false);
  const [lbError, setLbError] = useState<string | null>(null);

  const totalPoints = Object.values(bestScores).reduce((sum, v) => sum + v, 0);
  const totalTricks = careerFlips + careerBars;
  const totalStarsEarned = Object.values(bestStars).reduce((sum, v) => sum + v, 0);
  const levelsCleared = Math.max(0, currentLevel - 1);
  const isBonusCurrent = currentLevel % 10 === 0;
  const claimableCount = quests.filter((q) => q.progress >= q.target).length;

  // Build visible 10-level slice of the Level Line leading toward the next 10th milestone
  const blockStart = Math.max(1, Math.floor((currentLevel - 1) / 10) * 10 + 1);
  const levelNodes = Array.from({ length: 10 }, (_, idx) => blockStart + idx);
  const nextMilestone = blockStart + 9;

  const filteredMaps = useMemo(() => {
    const list =
      themeFilter === 'all'
        ? [...GAME_MAPS]
        : GAME_MAPS.filter((m) => m.theme === themeFilter);
    // Prioritize new Update 1.1 themes when showing All Maps so players spot them immediately
    if (themeFilter === 'all') {
      const priority: Record<MapTheme, number> = {
        void: 0,
        atmospheric: 1,
        bunker: 2,
        mall: 3,
        lava: 4,
        city: 5,
        arena: 6,
        park: 7,
        gym: 8,
      };
      list.sort((a, b) => (priority[a.theme] ?? 9) - (priority[b.theme] ?? 9));
    }
    return list;
  }, [themeFilter]);

  const fetchLeaderboard = useCallback(async () => {
    if (!user) return;
    setLbLoading(true);
    setLbError(null);
    try {
      const entries = await loadLeaderboard();
      setLeaderboard(entries);
    } catch (err) {
      setLbError(err instanceof Error ? err.message : 'Unable to load leaderboard.');
    } finally {
      setLbLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (activeTab === 'leaderboard' && user) {
      void fetchLeaderboard();
    }
  }, [activeTab, user, fetchLeaderboard]);

  const accountLabel = user
    ? user.displayName || user.email?.split('@')[0] || 'Synced'
    : 'Sign In';

  return (
    <div className="h-full w-full overflow-y-auto bg-slate-950 text-slate-100">
      {/* Top Bar: Brand + Single-Row Utility Actions */}
      <header className="sticky top-0 z-30 bg-slate-950/92 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 whitespace-nowrap shrink-0">
            <span className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              Flipbar
            </span>
            <span className="text-[11px] font-mono-num font-bold text-orange-400">
              v1.1
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenAuth}
              className={`min-h-[44px] px-2.5 sm:px-3 rounded-xl border text-xs sm:text-sm font-semibold flex items-center gap-1.5 active:scale-95 transition-transform whitespace-nowrap shrink-0 ${
                user
                  ? syncStatus === 'error'
                    ? 'bg-rose-500/15 hover:bg-rose-500/25 border-rose-500/40 text-rose-200'
                    : 'bg-sky-500/15 hover:bg-sky-500/25 border-sky-400/35 text-sky-200'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-700/80 text-slate-100'
              }`}
            >
              {syncStatus === 'syncing' ? (
                <RefreshCw className="w-4 h-4 text-sky-400 animate-spin shrink-0" />
              ) : syncStatus === 'error' ? (
                <CloudAlert className="w-4 h-4 text-rose-400 shrink-0" />
              ) : user ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <Cloud className="w-4 h-4 text-sky-400 shrink-0" />
              )}
              <span className="max-w-[84px] sm:max-w-[120px] truncate hidden sm:inline">
                {accountLabel}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenQuests}
              className={`min-h-[44px] px-2.5 sm:px-3 rounded-xl border text-xs sm:text-sm font-semibold flex items-center gap-1.5 active:scale-95 transition-transform whitespace-nowrap shrink-0 ${
                claimableCount > 0
                  ? 'bg-emerald-500/20 hover:bg-emerald-500/30 border-emerald-400/50 text-emerald-200'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-700/80 text-slate-100'
              }`}
            >
              <Target className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="hidden sm:inline">Quests</span>
              {claimableCount > 0 ? (
                <span className="font-mono-num text-xs font-bold text-emerald-300">
                  {claimableCount}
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
              className="min-h-[44px] px-2.5 sm:px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-amber-200 text-xs sm:text-sm font-semibold flex items-center gap-1.5 active:scale-95 transition-transform whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="hidden md:inline">Cases</span>
              <span className="flex items-center gap-1 font-mono-num text-amber-300 font-bold">
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                {coins.toLocaleString('en-US')}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenCustomize}
              className="min-h-[44px] px-2.5 sm:px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-100 text-xs sm:text-sm font-medium flex items-center gap-1.5 active:scale-95 transition-transform whitespace-nowrap shrink-0"
            >
              <Shirt className="w-4 h-4 text-orange-400 shrink-0" />
              <span className="hidden sm:inline">Athlete</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-8 pb-12 space-y-6">
        {/* Hero Split Arena Card */}
        <section
          className={`rounded-3xl border overflow-hidden shadow-2xl grid lg:grid-cols-[1.3fr_0.95fr] ${
            isBonusCurrent
              ? 'bg-slate-900 border-amber-400/45'
              : 'bg-slate-900 border-slate-800'
          }`}
        >
          <div className="p-5 sm:p-8 flex flex-col justify-between gap-5">
            <div>
              <div
                className={`inline-flex items-center gap-1.5 text-xs font-mono-num font-bold uppercase tracking-wider ${
                  isBonusCurrent ? 'text-amber-300' : 'text-orange-400'
                }`}
              >
                {isBonusCurrent ? (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>1 Attempt Only · Milestone Bonus</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Update 1.1 · Void, Atmospheric, Bunker & Mall</span>
                  </>
                )}
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white mt-2 [text-wrap:balance]">
                {isBonusCurrent ? `Level ${currentLevel} Bonus` : `Level ${currentLevel}`}
              </h1>

              <p className="text-sm sm:text-base text-slate-300 mt-2.5 max-w-xl leading-relaxed">
                {isBonusCurrent
                  ? 'High-stakes milestone arena with 6 bonus stars and double gold coin arcs. One attempt—wipeout advances straight to the next stage.'
                  : 'Swing high bars, hit horizontal body bounces off trampolines, unlock new gear and trail effects, and sync your progress to the cloud.'}
              </p>

              {/* Unboxed Probability & Buff Strip */}
              <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono-num text-slate-400">
                <span className="text-orange-400 font-semibold">60% High Bars</span>
                <span>·</span>
                <span className="text-emerald-400 font-semibold">30% Parkour</span>
                <span>·</span>
                <span className="text-sky-400 font-semibold">10% Freestyle</span>
                <span>·</span>
                <span className="text-amber-300 font-semibold">
                  Lvl {nextMilestone}: 1-Try Bonus
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={onStartCampaign}
                className={`min-h-[52px] px-6 sm:px-7 rounded-2xl font-display font-extrabold text-base flex items-center justify-center gap-2.5 active:scale-[0.98] transition-transform whitespace-nowrap shadow-xl ${
                  isBonusCurrent
                    ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                    : 'bg-orange-500 hover:bg-orange-400 text-slate-950'
                }`}
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Play Level {currentLevel}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('maps')}
                className="min-h-[52px] px-4 rounded-2xl bg-slate-950/75 hover:bg-slate-800 border border-slate-700 text-slate-100 font-display font-bold text-sm flex items-center gap-2 active:scale-[0.98] transition-transform whitespace-nowrap"
              >
                <Compass className="w-4 h-4 text-purple-400" />
                <span>Explore New Maps</span>
              </button>

              {doubleCoinCharges > 0 && (
                <button
                  type="button"
                  onClick={onOpenQuests}
                  className="min-h-[44px] px-3.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-xs font-mono-num font-bold text-emerald-300 flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>2× Coins ({doubleCoinCharges})</span>
                </button>
              )}

              {equippedPasses.length > 0 && (
                <button
                  type="button"
                  onClick={onOpenShop}
                  className="min-h-[44px] px-3 rounded-xl bg-slate-950/70 hover:bg-slate-800 border border-slate-700 text-xs font-mono-num font-semibold text-amber-300 flex items-center gap-1.5"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>{equippedPasses.length} Trail FX</span>
                </button>
              )}
            </div>
          </div>

          {/* Bespoke Kinetic Arena SVG Artwork */}
          <div className="relative min-h-[200px] lg:min-h-full bg-gradient-to-br from-slate-950 via-slate-900 to-purple-950/35 border-t lg:border-t-0 lg:border-l border-slate-800/80 flex items-center justify-center p-5 overflow-hidden">
            <svg
              viewBox="0 0 360 230"
              className="w-full h-full max-w-[340px]"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="arenaSky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0f172a" />
                  <stop offset="100%" stopColor="#020617" />
                </linearGradient>
                <linearGradient id="arcTrail" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#a855f7" stopOpacity="0.15" />
                  <stop offset="50%" stopColor="#fb923c" stopOpacity="0.92" />
                  <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0.95" />
                </linearGradient>
              </defs>
              <rect width="360" height="230" rx="18" fill="url(#arenaSky)" stroke="#1e293b" />
              <polygon points="85,0 130,0 165,230 50,230" fill="#fb923c" opacity="0.06" />
              <polygon points="235,0 290,0 330,230 205,230" fill="#2dd4bf" opacity="0.06" />

              {/* Left High Bar */}
              <line x1="78" y1="88" x2="78" y2="196" stroke="#475569" strokeWidth="4" />
              <line x1="62" y1="196" x2="94" y2="196" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
              <circle cx="78" cy="88" r="6" fill="#fb923c" />

              {/* Parabolic Flight Arc */}
              <path
                d="M 84 88 Q 168 18 248 92"
                fill="none"
                stroke="url(#arcTrail)"
                strokeWidth="3.5"
                strokeDasharray="6 6"
                strokeLinecap="round"
              />

              {/* Mid-air Gymnast Silhouette in Tuck */}
              <g transform="translate(174, 52) rotate(-28)">
                <circle cx="0" cy="-16" r="6.5" fill="#f8fafc" />
                <path
                  d="M 0 -9 L -4 6 L 7 12 M 0 -6 L 10 -12"
                  stroke="#fb923c"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
                <circle cx="12" cy="-14" r="2.5" fill="#f8fafc" />
              </g>

              {/* Collectible Stars along Arc */}
              <path
                d="M135 44 l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z"
                fill="#fbbf24"
              />
              <path
                d="M214 54 l2 4 4.4.6-3.2 3.1.7 4.4-3.9-2-3.9 2 .7-4.4-3.2-3.1 4.4-.6z"
                fill="#fbbf24"
              />

              {/* Right High Bar + Landing Mat */}
              <line x1="252" y1="92" x2="252" y2="196" stroke="#475569" strokeWidth="4" />
              <line x1="236" y1="196" x2="268" y2="196" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
              <circle cx="252" cy="92" r="6" fill="#2dd4bf" />

              {/* Goal Landing Mat */}
              <rect x="282" y="176" width="58" height="20" rx="4" fill="#10b981" opacity="0.22" stroke="#10b981" />
              <line x1="311" y1="142" x2="311" y2="176" stroke="#e2e8f0" strokeWidth="2" />
              <polygon points="311,142 332,149 311,156" fill="#10b981" />

              {/* Arena Floor */}
              <line x1="16" y1="196" x2="344" y2="196" stroke="#334155" strokeWidth="2" />
            </svg>
          </div>
        </section>

        {/* 4-Column Tabular Stat Strip */}
        <section className="grid grid-cols-2 sm:grid-cols-4 rounded-2xl border border-slate-800 bg-slate-900/55 divide-y sm:divide-y-0 sm:divide-x divide-slate-800">
          <div className="px-4 py-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Levels Cleared
            </div>
            <div className="mt-1 font-display font-mono-num text-xl sm:text-2xl font-extrabold text-emerald-400">
              {levelsCleared}
            </div>
          </div>
          <div className="px-4 py-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Stars Earned
            </div>
            <div className="mt-1 font-display font-mono-num text-xl sm:text-2xl font-extrabold text-amber-300">
              {totalStarsEarned}
            </div>
          </div>
          <div className="px-4 py-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Career Points
            </div>
            <div className="mt-1 font-display font-mono-num text-xl sm:text-2xl font-extrabold text-white">
              {totalPoints.toLocaleString('en-US')}
            </div>
          </div>
          <div className="px-4 py-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Career Tricks
            </div>
            <div className="mt-1 font-display font-mono-num text-xl sm:text-2xl font-extrabold text-orange-400">
              {totalTricks.toLocaleString('en-US')}
            </div>
          </div>
        </section>

        {/* Main Navigation Tabs */}
        <nav className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-slate-900 border border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab('campaign')}
            className={`min-h-[44px] px-3 rounded-xl text-xs sm:text-sm font-display font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
              activeTab === 'campaign'
                ? 'bg-orange-500 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800/70'
            }`}
          >
            <Trophy className="w-4 h-4 shrink-0" />
            <span>Level Line</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('maps')}
            className={`min-h-[44px] px-3 rounded-xl text-xs sm:text-sm font-display font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
              activeTab === 'maps'
                ? 'bg-orange-500 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800/70'
            }`}
          >
            <Compass className="w-4 h-4 shrink-0" />
            <span>Explore Maps ({GAME_MAPS.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('leaderboard')}
            className={`min-h-[44px] px-3 rounded-xl text-xs sm:text-sm font-display font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
              activeTab === 'leaderboard'
                ? 'bg-orange-500 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800/70'
            }`}
          >
            <Crown className="w-4 h-4 shrink-0" />
            <span>Leaderboard</span>
          </button>
        </nav>

        {/* TAB 1: CAMPAIGN LEVEL LINE */}
        {activeTab === 'campaign' && (
          <div className="space-y-6">
            <section>
              <div className="flex items-center justify-between mb-3 gap-2">
                <h3 className="font-display text-sm sm:text-base font-bold text-slate-200 uppercase tracking-wider">
                  Level Line ({blockStart}–{nextMilestone})
                </h3>
                <span className="text-xs font-mono-num text-slate-400">
                  Every 10th level = 1 Attempt Bonus
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {levelNodes.map((lvl) => {
                  const isCurrent = lvl === currentLevel;
                  const isCleared = lvl < currentLevel;
                  const isBonus = lvl % 10 === 0;
                  const best = bestScores[String(lvl)] ?? 0;

                  return (
                    <button
                      key={lvl}
                      type="button"
                      disabled={!isCurrent}
                      onClick={isCurrent ? onStartCampaign : undefined}
                      className={`text-left rounded-2xl border p-3.5 transition-all flex flex-col justify-between min-h-[94px] ${
                        isCurrent
                          ? isBonus
                            ? 'bg-amber-500/15 border-amber-400 shadow-lg hover:bg-amber-500/20 active:scale-[0.98] cursor-pointer'
                            : 'bg-orange-500/15 border-orange-500 shadow-lg hover:bg-orange-500/20 active:scale-[0.98] cursor-pointer'
                          : isCleared
                          ? 'bg-slate-900/75 border-emerald-500/30 opacity-90 cursor-default'
                          : isBonus
                          ? 'bg-slate-900/50 border-amber-500/25 opacity-75 cursor-default'
                          : 'bg-slate-900/40 border-slate-800/80 opacity-65 cursor-default'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-display text-lg font-extrabold font-mono-num ${
                            isCurrent
                              ? isBonus
                                ? 'text-amber-300'
                                : 'text-orange-400'
                              : isCleared
                              ? 'text-emerald-400'
                              : isBonus
                              ? 'text-amber-300/80'
                              : 'text-slate-400'
                          }`}
                        >
                          {lvl}
                        </span>

                        {isCleared ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : isCurrent ? (
                          <Play
                            className={`w-4 h-4 fill-current shrink-0 ${
                              isBonus ? 'text-amber-300' : 'text-orange-400'
                            }`}
                          />
                        ) : (
                          <Lock className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                        )}
                      </div>

                      <div className="mt-2">
                        {isBonus ? (
                          <div className="flex items-center gap-1 text-[11px] font-mono-num font-bold text-amber-300 leading-tight">
                            <Star className="w-3 h-3 fill-current shrink-0" />
                            <span>Bonus · 1 Try</span>
                          </div>
                        ) : isCurrent ? (
                          <div className="text-[11px] font-semibold text-white">
                            Tap to Play
                          </div>
                        ) : isCleared ? (
                          <div className="text-[11px] font-mono-num text-slate-400 truncate">
                            {best > 0 ? `${best.toLocaleString('en-US')} pts` : 'Cleared'}
                          </div>
                        ) : (
                          <div className="text-[11px] text-slate-500">Locked</div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Quick Control Guide */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs text-slate-300 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4">
              <div>
                <span className="font-semibold text-white">Arch</span>
                <span className="text-slate-400"> · back swing / backflip</span>
              </div>
              <div>
                <span className="font-semibold text-white">Drive</span>
                <span className="text-slate-400"> · pump forward / sprint</span>
              </div>
              <div>
                <span className="font-semibold text-sky-300">Tuck</span>
                <span className="text-slate-400"> · tight aerial spin</span>
              </div>
              <div>
                <span className="font-semibold text-orange-400">Action</span>
                <span className="text-slate-400"> · release / jump (auto-grab ON)</span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CURATED MAP & THEME EXPLORER */}
        {activeTab === 'maps' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-white">
                  Explore Arenas & New Themes
                </h3>
                <p className="text-xs text-slate-400">
                  Play any curated map freely—earn coins, set map records, and complete quests.
                </p>
              </div>
            </div>

            {/* Theme Filter Strip */}
            <div className="flex flex-wrap gap-1.5">
              {THEME_FILTERS.map((f) => {
                const active = themeFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setThemeFilter(f.id)}
                    className={`min-h-[38px] px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-orange-500 border-orange-400 text-slate-950 font-bold'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <span>{f.label}</span>
                    {f.badge && (
                      <span
                        className={`text-[10px] font-mono-num uppercase px-1 rounded ${
                          active
                            ? 'bg-slate-950/20 text-slate-950'
                            : 'bg-purple-500/20 text-purple-300'
                        }`}
                      >
                        {f.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredMaps.map((m) => {
                const meta = getThemeMeta(m.theme);
                const ThemeIcon = meta.icon;
                const mapScore = bestScores[m.id] ?? 0;
                const mapStars = bestStars[m.id] ?? 0;
                const totalStars = m.stars.length;

                return (
                  <div
                    key={m.id}
                    className={`rounded-2xl border bg-gradient-to-br ${meta.bgTint} ${meta.borderClass} p-4 flex flex-col justify-between gap-4 transition-colors`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div className={`inline-flex items-center gap-1.5 text-xs font-semibold ${meta.accentText}`}>
                          <ThemeIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>{meta.label}</span>
                        </div>
                        <span className="text-[11px] font-mono-num text-slate-400">
                          {getModeLabel(m.mode)} · {m.difficulty}
                        </span>
                      </div>

                      <h4 className="font-display text-lg font-bold text-white leading-snug">
                        {m.name}
                      </h4>
                      <p className="text-xs text-slate-300/90 mt-1 line-clamp-2 leading-relaxed">
                        {m.subtitle}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                      <div className="text-xs font-mono-num text-slate-400">
                        {mapScore > 0 ? (
                          <div className="flex items-center gap-2">
                            <span className="text-slate-200 font-semibold">
                              {mapScore.toLocaleString('en-US')} pts
                            </span>
                            {totalStars > 0 && (
                              <span className="inline-flex items-center gap-0.5 text-amber-300">
                                <Star className="w-3 h-3 fill-current" />
                                {mapStars}/{totalStars}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span>Unplayed</span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onPlayCustomMap(m)}
                        className="min-h-[40px] px-4 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-display font-bold text-xs flex items-center gap-1.5 active:scale-95 transition-transform whitespace-nowrap"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Play</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 3: CLOUD LEADERBOARD */}
        {activeTab === 'leaderboard' && (
          <section className="rounded-3xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
                  <Crown className="w-5 h-5 text-amber-400" />
                  <span>Global Cloud Leaderboard</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Top Flipbar athletes ranked by total career points.
                </p>
              </div>

              {user && (
                <button
                  type="button"
                  disabled={lbLoading}
                  onClick={() => void fetchLeaderboard()}
                  className="min-h-[40px] px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${lbLoading ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
              )}
            </div>

            {!user ? (
              <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-6 text-center space-y-3">
                <Cloud className="w-8 h-8 text-sky-400 mx-auto" />
                <div className="font-display text-base font-bold text-white">
                  Sign in to view & join the Global Leaderboard
                </div>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Connect an Email/Password or Google account to back up your levels, coins, outfits, and compete on the live cloud leaderboard.
                </p>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="min-h-[44px] px-5 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-display font-bold text-sm inline-flex items-center gap-2 active:scale-95 transition-transform"
                >
                  <Cloud className="w-4 h-4" />
                  <span>Sign In / Create Account</span>
                </button>
              </div>
            ) : lbError ? (
              <div className="rounded-2xl bg-rose-500/10 border border-rose-500/35 p-4 text-xs text-rose-200 flex items-center justify-between gap-3">
                <span>{lbError}</span>
                <button
                  type="button"
                  onClick={() => void fetchLeaderboard()}
                  className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 font-semibold"
                >
                  Retry
                </button>
              </div>
            ) : lbLoading && leaderboard.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                Loading leaderboard rankings...
              </div>
            ) : leaderboard.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                No cloud scores recorded yet. Clear a level while signed in to claim Rank #1!
              </div>
            ) : (
              <div className="divide-y divide-slate-800/80 rounded-2xl border border-slate-800 bg-slate-950/60 overflow-hidden">
                {leaderboard.map((entry, idx) => {
                  const isMe = entry.uid === user.uid;
                  const outfitName =
                    OUTFIT_PRESETS.find((o) => o.id === entry.outfit)?.name ?? entry.outfit;

                  return (
                    <div
                      key={entry.uid}
                      className={`px-4 py-3 flex items-center justify-between gap-3 ${
                        isMe ? 'bg-orange-500/12' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono-num text-xs font-extrabold shrink-0 ${
                            idx === 0
                              ? 'bg-amber-400 text-slate-950'
                              : idx === 1
                              ? 'bg-slate-300 text-slate-950'
                              : idx === 2
                              ? 'bg-orange-400 text-slate-950'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="font-display font-bold text-sm text-white truncate flex items-center gap-1.5">
                            <span>{entry.displayName}</span>
                            {isMe && (
                              <span className="text-[10px] font-mono-num uppercase text-orange-400">
                                You
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">
                            Lvl {entry.currentLevel} · {outfitName} · {entry.careerFlips} flips
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="font-mono-num text-sm font-extrabold text-amber-300">
                          {entry.careerPoints.toLocaleString('en-US')}
                        </div>
                        <div className="text-[10px] text-slate-500 uppercase">pts</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

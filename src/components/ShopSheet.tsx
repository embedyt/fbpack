import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Coins,
  FastForward,
  Lock,
  PackageOpen,
  RotateCcw,
  Shirt,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { OUTFIT_PRESETS } from '../data/maps';
import { CASE_DEFS, GAME_PASSES, rollCaseRouletteTape, SKIN_PRICES } from '../data/passes';
import {
  CaseDropResult,
  CaseTierId,
  CharacterStyle,
  OutfitId,
  PassId,
  PlayerInventory,
} from '../types/game';

interface ShopSheetProps {
  open: boolean;
  inventory: PlayerInventory;
  style: CharacterStyle;
  onOpenCase: (tier: CaseTierId) => CaseDropResult | null;
  onUnlockPass: (passId: PassId, price: number) => void;
  onToggleEquipPass: (passId: PassId) => void;
  onUnlockSkin: (skinId: OutfitId, price: number) => void;
  onEquipSkin: (skinId: OutfitId) => void;
  onClose: () => void;
}

const CARD_WIDTH = 120;
const CARD_GAP = 8;
const CARD_PITCH = CARD_WIDTH + CARD_GAP;
const WINNER_INDEX = 35;
const TOTAL_SLOTS = 44;

export function ShopSheet({
  open,
  inventory,
  style,
  onOpenCase,
  onUnlockPass,
  onToggleEquipPass,
  onUnlockSkin,
  onEquipSkin,
  onClose,
}: ShopSheetProps) {
  const [spinningTier, setSpinningTier] = useState<CaseTierId | null>(null);
  const [tape, setTape] = useState<CaseDropResult[]>([]);
  const [winnerDrop, setWinnerDrop] = useState<CaseDropResult | null>(null);
  const [spinComplete, setSpinComplete] = useState(false);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const winnerRef = useRef<CaseDropResult | null>(null);

  const cancelSpinAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!open) {
      cancelSpinAnimation();
      setSpinningTier(null);
    }
    return () => cancelSpinAnimation();
  }, [open, cancelSpinAnimation]);

  const finishSpin = useCallback((drop: CaseDropResult) => {
    cancelSpinAnimation();
    setSpinningTier(null);
    setSpinComplete(true);
    setWinnerDrop(drop);
    if (drop.rarity === 'Legendary' || drop.rarity === 'Epic') {
      soundEngine.playBonusClear();
    } else {
      soundEngine.playStar();
    }
    soundEngine.haptic(22);
  }, [cancelSpinAnimation]);

  const startRouletteAnimation = useCallback(
    (drop: CaseDropResult, tier: CaseTierId, items: CaseDropResult[]) => {
      cancelSpinAnimation();
      winnerRef.current = drop;
      setTape(items);
      setWinnerDrop(null);
      setSpinComplete(false);
      setSpinningTier(tier);

      const jitter = (Math.random() - 0.5) * (CARD_WIDTH * 0.42);
      const startTime = performance.now();
      const duration = 3400;
      let lastTickIndex = -1;

      const animate = (now: number) => {
        const vp = viewportRef.current;
        const tr = trackRef.current;
        if (!vp || !tr) {
          rafRef.current = requestAnimationFrame(animate);
          return;
        }

        const vpWidth = vp.clientWidth || 320;
        const targetX = -(
          WINNER_INDEX * CARD_PITCH +
          CARD_WIDTH * 0.5 -
          vpWidth * 0.5 +
          jitter
        );

        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);
        // CS:GO-style fast launch & dramatic suspense deceleration
        const eased = 1 - Math.pow(1 - t, 4.15);
        const curX = targetX * eased;
        tr.style.transform = `translate3d(${curX.toFixed(1)}px, 0, 0)`;

        const centerWorld = -curX + vpWidth * 0.5;
        const currentCardIdx = Math.floor(centerWorld / CARD_PITCH);
        if (currentCardIdx !== lastTickIndex && currentCardIdx >= 0) {
          lastTickIndex = currentCardIdx;
          soundEngine.playTick();
        }

        if (t < 1) {
          rafRef.current = requestAnimationFrame(animate);
        } else {
          finishSpin(drop);
        }
      };

      rafRef.current = requestAnimationFrame(animate);
    },
    [cancelSpinAnimation, finishSpin]
  );

  const handleSkipSpin = () => {
    const drop = winnerRef.current;
    if (!drop) return;
    const vp = viewportRef.current;
    const tr = trackRef.current;
    if (vp && tr) {
      const vpWidth = vp.clientWidth || 320;
      const finalX = -(WINNER_INDEX * CARD_PITCH + CARD_WIDTH * 0.5 - vpWidth * 0.5);
      tr.style.transform = `translate3d(${finalX.toFixed(1)}px, 0, 0)`;
    }
    finishSpin(drop);
  };

  if (!open) return null;

  const premiumSkins = OUTFIT_PRESETS.filter((p) => p.premium);

  const handleBuyCase = (tier: CaseTierId, price: number) => {
    if (spinningTier !== null || inventory.coins < price) return;
    soundEngine.unlock();
    const drop = onOpenCase(tier);
    if (!drop) return;
    const items = rollCaseRouletteTape(tier, inventory, drop, TOTAL_SLOTS, WINNER_INDEX);
    startRouletteAnimation(drop, tier, items);
  };

  const rarityStyle = (rarity: CaseDropResult['rarity']) => {
    if (rarity === 'Legendary') {
      return {
        border: 'border-amber-400 bg-gradient-to-b from-amber-500/25 to-slate-900',
        strip: 'bg-amber-400',
        badge: 'bg-amber-400 text-slate-950',
      };
    }
    if (rarity === 'Epic') {
      return {
        border: 'border-purple-400/80 bg-gradient-to-b from-purple-500/20 to-slate-900',
        strip: 'bg-purple-400',
        badge: 'bg-purple-500/30 border border-purple-400/60 text-purple-100',
      };
    }
    if (rarity === 'Rare') {
      return {
        border: 'border-sky-400/75 bg-gradient-to-b from-sky-500/20 to-slate-900',
        strip: 'bg-sky-400',
        badge: 'bg-sky-500/25 border border-sky-400/50 text-sky-100',
      };
    }
    return {
      border: 'border-slate-700 bg-slate-900',
      strip: 'bg-slate-500',
      badge: 'bg-slate-700 text-slate-200',
    };
  };

  const dropIcon = (type: CaseDropResult['type'], sizeClass = 'w-6 h-6') => {
    if (type === 'skin') return <Shirt className={`${sizeClass} text-sky-300`} />;
    if (type === 'fx') return <Zap className={`${sizeClass} text-yellow-300`} />;
    return <Coins className={`${sizeClass} text-amber-400`} />;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl bg-slate-900 border-t sm:border border-slate-800 rounded-t-3xl sm:rounded-3xl p-5 pb-safe max-h-[92vh] overflow-y-auto text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-slate-700 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-xl font-bold text-white">Cases & Shop</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Spin horizontal roulettes for Skins, Trail FX & Coins — 100% pure cosmetics, zero skill boosts.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/35 text-amber-300 font-mono-num text-sm font-bold">
              <Coins className="w-4 h-4 text-amber-400" />
              <span>{inventory.coins.toLocaleString('en-US')}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close shop"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* CS:GO-style Horizontal Case Roulette Viewport */}
        {tape.length > 0 && (
          <div className="mb-6 rounded-2xl border border-slate-700/90 bg-slate-950 p-3.5 shadow-inner">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-display font-bold text-slate-200">
                {spinningTier
                  ? `Rolling ${CASE_DEFS.find((c) => c.id === spinningTier)?.name ?? 'Case'}...`
                  : 'Case Roll Result'}
              </span>
              {spinningTier && (
                <button
                  type="button"
                  onClick={handleSkipSpin}
                  className="min-h-[32px] px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1"
                >
                  <FastForward className="w-3.5 h-3.5" />
                  <span>Skip</span>
                </button>
              )}
            </div>

            {/* Roulette Viewport */}
            <div
              ref={viewportRef}
              className="relative w-full h-[126px] overflow-hidden rounded-xl bg-slate-900/90 border border-slate-800 select-none"
            >
              {/* Side fade vignettes */}
              <div className="pointer-events-none absolute inset-y-0 left-0 w-14 z-10 bg-gradient-to-r from-slate-950 to-transparent" />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-14 z-10 bg-gradient-to-l from-slate-950 to-transparent" />

              {/* Center winning needle */}
              <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center justify-between">
                <div className="w-0 h-0 border-l-[7px] border-r-[7px] border-t-[9px] border-l-transparent border-r-transparent border-t-amber-400" />
                <div className="w-[2px] flex-1 bg-amber-400/90 shadow-[0_0_10px_rgba(251,191,36,0.9)]" />
                <div className="w-0 h-0 border-l-[7px] border-r-[7px] border-b-[9px] border-l-transparent border-r-transparent border-b-amber-400" />
              </div>

              {/* Sliding Cards Track */}
              <div
                ref={trackRef}
                className="flex items-center h-full will-change-transform"
                style={{ gap: `${CARD_GAP}px` }}
              >
                {tape.map((item, idx) => {
                  const rs = rarityStyle(item.rarity);
                  const isWinnerHighlight = spinComplete && idx === WINNER_INDEX;
                  return (
                    <div
                      key={`${idx}-${item.title}`}
                      style={{ width: `${CARD_WIDTH}px`, minWidth: `${CARD_WIDTH}px` }}
                      className={`relative h-[106px] rounded-xl border p-2 flex flex-col items-center justify-center text-center overflow-hidden transition-transform ${
                        rs.border
                      } ${isWinnerHighlight ? 'ring-2 ring-amber-400 scale-[1.03]' : ''}`}
                    >
                      <div className={`absolute inset-x-0 bottom-0 h-1 ${rs.strip}`} />
                      <div className="mb-1.5">{dropIcon(item.type, 'w-6 h-6')}</div>
                      <div className="text-[11px] font-display font-bold text-white leading-tight line-clamp-2">
                        {item.title}
                      </div>
                      <div className="text-[9px] font-mono-num text-slate-400 mt-1 uppercase">
                        {item.rarity}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Revealed Winner Banner */}
            {spinComplete && winnerDrop && (
              <div className="mt-3 rounded-xl border border-amber-400/45 bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/35 p-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-11 h-11 rounded-xl bg-slate-800 border border-amber-400/30 flex items-center justify-center shrink-0">
                    {dropIcon(winnerDrop.type, 'w-5 h-5')}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[10px] font-mono-num font-bold uppercase px-2 py-0.5 rounded-md ${
                          rarityStyle(winnerDrop.rarity).badge
                        }`}
                      >
                        {winnerDrop.rarity}
                      </span>
                      <span className="font-display font-bold text-sm text-white truncate">
                        {winnerDrop.title}
                      </span>
                      {typeof winnerDrop.duplicateRefund === 'number' && winnerDrop.duplicateRefund > 0 && (
                        <span className="text-[11px] font-mono-num font-bold text-emerald-300">
                          +{winnerDrop.duplicateRefund} Refund
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-300 mt-0.5">{winnerDrop.subtitle}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {(() => {
                    const sameCrate = CASE_DEFS.find((c) => c.id === winnerDrop.tier);
                    if (!sameCrate || inventory.coins < sameCrate.price) return null;
                    return (
                      <button
                        type="button"
                        onClick={() => handleBuyCase(sameCrate.id, sameCrate.price)}
                        className="min-h-[38px] px-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-xs font-bold text-slate-950 flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Spin Again · {sameCrate.price}</span>
                      </button>
                    );
                  })()}
                  <button
                    type="button"
                    onClick={() => {
                      setTape([]);
                      setWinnerDrop(null);
                      setSpinComplete(false);
                    }}
                    className="min-h-[38px] px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Cases Section */}
        <div className="mb-6">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <PackageOpen className="w-3.5 h-3.5 text-amber-400" />
              <span>Upgraded Loot Cases</span>
            </div>
            <span className="text-xs font-mono-num text-slate-400">
              Opened: {inventory.casesOpened}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {CASE_DEFS.map((crate) => {
              const canAfford = inventory.coins >= crate.price && spinningTier === null;
              return (
                <div
                  key={crate.id}
                  className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-3 ${crate.accentClass.replace(/text-[^\s]+/, '')} bg-slate-950/70`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-display font-bold text-sm text-white">
                        {crate.name}
                      </span>
                      <PackageOpen className="w-4 h-4 text-amber-400 shrink-0" />
                    </div>
                    <div className="text-[11px] font-medium text-amber-300/90 mt-1">
                      {crate.tagline}
                    </div>
                    <div className="flex items-center flex-wrap gap-2 mt-2 text-[10px] font-mono-num">
                      {crate.oddsBreakdown.map((o) => (
                        <span key={o.label} className={o.color}>
                          {o.label} {o.pct}
                        </span>
                      ))}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
                      {crate.oddsSummary}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => handleBuyCase(crate.id, crate.price)}
                    className={`w-full min-h-[44px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-transform active:scale-95 whitespace-nowrap ${
                      canAfford
                        ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                        : 'bg-slate-800/70 text-slate-500 border border-slate-800 cursor-not-allowed'
                    }`}
                  >
                    {inventory.coins >= crate.price ? (
                      <Coins className="w-3.5 h-3.5" />
                    ) : (
                      <Lock className="w-3.5 h-3.5" />
                    )}
                    <span className="font-mono-num">Spin · {crate.price}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Visual Trail FX */}
        <div className="mb-6">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Zap className="w-3.5 h-3.5 text-orange-400" />
              <span>Visual Trail Effects</span>
            </div>
            <span className="text-xs text-emerald-400 font-medium">
              2× Coins earned in Quests
            </span>
          </div>

          <div className="space-y-2.5">
            {GAME_PASSES.map((pass) => {
              const owned = inventory.unlockedPasses.includes(pass.id);
              const equipped = inventory.equippedPasses.includes(pass.id);
              const canAfford = inventory.coins >= pass.price;

              return (
                <div
                  key={pass.id}
                  className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border transition-colors ${
                    equipped
                      ? 'bg-slate-800/90 border-orange-500/70'
                      : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-display font-bold text-sm text-white">
                        {pass.name}
                      </span>
                      <span className="text-xs text-slate-400">· {pass.tagline}</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      {pass.description}
                    </p>
                  </div>

                  {owned ? (
                    <button
                      type="button"
                      onClick={() => onToggleEquipPass(pass.id)}
                      className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 transition-transform active:scale-95 ${
                        equipped
                          ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-300'
                          : 'bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200'
                      }`}
                    >
                      {equipped && <Check className="w-3.5 h-3.5" />}
                      <span>{equipped ? 'Active' : 'Enable'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onUnlockPass(pass.id, pass.price)}
                      className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 transition-transform active:scale-95 ${
                        canAfford
                          ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                          : 'bg-slate-800/70 text-slate-500 border border-slate-800 cursor-not-allowed'
                      }`}
                    >
                      {canAfford ? (
                        <Coins className="w-3.5 h-3.5" />
                      ) : (
                        <Lock className="w-3.5 h-3.5" />
                      )}
                      <span className="font-mono-num">{pass.price}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Exclusive Character Skins */}
        <div className="mb-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
            <Sparkles className="w-3.5 h-3.5 text-sky-400" />
            <span>Unique Athlete Skins</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {premiumSkins.map((skin) => {
              const price = SKIN_PRICES[skin.id] ?? 120;
              const owned = inventory.unlockedSkins.includes(skin.id);
              const equipped = style.outfit === skin.id;
              const canAfford = inventory.coins >= price;

              return (
                <div
                  key={skin.id}
                  className={`flex items-center justify-between gap-2.5 p-3 rounded-2xl border ${
                    equipped
                      ? 'bg-slate-800/90 border-orange-500'
                      : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="w-8 h-8 rounded-xl border border-white/20 shrink-0 flex items-center justify-center"
                      style={{
                        background: `linear-gradient(135deg, ${skin.primaryColor} 55%, ${skin.secondaryColor} 55%)`,
                      }}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-display font-bold text-white truncate">
                        {skin.name}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {skin.id === 'gold'
                          ? 'Gold crown + trail'
                          : skin.id === 'void_walker'
                          ? 'Abyssal core + suit'
                          : skin.id === 'bunker_spec'
                          ? 'Hazard armor suit'
                          : skin.id === 'aurora_spirit'
                          ? 'Boreal frost suit'
                          : skin.id === 'mall_drip'
                          ? 'Neon atrium drip'
                          : skin.id === 'cyber'
                          ? 'Neon visor + full suit'
                          : 'Full pro suit'}
                      </div>
                    </div>
                  </div>

                  {owned ? (
                    <button
                      type="button"
                      onClick={() => onEquipSkin(skin.id)}
                      className={`min-h-[40px] px-3 rounded-xl text-xs font-bold shrink-0 ${
                        equipped
                          ? 'bg-orange-500 text-slate-950'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                      }`}
                    >
                      {equipped ? 'Equipped' : 'Equip'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onUnlockSkin(skin.id, price)}
                      className={`min-h-[40px] px-3 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1 ${
                        canAfford
                          ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                          : 'bg-slate-800/70 text-slate-500 border border-slate-800 cursor-not-allowed'
                      }`}
                    >
                      {canAfford ? (
                        <Coins className="w-3.5 h-3.5" />
                      ) : (
                        <Lock className="w-3.5 h-3.5" />
                      )}
                      <span className="font-mono-num">{price}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[48px] rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-display font-bold text-sm active:scale-[0.98] transition-transform"
        >
          Back
        </button>
      </div>
    </div>
  );
}

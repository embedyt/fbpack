import { CheckCircle2, Coins, Flame, Gift, Target, X } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { PlayerInventory, QuestDifficulty } from '../types/game';

interface QuestsSheetProps {
  open: boolean;
  inventory: PlayerInventory;
  onClaimQuest: (questId: string) => void;
  onClose: () => void;
}

const DIFF_LABEL: Record<QuestDifficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

const DIFF_COLOR: Record<QuestDifficulty, string> = {
  easy: 'text-sky-300',
  medium: 'text-orange-300',
  hard: 'text-rose-300',
};

export function QuestsSheet({
  open,
  inventory,
  onClaimQuest,
  onClose,
}: QuestsSheetProps) {
  if (!open) return null;

  const hasBuff = inventory.doubleCoinCharges > 0;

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

        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-400" />
              <span>Skill Quests</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Easy quests award Gold Coins. Medium & Hard quests also unlock 2× Coins!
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
              aria-label="Close quests"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Quest-Exclusive 2x Coins Buff Banner */}
        <div
          className={`mb-5 rounded-2xl border p-3.5 flex items-center justify-between gap-3 ${
            hasBuff
              ? 'bg-emerald-500/15 border-emerald-400/50'
              : 'bg-slate-950/70 border-slate-800'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                hasBuff
                  ? 'bg-emerald-400/20 text-emerald-300 border border-emerald-400/40'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              <Flame className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-display font-bold text-white">
                {hasBuff
                  ? `2× Coins Active (${inventory.doubleCoinCharges} ${
                      inventory.doubleCoinCharges === 1 ? 'Level' : 'Levels'
                    } Left)`
                  : '2× Coins Boost · Medium & Hard Quests'}
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                {hasBuff
                  ? 'Doubles all coin pickups & finish payouts on cleared levels.'
                  : '2× Coins cannot be bought in the shop—complete Medium or Hard quests below!'}
              </div>
            </div>
          </div>
          {hasBuff && (
            <span className="px-2.5 py-1 rounded-lg bg-emerald-400 text-slate-950 font-mono-num text-xs font-extrabold shrink-0">
              2× ON
            </span>
          )}
        </div>

        {/* Active Quests Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
          {inventory.quests.map((quest) => {
            const pct = Math.min(100, Math.round((quest.progress / quest.target) * 100));
            const ready = quest.progress >= quest.target;
            const diff = quest.difficulty ?? 'medium';

            return (
              <div
                key={quest.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between transition-colors ${
                  ready
                    ? 'bg-emerald-950/35 border-emerald-400/60 shadow-lg'
                    : 'bg-slate-950/65 border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-sm text-white truncate">
                      {quest.title}
                    </span>
                    <span className={`text-xs font-semibold shrink-0 ${DIFF_COLOR[diff]}`}>
                      {DIFF_LABEL[diff]}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {quest.description}
                  </p>

                  <div className="mt-2.5 flex items-center gap-2 text-xs font-mono-num text-slate-300 flex-wrap">
                    <span className="text-amber-300 font-semibold">
                      +{quest.rewardCoins} Coins
                    </span>
                    {quest.rewardDoubleLevels > 0 && (
                      <>
                        <span aria-hidden="true" className="text-slate-600">·</span>
                        <span className="text-emerald-300 font-semibold">
                          +{quest.rewardDoubleLevels} Lvl 2× Coins
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="mt-3">
                  {ready ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.unlock();
                        soundEngine.playBonusClear();
                        soundEngine.haptic(18);
                        onClaimQuest(quest.id);
                      }}
                      className="w-full min-h-[42px] px-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-display font-extrabold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-transform shadow-md"
                    >
                      <Gift className="w-3.5 h-3.5" />
                      <span>Claim Reward</span>
                    </button>
                  ) : (
                    <>
                      <div className="flex items-center justify-between text-[11px] font-mono-num text-slate-400 mb-1.5">
                        <span>Progress</span>
                        <span>
                          {Math.min(quest.progress, quest.target).toLocaleString('en-US')} /{' '}
                          {quest.target.toLocaleString('en-US')}
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-orange-500 transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400 font-mono-num mb-4 px-1">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Quests completed: {inventory.questsCompleted}</span>
          </span>
          <span>New quest spawns automatically on claim</span>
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

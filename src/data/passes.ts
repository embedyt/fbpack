import { OUTFIT_PRESETS } from './maps';
import {
  CaseDropResult,
  CaseTierId,
  OutfitId,
  PassId,
  PlayerInventory,
  QuestDifficulty,
  QuestItem,
  QuestKind,
} from '../types/game';

export interface GamePassDef {
  id: PassId;
  name: string;
  tagline: string;
  description: string;
  price: number;
  badgeColor: string;
  accentHex: string;
}

// Shop effects are strictly cosmetic visual trails (2x Coins is exclusive to Quests!)
export const GAME_PASSES: GamePassDef[] = [
  {
    id: 'golden_aura',
    name: 'Golden Comet FX',
    tagline: 'Gold Trail Effect',
    description: 'Pure cosmetic visual effect: glowing golden motion ribbon during flips and flights.',
    price: 95,
    badgeColor: 'text-yellow-300 border-yellow-500/40 bg-yellow-500/10',
    accentHex: '#FDE047',
  },
  {
    id: 'neon_aura',
    name: 'Cyber Pulse FX',
    tagline: 'Neon Trail Effect',
    description: 'Pure cosmetic visual effect: electric cyan energy ring & neon flight trail.',
    price: 95,
    badgeColor: 'text-cyan-300 border-cyan-500/40 bg-cyan-500/10',
    accentHex: '#22D3EE',
  },
  {
    id: 'aurora_mist',
    name: 'Aurora Mist FX',
    tagline: 'Boreal Trail Effect',
    description: 'Pure cosmetic visual effect: emerald-teal northern lights ribbon on aerial stunts.',
    price: 125,
    badgeColor: 'text-teal-300 border-teal-500/40 bg-teal-500/10',
    accentHex: '#2DD4BF',
  },
  {
    id: 'flame_surge',
    name: 'Magma Blaze FX',
    tagline: 'Ember Trail Effect',
    description: 'Pure cosmetic visual effect: blazing amber-orange ember stream & flare burst.',
    price: 130,
    badgeColor: 'text-orange-300 border-orange-500/40 bg-orange-500/10',
    accentHex: '#FB923C',
  },
  {
    id: 'void_rift',
    name: 'Void Rift FX',
    tagline: 'Abyssal Trail Effect',
    description: 'Pure cosmetic visual effect: cosmic violet-cyan dimensional ribbon & rift sparks.',
    price: 135,
    badgeColor: 'text-purple-300 border-purple-500/40 bg-purple-500/10',
    accentHex: '#A855F7',
  },
];

export const STARTER_SKIN_IDS: OutfitId[] = [
  'gymnast',
  'street',
  'calisthenics',
  'ninja',
  'champion',
  'pro',
];

export const SKIN_PRICES: Partial<Record<OutfitId, number>> = {
  cyber: 90,
  arctic: 110,
  crimson_flame: 130,
  viper: 145,
  mall_drip: 150,
  bunker_spec: 155,
  aurora_spirit: 165,
  galaxy: 170,
  void_walker: 195,
  gold: 210,
};

export interface CaseDef {
  id: CaseTierId;
  name: string;
  price: number;
  tagline: string;
  accentClass: string;
  oddsSummary: string;
  oddsBreakdown: { label: string; pct: string; color: string }[];
}

export const CASE_DEFS: CaseDef[] = [
  {
    id: 'gym',
    name: 'Gym Crate',
    price: 60,
    tagline: 'Starter FX, Skins & Coins',
    accentClass: 'border-sky-500/40 bg-sky-500/10 text-sky-300',
    oddsSummary: 'Drops 35–95 Coins, Visual Trail FX, or Rare Athlete Skins (duplicates refund coins).',
    oddsBreakdown: [
      { label: 'Coins', pct: '56%', color: 'text-slate-300' },
      { label: 'Rare Skin', pct: '20%', color: 'text-sky-300' },
      { label: 'Trail FX', pct: '24%', color: 'text-purple-300' },
    ],
  },
  {
    id: 'pro',
    name: 'Pro Acrobat Case',
    price: 130,
    tagline: 'Rare Skins, Trail FX & Coins',
    accentClass: 'border-indigo-500/45 bg-indigo-500/10 text-indigo-300',
    oddsSummary: 'Drops 95–220 Coins, Trail FX, or Pro & Epic Skins (duplicates refund +90 Coins).',
    oddsBreakdown: [
      { label: 'Coins', pct: '50%', color: 'text-slate-300' },
      { label: 'Epic Skin', pct: '34%', color: 'text-purple-300' },
      { label: 'Trail FX', pct: '16%', color: 'text-cyan-300' },
    ],
  },
  {
    id: 'bunker_supply',
    name: 'Bunker Supply',
    price: 175,
    tagline: 'Bunker Spec, Mall Drip & Trail FX',
    accentClass: 'border-amber-500/45 bg-amber-500/10 text-amber-300',
    oddsSummary: 'High chance for Bunker Spec, Mall Drip, Aurora Spirit, or Magma/Aurora FX.',
    oddsBreakdown: [
      { label: 'Coins', pct: '42%', color: 'text-slate-300' },
      { label: 'Epic Skin', pct: '36%', color: 'text-amber-300' },
      { label: 'Trail FX', pct: '22%', color: 'text-teal-300' },
    ],
  },
  {
    id: 'champion',
    name: 'Champion Vault',
    price: 220,
    tagline: 'Legendary Skins & Gold Bullion',
    accentClass: 'border-yellow-400/50 bg-yellow-500/15 text-yellow-300',
    oddsSummary: 'Drops 180–420 Coins or Galaxy / 24K Legend Champion Skins (duplicates refund +160 Coins).',
    oddsBreakdown: [
      { label: 'Gold Vault', pct: '56%', color: 'text-amber-300' },
      { label: 'Legendary Skin', pct: '44%', color: 'text-yellow-300' },
    ],
  },
  {
    id: 'void_relic',
    name: 'Void Relic',
    price: 320,
    tagline: 'Void Walker, Void Rift FX & Jackpot',
    accentClass: 'border-purple-400/60 bg-purple-500/15 text-purple-300',
    oddsSummary: 'Guaranteed Epic+ drop: Void Walker, Void Rift FX, Aurora/24K Skins, or 280–620 Coins.',
    oddsBreakdown: [
      { label: 'Jackpot Coins', pct: '35%', color: 'text-slate-200' },
      { label: 'Legendary Skin', pct: '42%', color: 'text-purple-300' },
      { label: 'Cosmic FX', pct: '23%', color: 'text-fuchsia-300' },
    ],
  },
];

function randInt(min: number, max: number): number {
  return Math.floor(min + Math.random() * (max - min + 1));
}

export function rollCaseDrop(
  tier: CaseTierId,
  inventory: PlayerInventory,
  allowDuplicateVisual = false
): CaseDropResult {
  const r = Math.random();
  const premiumSkins = OUTFIT_PRESETS.filter((p) => p.premium);
  const lockedSkins = premiumSkins.filter((p) => !inventory.unlockedSkins.includes(p.id));
  const lockedFx = GAME_PASSES.filter((fx) => !inventory.unlockedPasses.includes(fx.id));

  const makeSkinDrop = (
    poolIds: OutfitId[],
    rarity: CaseDropResult['rarity'],
    dupRefund: number,
    subtitle: string
  ): CaseDropResult => {
    const preferredLocked = lockedSkins.filter((s) => poolIds.includes(s.id));
    const chosenLocked =
      preferredLocked.length > 0
        ? preferredLocked[Math.floor(Math.random() * preferredLocked.length)]
        : lockedSkins.length > 0
        ? lockedSkins[Math.floor(Math.random() * lockedSkins.length)]
        : null;

    if (chosenLocked) {
      return {
        tier,
        rarity,
        type: 'skin',
        title: `Unlocked: ${chosenLocked.name}`,
        subtitle,
        coinsAwarded: 0,
        skinId: chosenLocked.id,
      };
    }

    const fallbackPool = premiumSkins.filter((s) => poolIds.includes(s.id));
    const dupSkin =
      fallbackPool.length > 0
        ? fallbackPool[Math.floor(Math.random() * fallbackPool.length)]
        : premiumSkins[Math.floor(Math.random() * premiumSkins.length)];

    if (allowDuplicateVisual) {
      return {
        tier,
        rarity,
        type: 'skin',
        title: dupSkin.name,
        subtitle: `Duplicate bonus +${dupRefund} Coins`,
        coinsAwarded: 0,
        duplicateRefund: dupRefund,
        skinId: dupSkin.id,
      };
    }

    return {
      tier,
      rarity,
      type: 'skin',
      title: `Duplicate: ${dupSkin.name}`,
      subtitle: `Already owned! Converted into +${dupRefund} Bonus Coins.`,
      coinsAwarded: 0,
      duplicateRefund: dupRefund,
      skinId: dupSkin.id,
    };
  };

  const makeFxDrop = (
    poolIds: PassId[],
    rarity: CaseDropResult['rarity'],
    dupRefund: number
  ): CaseDropResult => {
    const preferredLocked = lockedFx.filter((fx) => poolIds.includes(fx.id));
    const chosenLocked =
      preferredLocked.length > 0
        ? preferredLocked[Math.floor(Math.random() * preferredLocked.length)]
        : lockedFx.length > 0
        ? lockedFx[Math.floor(Math.random() * lockedFx.length)]
        : null;

    if (chosenLocked) {
      return {
        tier,
        rarity,
        type: 'fx',
        title: `Unlocked: ${chosenLocked.name}`,
        subtitle: 'Pure cosmetic trail effect automatically equipped.',
        coinsAwarded: 0,
        passId: chosenLocked.id,
      };
    }

    const fallbackPool = GAME_PASSES.filter((fx) => poolIds.includes(fx.id));
    const dupFx =
      fallbackPool.length > 0
        ? fallbackPool[Math.floor(Math.random() * fallbackPool.length)]
        : GAME_PASSES[Math.floor(Math.random() * GAME_PASSES.length)];

    return {
      tier,
      rarity,
      type: 'fx',
      title: allowDuplicateVisual ? dupFx.name : `Duplicate: ${dupFx.name}`,
      subtitle: `Already owned! Converted into +${dupRefund} Bonus Coins.`,
      coinsAwarded: 0,
      duplicateRefund: dupRefund,
      passId: dupFx.id,
    };
  };

  if (tier === 'gym') {
    if (r < 0.24) {
      return makeFxDrop(['golden_aura', 'neon_aura'], 'Epic', 55);
    }
    if (r < 0.44) {
      return makeSkinDrop(['cyber', 'arctic'], 'Rare', 60, 'Cosmetic athlete outfit equipped!');
    }
    const c = randInt(35, 95);
    return {
      tier,
      rarity: c >= 80 ? 'Rare' : 'Common',
      type: 'coins',
      title: `+${c} Gold Coins`,
      subtitle: 'Coin stash unlocked from Gym Crate.',
      coinsAwarded: c,
    };
  }

  if (tier === 'pro') {
    if (r < 0.34) {
      return makeSkinDrop(
        ['cyber', 'arctic', 'crimson_flame', 'viper', 'mall_drip'],
        'Epic',
        95,
        'Epic cosmetic athlete suit equipped!'
      );
    }
    if (r < 0.5) {
      return makeFxDrop(['golden_aura', 'neon_aura', 'aurora_mist'], 'Epic', 85);
    }
    const c = randInt(95, 220);
    return {
      tier,
      rarity: c >= 180 ? 'Epic' : 'Rare',
      type: 'coins',
      title: `+${c} Gold Coins`,
      subtitle: 'Heavy coin bundle from Pro Acrobat Case.',
      coinsAwarded: c,
    };
  }

  if (tier === 'bunker_supply') {
    if (r < 0.36) {
      return makeSkinDrop(
        ['bunker_spec', 'mall_drip', 'aurora_spirit', 'crimson_flame', 'viper'],
        'Epic',
        125,
        'Special Tactical / Atrium outfit equipped!'
      );
    }
    if (r < 0.58) {
      return makeFxDrop(['flame_surge', 'aurora_mist', 'neon_aura'], 'Epic', 110);
    }
    const c = randInt(135, 290);
    return {
      tier,
      rarity: c >= 230 ? 'Epic' : 'Rare',
      type: 'coins',
      title: `+${c} Gold Coins`,
      subtitle: 'Reinforced bullion cache from Bunker Supply.',
      coinsAwarded: c,
    };
  }

  if (tier === 'champion') {
    if (r < 0.44) {
      return makeSkinDrop(
        ['gold', 'galaxy', 'aurora_spirit'],
        'Legendary',
        165,
        'Legendary Champion outfit unlocked & equipped!'
      );
    }
    const c = randInt(180, 420);
    return {
      tier,
      rarity: c >= 320 ? 'Legendary' : 'Epic',
      type: 'coins',
      title: `+${c} Gold Coins`,
      subtitle: 'Champion Vault gold coin payout!',
      coinsAwarded: c,
    };
  }

  // Void Relic
  if (r < 0.42) {
    return makeSkinDrop(
      ['void_walker', 'galaxy', 'gold', 'aurora_spirit'],
      'Legendary',
      235,
      'Mythic Void Relic outfit unlocked & equipped!'
    );
  }
  if (r < 0.65) {
    return makeFxDrop(['void_rift', 'aurora_mist', 'flame_surge'], 'Legendary', 195);
  }
  const c = randInt(280, 620);
  return {
    tier,
    rarity: c >= 480 ? 'Legendary' : 'Epic',
    type: 'coins',
    title: `+${c} Gold Coins`,
    subtitle: 'Dimensional jackpot from Void Relic!',
    coinsAwarded: c,
  };
}

export function rollCaseRouletteTape(
  tier: CaseTierId,
  inventory: PlayerInventory,
  winner: CaseDropResult,
  totalSlots = 44,
  winnerIndex = 35
): CaseDropResult[] {
  const tape: CaseDropResult[] = [];
  for (let i = 0; i < totalSlots; i++) {
    if (i === winnerIndex) {
      tape.push(winner);
    } else {
      tape.push(rollCaseDrop(tier, inventory, true));
    }
  }
  return tape;
}

interface QuestTemplate {
  kind: QuestKind;
  difficulty: QuestDifficulty;
  title: string;
  desc: (target: number) => string;
  targets: number[];
  baseCoins: number;
  doubleLevels: number;
}

export const QUEST_TEMPLATES: QuestTemplate[] = [
  // EASY QUESTS (Coins rewards)
  {
    kind: 'flips',
    difficulty: 'easy',
    title: 'Warm-Up Flips',
    desc: (t) => `Land ${t} aerial flips in runs`,
    targets: [5, 7, 9, 12],
    baseCoins: 40,
    doubleLevels: 0,
  },
  {
    kind: 'trampolines',
    difficulty: 'easy',
    title: 'Spring Hopper',
    desc: (t) => `Bounce off ${t} trampolines`,
    targets: [4, 6, 8, 10],
    baseCoins: 40,
    doubleLevels: 0,
  },
  {
    kind: 'coins',
    difficulty: 'easy',
    title: 'Pocket Gold',
    desc: (t) => `Earn ${t} coins on cleared levels`,
    targets: [30, 45, 65, 85],
    baseCoins: 45,
    doubleLevels: 0,
  },
  {
    kind: 'landings',
    difficulty: 'easy',
    title: 'Clean Feet',
    desc: (t) => `Stick ${t} clean landings on mats or blocks`,
    targets: [4, 6, 8, 11],
    baseCoins: 45,
    doubleLevels: 0,
  },

  // MEDIUM QUESTS (Coins + 2x Coins!)
  {
    kind: 'bars',
    difficulty: 'medium',
    title: 'High Bar Flyer',
    desc: (t) => `Complete ${t} high-bar transfers`,
    targets: [6, 9, 13, 18],
    baseCoins: 65,
    doubleLevels: 2,
  },
  {
    kind: 'rings',
    difficulty: 'medium',
    title: 'Ring Threader',
    desc: (t) => `Fly through ${t} aerial boost rings`,
    targets: [4, 6, 9, 12],
    baseCoins: 65,
    doubleLevels: 2,
  },
  {
    kind: 'stars',
    difficulty: 'medium',
    title: 'Star Hunter',
    desc: (t) => `Collect ${t} stars on finished levels`,
    targets: [6, 9, 13, 18],
    baseCoins: 70,
    doubleLevels: 2,
  },
  {
    kind: 'levels',
    difficulty: 'medium',
    title: 'Line Climber',
    desc: (t) => `Clear ${t} levels in the Level Line`,
    targets: [3, 4, 6, 8],
    baseCoins: 75,
    doubleLevels: 3,
  },

  // HARD QUESTS (Big Coins + 3–5 Levels of 2x Coins!)
  {
    kind: 'score',
    difficulty: 'hard',
    title: 'Acrobat Legend',
    desc: (t) => `Score ${t.toLocaleString('en-US')} total trick points`,
    targets: [4500, 7500, 11000, 16000],
    baseCoins: 110,
    doubleLevels: 4,
  },
  {
    kind: 'flips',
    difficulty: 'hard',
    title: 'Gravity Master',
    desc: (t) => `Land ${t} clean flips across levels`,
    targets: [16, 22, 30, 40],
    baseCoins: 105,
    doubleLevels: 4,
  },
  {
    kind: 'bars',
    difficulty: 'hard',
    title: 'Iron Grip Pro',
    desc: (t) => `Nail ${t} high-bar transfers`,
    targets: [14, 20, 26, 35],
    baseCoins: 115,
    doubleLevels: 4,
  },
  {
    kind: 'stars',
    difficulty: 'hard',
    title: 'Golden Sweep',
    desc: (t) => `Bank ${t} stars on cleared stages`,
    targets: [12, 16, 22, 28],
    baseCoins: 120,
    doubleLevels: 5,
  },
];

export function generateQuest(
  tierIndex: number,
  excludeKinds: QuestKind[] = [],
  preferredDifficulty?: QuestDifficulty
): QuestItem {
  let candidates = preferredDifficulty
    ? QUEST_TEMPLATES.filter((q) => q.difficulty === preferredDifficulty)
    : QUEST_TEMPLATES;
  const withoutExcluded = candidates.filter((q) => !excludeKinds.includes(q.kind));
  if (withoutExcluded.length > 0) {
    candidates = withoutExcluded;
  }
  const tpl = candidates[Math.floor(Math.random() * candidates.length)];
  const step = Math.min(tpl.targets.length - 1, Math.floor(tierIndex / 4));
  const target = tpl.targets[step];
  const rewardCoins = tpl.baseCoins + step * 15;
  const rewardDoubleLevels =
    tpl.doubleLevels > 0 ? tpl.doubleLevels + (step >= 2 ? 1 : 0) : 0;

  return {
    id: `q-${tpl.difficulty}-${tpl.kind}-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    kind: tpl.kind,
    difficulty: tpl.difficulty,
    title: tpl.title,
    description: tpl.desc(target),
    target,
    progress: 0,
    rewardCoins,
    rewardDoubleLevels,
    claimed: false,
  };
}

export function createInitialQuests(): QuestItem[] {
  const q1 = generateQuest(0, [], 'easy');
  const q2 = generateQuest(0, [q1.kind], 'easy');
  const q3 = generateQuest(0, [q1.kind, q2.kind], 'medium');
  const q4 = generateQuest(1, [q1.kind, q2.kind, q3.kind], 'medium');
  const q5 = generateQuest(0, [q1.kind, q2.kind, q3.kind, q4.kind], 'hard');
  const q6 = generateQuest(1, [q3.kind, q4.kind, q5.kind], 'hard');
  return [q1, q2, q3, q4, q5, q6];
}

export const DEFAULT_INVENTORY: PlayerInventory = {
  coins: 0,
  unlockedPasses: [],
  equippedPasses: [],
  unlockedSkins: [...STARTER_SKIN_IDS],
  currentLevel: 1,
  doubleCoinCharges: 0,
  careerFlips: 0,
  careerBars: 0,
  casesOpened: 0,
  quests: createInitialQuests(),
  questsCompleted: 0,
};

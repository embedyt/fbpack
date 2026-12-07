export type GameMode = 'bars' | 'tumbling' | 'freestyle';

export type GameScreen = 'MENU' | 'PLAYING' | 'REPLAY';

export type MapTheme =
  | 'gym'
  | 'park'
  | 'city'
  | 'arena'
  | 'lava'
  | 'void'
  | 'atmospheric'
  | 'bunker'
  | 'mall';

export interface Vec2 {
  x: number;
  y: number;
}

export interface MotionSpec {
  ampX?: number;
  ampY?: number;
  speed?: number; // rad/s
  phase?: number;
}

export interface BarObj {
  id: string;
  x: number;
  y: number;
  stanchionHeight?: number;
  label?: string;
  motion?: MotionSpec;
}

export interface PlatformObj {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  type: 'box' | 'floor' | 'ramp-up' | 'ramp-down' | 'rooftop';
  color?: string;
  motion?: MotionSpec;
}

export interface TrampolineObj {
  id: string;
  x: number;
  y: number;
  w: number;
  power: number;
  motion?: MotionSpec;
}

export interface MatObj {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  isGoal?: boolean;
}

export interface StarObj {
  id: string;
  x: number;
  y: number;
}

export interface CoinObj {
  id: string;
  x: number;
  y: number;
  value?: number;
}

export interface BoostRingObj {
  id: string;
  x: number;
  y: number;
  vxBoost?: number;
  vyBoost?: number;
  motion?: MotionSpec;
}

export interface GameMap {
  id: string;
  mode: GameMode;
  name: string;
  subtitle: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  theme: MapTheme;
  spawn: Vec2;
  startOnBarId?: string;
  worldWidth: number;
  groundY: number;
  bars: BarObj[];
  platforms: PlatformObj[];
  trampolines: TrampolineObj[];
  mats: MatObj[];
  stars: StarObj[];
  coins?: CoinObj[];
  rings?: BoostRingObj[];
  isBonusStage?: boolean;
  stageNumber?: number;
}

export interface ControlInput {
  arch: boolean;
  tuck: boolean;
  action: boolean; // Release bar / Grab bar / Jump
  forward: boolean; // Run forward / Swing forward
}

export type OutfitId =
  | 'gymnast'
  | 'street'
  | 'calisthenics'
  | 'ninja'
  | 'champion'
  | 'pro'
  | 'cyber'
  | 'gold'
  | 'crimson_flame'
  | 'galaxy'
  | 'arctic'
  | 'viper'
  | 'void_walker'
  | 'bunker_spec'
  | 'aurora_spirit'
  | 'mall_drip';

export type PassId =
  | 'golden_aura'
  | 'neon_aura'
  | 'void_rift'
  | 'flame_surge'
  | 'aurora_mist';

export type AccessoryId =
  | 'none'
  | 'visor'
  | 'glasses'
  | 'headphones'
  | 'crown'
  | 'halo';

export type ShoeStyleId = 'classic' | 'neon' | 'rocket' | 'gold';

export type BodyScaleId = 'slim' | 'athletic' | 'pro';

export type EyeStyleId = 'dot' | 'fierce' | 'glow';

export type QuestDifficulty = 'easy' | 'medium' | 'hard';

export type QuestKind =
  | 'flips'
  | 'bars'
  | 'stars'
  | 'levels'
  | 'score'
  | 'coins'
  | 'trampolines'
  | 'rings'
  | 'landings';

export interface QuestItem {
  id: string;
  kind: QuestKind;
  difficulty: QuestDifficulty;
  title: string;
  description: string;
  target: number;
  progress: number;
  rewardCoins: number;
  rewardDoubleLevels: number;
  claimed: boolean;
}

export type CaseTierId = 'gym' | 'pro' | 'bunker_supply' | 'champion' | 'void_relic';

export type CaseDropType = 'coins' | 'skin' | 'fx';

export interface CaseDropResult {
  tier: CaseTierId;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  type: CaseDropType;
  title: string;
  subtitle: string;
  coinsAwarded: number;
  skinId?: OutfitId;
  passId?: PassId;
  duplicateRefund?: number;
}

export interface PlayerInventory {
  coins: number;
  unlockedPasses: PassId[];
  equippedPasses: PassId[];
  unlockedSkins: OutfitId[];
  currentLevel: number;
  doubleCoinCharges: number;
  careerFlips: number;
  careerBars: number;
  casesOpened: number;
  quests: QuestItem[];
  questsCompleted: number;
}

export interface CharacterStyle {
  outfit: OutfitId;
  primaryColor: string;
  secondaryColor: string;
  skinColor: string;
  hairColor: string;
  headband: boolean;
  trail: boolean;
  autoGrabBars: boolean;
  accessory?: AccessoryId;
  shoeStyle?: ShoeStyleId;
  bodyScale?: BodyScaleId;
  eyeStyle?: EyeStyleId;
  scarf?: boolean;
}

export interface TrickEvent {
  id: number;
  label: string;
  points: number;
  kind: 'flip' | 'bar' | 'landing' | 'crash' | 'boost' | 'star' | 'ring' | 'coin';
  timestamp: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  shape?: 'circle' | 'ring' | 'diamond';
}

export interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface FloatingPopup {
  id: number;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface ReplayFrame {
  nodes: Vec2[]; // 7 skeleton nodes
  grippedBarId: string | null;
  crashed: boolean;
  landedClean: boolean;
  camX: number;
  camY: number;
  camZoom: number;
  elapsedTime: number;
  trampolinePress: Record<string, number>;
  collectedStars: string[];
  collectedRings: string[];
  collectedCoins: string[];
}

export interface RunSummary {
  score: number;
  combo: number;
  bestCombo: number;
  flips: number;
  barTransfers: number;
  trampolinesBounced: number;
  ringsCollected: number;
  cleanLandings: number;
  starsCollected: number;
  totalStars: number;
  coinsCollected: number;
  landedClean: boolean;
  goalReached: boolean;
  crashed: boolean;
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  outfit: OutfitId;
  currentLevel: number;
  careerPoints: number;
  careerFlips: number;
}

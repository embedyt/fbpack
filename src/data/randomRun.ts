import { GAME_MAPS, generateMapCoins } from './maps';
import {
  BarObj,
  BoostRingObj,
  CoinObj,
  GameMap,
  GameMode,
  MapTheme,
  MatObj,
  MotionSpec,
  PlatformObj,
  StarObj,
  TrampolineObj,
} from '../types/game';

const STANDARD_THEMES: MapTheme[] = [
  'gym',
  'park',
  'arena',
  'city',
  'atmospheric',
  'bunker',
  'mall',
];

function createRng(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function randRange(min: number, max: number, rng: () => number): number {
  return Math.round(min + rng() * (max - min));
}

/**
 * Weighted random mode spin:
 * 60% High Bars, 30% Parkour, 10% Freestyle
 */
export function rollLevelMode(): GameMode {
  const r = Math.random();
  if (r < 0.6) return 'bars';
  if (r < 0.9) return 'tumbling';
  return 'freestyle';
}

function maybeMotion(
  levelNumber: number,
  rng: () => number,
  kind: 'bar' | 'box' | 'tramp' | 'ring',
  index: number
): MotionSpec | undefined {
  const chance =
    levelNumber < 2
      ? 0
      : levelNumber <= 5
      ? 0.45
      : levelNumber <= 14
      ? 0.68
      : 0.82;
  if (rng() > chance) return undefined;

  const phase = Number(((index * 1.15 + rng() * 2.2) % (Math.PI * 2)).toFixed(2));
  const speedBase = levelNumber <= 6 ? 1.25 : levelNumber <= 18 ? 1.45 : 1.65;
  const speed = Number((speedBase + rng() * 0.3).toFixed(2));

  if (kind === 'bar') {
    const modeRoll = rng();
    if (modeRoll < 0.48) {
      return { ampX: randRange(36, 54, rng), speed, phase };
    }
    if (modeRoll < 0.85) {
      return { ampY: randRange(28, 44, rng), speed, phase };
    }
    return { ampX: randRange(30, 44, rng), ampY: randRange(20, 30, rng), speed, phase };
  }

  if (kind === 'box') {
    return rng() < 0.55
      ? { ampX: randRange(36, 52, rng), speed: Number((speed * 0.9).toFixed(2)), phase }
      : { ampY: randRange(26, 40, rng), speed: Number((speed * 0.92).toFixed(2)), phase };
  }

  if (kind === 'tramp') {
    return { ampX: randRange(35, 55, rng), speed: Number((speed * 0.9).toFixed(2)), phase };
  }

  return rng() < 0.6
    ? { ampY: randRange(26, 40, rng), speed: Number((speed * 1.08).toFixed(2)), phase }
    : { ampX: randRange(28, 42, rng), speed: Number((speed * 1.05).toFixed(2)), phase };
}

function generateProceduralBonusStage(levelNumber: number, seed: number): GameMap {
  const rng = createRng(seed);
  const theme = STANDARD_THEMES[(Math.floor(levelNumber / 10) + 2) % STANDARD_THEMES.length];
  const groundY = 630;
  const barCount = 3;
  const bars: BarObj[] = [];
  const trampolines: TrampolineObj[] = [];
  const rings: BoostRingObj[] = [];
  const stars: StarObj[] = [];
  const coins: CoinObj[] = [];

  let cursorX = 300;
  let prevY = 240;

  for (let i = 0; i < barCount; i++) {
    const y = i === 0 ? 245 : randRange(215, 265, rng);
    bars.push({
      id: `b-${i + 1}`,
      x: cursorX,
      y,
      label: i === 0 ? 'Bonus' : undefined,
      motion:
        levelNumber >= 20 && i > 0
          ? { ampY: 32, speed: 1.4, phase: i * 1.3 }
          : undefined,
    });
    if (i > 0) {
      const midX = Math.round((cursorX - 310 + cursorX) * 0.5);
      const peakY = Math.min(prevY, y) - 65;
      stars.push({ id: `s-arc-${i}`, x: midX, y: peakY });
      rings.push({
        id: `ring-${i}`,
        x: midX,
        y: peakY + 42,
        vxBoost: 155,
        vyBoost: -150,
      });
      for (let c = -3; c <= 3; c++) {
        coins.push({
          id: `coin-b-${i}-${c}`,
          x: midX + c * 32,
          y: peakY - 26 + Math.abs(c) * 11,
          value: 2,
        });
      }
    }
    prevY = y;
    cursorX += randRange(310, 350, rng);
  }

  const trampX = cursorX - 115;
  trampolines.push({
    id: 'tramp-bonus',
    x: trampX,
    y: groundY - 38,
    w: 240,
    power: 1060,
  });

  const fountainX = trampX + 120;
  stars.push({ id: 's-fountain-1', x: fountainX, y: 260 });
  stars.push({ id: 's-fountain-2', x: fountainX + 190, y: 195 });
  rings.push({
    id: 'ring-finale',
    x: fountainX + 180,
    y: 235,
    vxBoost: 190,
    vyBoost: -145,
  });

  for (let i = 0; i < 8; i++) {
    coins.push({
      id: `coin-f-${i}`,
      x: fountainX + i * 44,
      y: 235 + (i % 2 === 0 ? -24 : 20),
      value: 2,
    });
  }

  const goalX = fountainX + 420;
  stars.push({ id: 's-goal-1', x: goalX + 140, y: groundY - 175 });
  stars.push({ id: 's-goal-2', x: goalX + 270, y: groundY - 140 });

  const mats: MatObj[] = [
    { id: 'mat-safe', x: 160, y: groundY - 34, w: Math.max(460, trampX - 200), h: 34 },
    { id: 'mat-goal', x: goalX, y: groundY - 48, w: 460, h: 48, isGoal: true },
  ];

  return {
    id: `level-bonus-${levelNumber}-${seed}`,
    mode: 'freestyle',
    name: `Level ${levelNumber} ★ Bonus`,
    subtitle: 'One Attempt Only! Collect 6 bonus stars and double-value gold coins—stick the finish.',
    difficulty: 'Medium',
    theme,
    spawn: { x: bars[0].x, y: bars[0].y },
    startOnBarId: bars[0].id,
    worldWidth: goalX + 640,
    groundY,
    bars,
    platforms: [],
    trampolines,
    mats,
    stars: stars.slice(0, 6),
    coins,
    rings,
    isBonusStage: true,
    stageNumber: levelNumber,
  };
}

function generateProceduralModeStage(
  levelNumber: number,
  seed: number,
  mode: GameMode
): GameMap {
  const rng = createRng(seed);
  const hazardRoll = levelNumber >= 3 ? rng() : 1;
  const theme: MapTheme =
    hazardRoll < 0.05
      ? 'lava'
      : hazardRoll < 0.12
      ? 'void'
      : pick(STANDARD_THEMES, rng);
  const difficulty: GameMap['difficulty'] =
    levelNumber <= 4 ? 'Easy' : levelNumber <= 12 ? 'Medium' : pick(['Medium', 'Hard'], rng);
  const groundY = theme === 'city' ? 660 : 625;
  const isAbyssTheme = theme === 'lava' || theme === 'void';
  const themeTag =
    theme === 'lava'
      ? 'Lava'
      : theme === 'void'
      ? 'Void'
      : theme === 'bunker'
      ? 'Bunker'
      : theme === 'mall'
      ? 'Mall'
      : theme === 'atmospheric'
      ? 'Aurora'
      : '';

  if (mode === 'bars') {
    const count = difficulty === 'Easy' ? 3 : difficulty === 'Medium' ? 4 : randRange(4, 6, rng);
    const bars: BarObj[] = [];
    const trampolines: TrampolineObj[] = [];
    const rings: BoostRingObj[] = [];
    const stars: StarObj[] = [];

    let x = 310;
    let y = randRange(235, 275, rng);
    for (let i = 0; i < count; i++) {
      const motion = i === 0 && levelNumber < 3 ? undefined : maybeMotion(levelNumber, rng, 'bar', i);
      bars.push({
        id: `bar-${i + 1}`,
        x,
        y,
        label: i === 0 ? 'Start' : undefined,
        motion,
      });

      if (i > 0) {
        const prev = bars[i - 1];
        const midX = Math.round((prev.x + x) * 0.5);
        const starY = Math.min(prev.y, y) - randRange(50, 75, rng);
        if (stars.length < 2) {
          stars.push({ id: `s-${stars.length + 1}`, x: midX, y: starY });
        }
        if (x - prev.x >= 340 || (levelNumber >= 5 && i === 2)) {
          rings.push({
            id: `ring-${i}`,
            x: midX,
            y: starY + 40,
            vxBoost: 165,
            vyBoost: -165,
            motion: maybeMotion(levelNumber, rng, 'ring', i),
          });
        }
      }

      const gap = difficulty === 'Easy' ? randRange(275, 315, rng) : randRange(310, 375, rng);
      if (i === 1 && count >= 4) {
        trampolines.push({
          id: 'tramp-mid',
          x: x + Math.round(gap * 0.35),
          y: groundY - 38,
          w: 205,
          power: 1080,
          motion: maybeMotion(levelNumber, rng, 'tramp', i),
        });
      }
      x += gap;
      y = randRange(195, 270, rng);
    }

    const goalX = x + 60;
    stars.push({ id: `s-${stars.length + 1}`, x: goalX + 190, y: groundY - 190 });
    const platforms: PlatformObj[] = isAbyssTheme
      ? [
          { id: 'pier-start', x: 140, y: groundY - 65, w: 380, h: 65, type: 'box' },
          { id: 'pier-goal', x: goalX - 30, y: groundY - 75, w: 500, h: 75, type: 'box' },
        ]
      : [];

    const map: GameMap = {
      id: `level-${levelNumber}-bars-${seed}`,
      mode: 'bars',
      name: themeTag
        ? `Level ${levelNumber} · ${themeTag} Bars`
        : `Level ${levelNumber} · High Bars`,
      subtitle:
        theme === 'lava'
          ? 'Rare Lava Arena! Time every release—open magma ends the run.'
          : theme === 'void'
          ? 'Rare Void Rift! Suspended bars over the bottomless cosmic abyss.'
          : 'High-bar relay with moving rigs—time your release momentum cleanly.',
      difficulty,
      theme,
      spawn: { x: bars[0].x, y: bars[0].y },
      startOnBarId: bars[0].id,
      worldWidth: goalX + 620,
      groundY,
      bars,
      platforms,
      trampolines,
      mats: [
        {
          id: 'mat-start',
          x: 160,
          y: isAbyssTheme ? groundY - 99 : groundY - 34,
          w: 340,
          h: 34,
        },
        {
          id: 'mat-goal',
          x: goalX,
          y: isAbyssTheme ? groundY - 121 : groundY - 48,
          w: 430,
          h: 46,
          isGoal: true,
        },
      ],
      stars,
      rings,
      stageNumber: levelNumber,
    };
    map.coins = generateMapCoins(map, true);
    return map;
  }

  if (mode === 'tumbling') {
    const platforms: PlatformObj[] = [];
    const trampolines: TrampolineObj[] = [];
    const bars: BarObj[] = [];
    const stars: StarObj[] = [];
    const rings: BoostRingObj[] = [];

    const box1X = randRange(370, 440, rng);
    const box1H = randRange(65, 88, rng);
    platforms.push({
      id: 'box-1',
      x: box1X,
      y: groundY - box1H,
      w: 155,
      h: box1H,
      type: 'box',
      motion: maybeMotion(levelNumber, rng, 'box', 1),
    });
    stars.push({ id: 's-1', x: box1X + 75, y: groundY - box1H - 115 });

    const rampX = box1X + randRange(245, 295, rng);
    const rampH = randRange(95, 130, rng);
    platforms.push({
      id: 'ramp-1',
      x: rampX,
      y: groundY - rampH,
      w: 205,
      h: rampH,
      type: 'ramp-up',
      motion: levelNumber >= 6 ? maybeMotion(levelNumber, rng, 'box', 2) : undefined,
    });

    const trampX = rampX + randRange(265, 320, rng);
    trampolines.push({
      id: 'tramp-1',
      x: trampX,
      y: groundY - 38,
      w: 205,
      power: 1030,
      motion: maybeMotion(levelNumber, rng, 'tramp', 1),
    });
    stars.push({ id: 's-2', x: trampX + 100, y: groundY - 290 });

    const goalStartPlat: PlatformObj[] = isAbyssTheme
      ? [{ id: 'pier-start', x: 55, y: groundY - 68, w: 295, h: 68, type: 'box' }]
      : [];

    if (rng() > 0.35) {
      const barX = trampX + randRange(265, 310, rng);
      bars.push({
        id: 'bar-parkour',
        x: barX,
        y: randRange(225, 265, rng),
        motion: maybeMotion(levelNumber, rng, 'bar', 2),
      });
      stars.push({ id: 's-3', x: barX + 190, y: 200 });
      const goalX = barX + 340;
      const goalPlat: PlatformObj[] = isAbyssTheme
        ? [{ id: 'pier-goal', x: goalX - 30, y: groundY - 75, w: 500, h: 75, type: 'box' }]
        : [];
      const map: GameMap = {
        id: `level-${levelNumber}-parkour-${seed}`,
        mode: 'tumbling',
        name: themeTag
          ? `Level ${levelNumber} · ${themeTag} Parkour`
          : `Level ${levelNumber} · Parkour`,
        subtitle:
          theme === 'lava'
            ? 'Rare Lava Parkour! Vault obsidian blocks and bars above molten magma.'
            : theme === 'void'
            ? 'Rare Void Parkour! Leap across floating monoliths above the cosmic abyss.'
            : 'Vault across moving blocks, launch off the kicker ramp, and swing to finish.',
        difficulty,
        theme,
        spawn: { x: 180, y: isAbyssTheme ? groundY - 145 : groundY - 105 },
        worldWidth: goalX + 600,
        groundY,
        bars,
        platforms: [...goalStartPlat, ...platforms, ...goalPlat],
        trampolines,
        mats: [
          {
            id: 'mat-start',
            x: 70,
            y: isAbyssTheme ? groundY - 104 : groundY - 36,
            w: 260,
            h: 36,
          },
          {
            id: 'mat-goal',
            x: goalX,
            y: isAbyssTheme ? groundY - 121 : groundY - 48,
            w: 430,
            h: 46,
            isGoal: true,
          },
        ],
        stars,
        rings,
        stageNumber: levelNumber,
      };
      map.coins = generateMapCoins(map, true);
      return map;
    }

    rings.push({
      id: 'ring-1',
      x: trampX + 185,
      y: groundY - 280,
      vxBoost: 185,
      vyBoost: -155,
      motion: maybeMotion(levelNumber, rng, 'ring', 1),
    });
    const goalX = trampX + 430;
    const goalPlat: PlatformObj[] = isAbyssTheme
      ? [{ id: 'pier-goal', x: goalX - 30, y: groundY - 75, w: 500, h: 75, type: 'box' }]
      : [];
    stars.push({ id: 's-3', x: goalX + 180, y: groundY - 205 });
    const map: GameMap = {
      id: `level-${levelNumber}-parkour-${seed}`,
      mode: 'tumbling',
      name: themeTag
        ? `Level ${levelNumber} · ${themeTag} Parkour`
        : `Level ${levelNumber} · Parkour`,
      subtitle:
        theme === 'lava'
          ? 'Rare Lava Parkour! Moving hurdles above molten magma into finish landing.'
          : theme === 'void'
          ? 'Rare Void Parkour! Moving monoliths and ring boost above the cosmic abyss.'
          : 'Moving hurdles into a springboard boost ring and clean finish landing.',
      difficulty,
      theme,
      spawn: { x: 180, y: isAbyssTheme ? groundY - 145 : groundY - 105 },
      worldWidth: goalX + 600,
      groundY,
      bars,
      platforms: [...goalStartPlat, ...platforms, ...goalPlat],
      trampolines,
      mats: [
        {
          id: 'mat-goal',
          x: goalX,
          y: isAbyssTheme ? groundY - 121 : groundY - 48,
          w: 430,
          h: 46,
          isGoal: true,
        },
      ],
      stars,
      rings,
      stageNumber: levelNumber,
    };
    map.coins = generateMapCoins(map, true);
    return map;
  }

  // Freestyle (10% spin)
  const tramp1X = randRange(360, 420, rng);
  const ring1X = tramp1X + randRange(210, 260, rng);
  const bar1X = ring1X + randRange(230, 275, rng);
  const tramp2X = bar1X + randRange(215, 265, rng);
  const goalX = tramp2X + 430;

  const freestylePlatforms: PlatformObj[] = isAbyssTheme
    ? [
        { id: 'pier-start', x: 55, y: groundY - 68, w: 295, h: 68, type: 'box' },
        { id: 'pier-goal', x: goalX - 30, y: groundY - 75, w: 500, h: 75, type: 'box' },
      ]
    : [];

  const map: GameMap = {
    id: `level-${levelNumber}-freestyle-${seed}`,
    mode: 'freestyle',
    name: themeTag
      ? `Level ${levelNumber} · ${themeTag} Freestyle`
      : `Level ${levelNumber} · Freestyle`,
    subtitle:
      theme === 'lava'
        ? 'Rare Lava Freestyle! Bounce and ring-boost high above glowing magma.'
        : theme === 'void'
        ? 'Rare Void Freestyle! Chain rings and trampolines over the cosmic abyss.'
        : 'Trampoline launches through orbiting boost rings and gliding high bars.',
    difficulty,
    theme,
    spawn: { x: 180, y: isAbyssTheme ? groundY - 145 : groundY - 105 },
    worldWidth: goalX + 620,
    groundY,
    bars: [
      {
        id: 'bar-1',
        x: bar1X,
        y: randRange(215, 255, rng),
        motion: maybeMotion(levelNumber, rng, 'bar', 1),
      },
    ],
    platforms: freestylePlatforms,
    trampolines: [
      {
        id: 'tramp-1',
        x: tramp1X,
        y: groundY - 38,
        w: 220,
        power: 1020,
        motion: maybeMotion(levelNumber, rng, 'tramp', 1),
      },
      {
        id: 'tramp-2',
        x: tramp2X,
        y: groundY - 38,
        w: 220,
        power: 1060,
        motion: maybeMotion(levelNumber, rng, 'tramp', 2),
      },
    ],
    mats: [
      {
        id: 'mat-start',
        x: 70,
        y: isAbyssTheme ? groundY - 104 : groundY - 36,
        w: 260,
        h: 36,
      },
      {
        id: 'mat-goal',
        x: goalX,
        y: isAbyssTheme ? groundY - 121 : groundY - 48,
        w: 430,
        h: 46,
        isGoal: true,
      },
    ],
    stars: [
      { id: 's-1', x: ring1X, y: 220 },
      { id: 's-2', x: bar1X, y: 140 },
      { id: 's-3', x: tramp2X + 190, y: 245 },
    ],
    rings: [
      {
        id: 'ring-1',
        x: ring1X,
        y: 265,
        vxBoost: 195,
        vyBoost: -175,
        motion: maybeMotion(levelNumber, rng, 'ring', 1),
      },
      {
        id: 'ring-2',
        x: tramp2X + 185,
        y: 270,
        vxBoost: 180,
        vyBoost: -155,
        motion: maybeMotion(levelNumber, rng, 'ring', 2),
      },
    ],
    stageNumber: levelNumber,
  };
  map.coins = generateMapCoins(map, true);
  return map;
}

/**
 * Generates a level in the single endless Level Line.
 * - Every 10th level is a 1-attempt Bonus Stage ★.
 * - All other levels spin randomly: 60% Bars, 30% Parkour, 10% Freestyle.
 */
export function generateCampaignLevel(
  levelNumber: number,
  preRolledMode?: GameMode
): GameMap {
  const safeLevel = Math.max(1, Math.floor(levelNumber));
  const seed = (Date.now() ^ (safeLevel * 2654435761)) >>> 0;

  if (safeLevel % 10 === 0) {
    return generateProceduralBonusStage(safeLevel, seed);
  }

  const mode = preRolledMode ?? rollLevelMode();
  const rng = createRng(seed);
  const modeLabel = mode === 'bars' ? 'Bars' : mode === 'tumbling' ? 'Parkour' : 'Freestyle';

  // Rare Void or Lava Floor encounters from Level 3 onward
  const hazardRoll = safeLevel >= 3 ? rng() : 1;
  const lavaPool = GAME_MAPS.filter((m) => m.mode === mode && m.theme === 'lava');
  if (lavaPool.length > 0 && hazardRoll < 0.05) {
    const pickedLava = pick(lavaPool, rng);
    const clonedLava: GameMap = {
      ...pickedLava,
      id: `level-${safeLevel}-${pickedLava.id}-${seed}`,
      name: `Level ${safeLevel} · ${pickedLava.name}`,
      subtitle: `Rare Floor is Lava · ${pickedLava.subtitle}`,
      stageNumber: safeLevel,
    };
    clonedLava.coins = generateMapCoins(clonedLava, true);
    return clonedLava;
  }

  const voidPool = GAME_MAPS.filter((m) => m.mode === mode && m.theme === 'void');
  if (voidPool.length > 0 && hazardRoll >= 0.05 && hazardRoll < 0.13) {
    const pickedVoid = pick(voidPool, rng);
    const clonedVoid: GameMap = {
      ...pickedVoid,
      id: `level-${safeLevel}-${pickedVoid.id}-${seed}`,
      name: `Level ${safeLevel} · ${pickedVoid.name}`,
      subtitle: `Rare Void Abyss · ${pickedVoid.subtitle}`,
      stageNumber: safeLevel,
    };
    clonedVoid.coins = generateMapCoins(clonedVoid, true);
    return clonedVoid;
  }

  // Mix 45% curated standard courses of the rolled mode + 55% fresh procedural kinetic courses
  const standardPool = GAME_MAPS.filter(
    (m) => m.mode === mode && m.theme !== 'lava' && m.theme !== 'void'
  );
  if (standardPool.length > 0 && rng() < 0.45) {
    const picked = pick(standardPool, rng);
    const cloned: GameMap = {
      ...picked,
      id: `level-${safeLevel}-${picked.id}-${seed}`,
      name: `Level ${safeLevel} · ${picked.name}`,
      subtitle: `${modeLabel} · ${picked.subtitle}`,
      stageNumber: safeLevel,
    };
    cloned.coins = generateMapCoins(cloned, true);
    return cloned;
  }

  return generateProceduralModeStage(safeLevel, seed, mode);
}

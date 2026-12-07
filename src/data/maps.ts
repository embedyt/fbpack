import {
  AccessoryId,
  BodyScaleId,
  CharacterStyle,
  CoinObj,
  EyeStyleId,
  GameMap,
  OutfitId,
  ShoeStyleId,
} from '../types/game';

const RAW_GAME_MAPS: GameMap[] = [
  // =========================================================
  // BARS MODE
  // =========================================================
  {
    id: 'first-steps-bar',
    mode: 'bars',
    name: 'First Swing',
    subtitle: 'Easy warm-up: one high bar and a wide cushioned landing mat right ahead.',
    difficulty: 'Easy',
    theme: 'gym',
    spawn: { x: 360, y: 270 },
    startOnBarId: 'bar-1',
    worldWidth: 1400,
    groundY: 600,
    bars: [
      { id: 'bar-1', x: 360, y: 270, label: 'Start' },
    ],
    platforms: [],
    trampolines: [],
    mats: [
      { id: 'mat-safe', x: 180, y: 566, w: 360, h: 34 },
      { id: 'mat-goal', x: 580, y: 556, w: 460, h: 44, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 510, y: 215 },
      { id: 's2', x: 690, y: 290 },
      { id: 's3', x: 820, y: 420 },
    ],
  },
  {
    id: 'simple-transfer',
    mode: 'bars',
    name: 'Double Bar Flow',
    subtitle: 'Two close bars and a generous finish mat for smooth mid-air transfers.',
    difficulty: 'Easy',
    theme: 'park',
    spawn: { x: 340, y: 275 },
    startOnBarId: 'bar-1',
    worldWidth: 1650,
    groundY: 600,
    bars: [
      { id: 'bar-1', x: 340, y: 275, label: 'Start' },
      { id: 'bar-2', x: 620, y: 270, label: 'Finish' },
    ],
    platforms: [],
    trampolines: [],
    mats: [
      { id: 'mat-1', x: 180, y: 566, w: 620, h: 34 },
      { id: 'mat-goal', x: 850, y: 556, w: 460, h: 44, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 480, y: 195 },
      { id: 's2', x: 770, y: 210 },
      { id: 's3', x: 1050, y: 410 },
    ],
  },
  {
    id: 'classic-gym',
    mode: 'bars',
    name: 'Classic Gym',
    subtitle: 'High bars, spring trampoline launch, and soft mats across the hall.',
    difficulty: 'Easy',
    theme: 'gym',
    spawn: { x: 420, y: 260 },
    startOnBarId: 'bar-1',
    worldWidth: 1800,
    groundY: 620,
    bars: [
      { id: 'bar-1', x: 420, y: 260, label: 'Start' },
      { id: 'bar-2', x: 740, y: 255, label: 'Transfer' },
    ],
    platforms: [],
    trampolines: [
      { id: 'tramp-1', x: 930, y: 584, w: 220, power: 950 },
    ],
    mats: [
      { id: 'mat-1', x: 240, y: 586, w: 340, h: 34 },
      { id: 'mat-2', x: 610, y: 586, w: 290, h: 34 },
      { id: 'mat-goal', x: 1200, y: 574, w: 360, h: 46, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 580, y: 180 },
      { id: 's2', x: 1040, y: 315 },
      { id: 's3', x: 1360, y: 410 },
    ],
  },
  {
    id: 'workout-park',
    mode: 'bars',
    name: 'Calisthenics Park',
    subtitle: 'Four outdoor bars at staggered heights with a vault hurdle before the finish.',
    difficulty: 'Medium',
    theme: 'park',
    spawn: { x: 320, y: 280 },
    startOnBarId: 'bar-1',
    worldWidth: 2300,
    groundY: 620,
    bars: [
      { id: 'bar-1', x: 320, y: 280 },
      { id: 'bar-2', x: 660, y: 245 },
      { id: 'bar-3', x: 1030, y: 270 },
      { id: 'bar-4', x: 1410, y: 215 },
    ],
    platforms: [
      { id: 'box-1', x: 1620, y: 510, w: 130, h: 110, type: 'box' },
    ],
    trampolines: [
      { id: 'tramp-1', x: 820, y: 584, w: 160, power: 940 },
    ],
    mats: [
      { id: 'mat-start', x: 180, y: 588, w: 280, h: 32 },
      { id: 'mat-goal', x: 1790, y: 576, w: 340, h: 44, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 490, y: 175 },
      { id: 's2', x: 1220, y: 155 },
      { id: 's3', x: 1685, y: 275 },
    ],
    rings: [
      { id: 'ring-1', x: 1220, y: 200, vxBoost: 150, vyBoost: -200 },
    ],
  },
  {
    id: 'trampoline-arena',
    mode: 'bars',
    name: 'Trampoline Arena',
    subtitle: 'Elevated bars above spring trampolines built for big double flips.',
    difficulty: 'Medium',
    theme: 'arena',
    spawn: { x: 360, y: 235 },
    startOnBarId: 'bar-1',
    worldWidth: 2200,
    groundY: 620,
    bars: [
      { id: 'bar-1', x: 360, y: 235 },
      { id: 'bar-2', x: 900, y: 215 },
      { id: 'bar-3', x: 1420, y: 240 },
    ],
    platforms: [],
    trampolines: [
      { id: 'tramp-1', x: 520, y: 582, w: 250, power: 1080 },
      { id: 'tramp-2', x: 1040, y: 582, w: 250, power: 1080 },
    ],
    mats: [
      { id: 'mat-1', x: 220, y: 588, w: 240, h: 32 },
      { id: 'mat-goal', x: 1620, y: 572, w: 360, h: 48, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 645, y: 240 },
      { id: 's2', x: 1165, y: 210 },
      { id: 's3', x: 1770, y: 360 },
    ],
    rings: [
      { id: 'ring-1', x: 645, y: 175, vxBoost: 180, vyBoost: -180 },
      { id: 'ring-2', x: 1165, y: 155, vxBoost: 180, vyBoost: -180 },
    ],
  },
  {
    id: 'city-scaffold',
    mode: 'bars',
    name: 'Skyline Rig',
    subtitle: 'High-altitude bars strung above city rooftops with a deep drop to the finish mat.',
    difficulty: 'Hard',
    theme: 'city',
    spawn: { x: 320, y: 210 },
    startOnBarId: 'bar-1',
    worldWidth: 2400,
    groundY: 660,
    bars: [
      { id: 'bar-1', x: 320, y: 210 },
      { id: 'bar-2', x: 710, y: 185 },
      { id: 'bar-3', x: 1120, y: 230 },
      { id: 'bar-4', x: 1520, y: 170 },
    ],
    platforms: [
      { id: 'roof-1', x: 140, y: 450, w: 320, h: 210, type: 'rooftop' },
      { id: 'roof-2', x: 600, y: 490, w: 260, h: 170, type: 'rooftop' },
      { id: 'roof-3', x: 1010, y: 510, w: 250, h: 150, type: 'rooftop' },
    ],
    trampolines: [
      { id: 'tramp-1', x: 1320, y: 622, w: 170, power: 1150 },
    ],
    mats: [
      { id: 'mat-goal', x: 1780, y: 612, w: 380, h: 48, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 515, y: 120 },
      { id: 's2', x: 915, y: 140 },
      { id: 's3', x: 1405, y: 280 },
    ],
    rings: [
      { id: 'ring-1', x: 915, y: 190, vxBoost: 170, vyBoost: -190 },
    ],
  },
  {
    id: 'triple-hop-bars',
    mode: 'bars',
    name: 'Triple Hop',
    subtitle: 'Three steady outdoor bars over soft safety mats—perfect for practicing clean hand catches.',
    difficulty: 'Easy',
    theme: 'park',
    spawn: { x: 300, y: 275 },
    startOnBarId: 'bar-1',
    worldWidth: 1850,
    groundY: 600,
    bars: [
      { id: 'bar-1', x: 300, y: 275, label: 'Start' },
      { id: 'bar-2', x: 580, y: 275 },
      { id: 'bar-3', x: 860, y: 275, label: 'Finish' },
    ],
    platforms: [],
    trampolines: [],
    mats: [
      { id: 'mat-1', x: 160, y: 566, w: 420, h: 34 },
      { id: 'mat-2', x: 610, y: 566, w: 410, h: 34 },
      { id: 'mat-goal', x: 1080, y: 556, w: 440, h: 44, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 440, y: 205 },
      { id: 's2', x: 720, y: 205 },
      { id: 's3', x: 1280, y: 395 },
    ],
  },
  {
    id: 'spring-to-bar',
    mode: 'bars',
    name: 'Springboard Catch',
    subtitle: 'Sprint the gym floor, vault the low block, and spring off the trampoline up to the high bars.',
    difficulty: 'Easy',
    theme: 'gym',
    spawn: { x: 180, y: 510 },
    worldWidth: 1950,
    groundY: 610,
    bars: [
      { id: 'bar-1', x: 820, y: 265, label: 'Catch' },
      { id: 'bar-2', x: 1130, y: 260, label: 'Dismount' },
    ],
    platforms: [
      { id: 'box-1', x: 340, y: 550, w: 130, h: 60, type: 'box' },
    ],
    trampolines: [
      { id: 'tramp-1', x: 540, y: 574, w: 200, power: 940 },
    ],
    mats: [
      { id: 'mat-mid', x: 860, y: 576, w: 420, h: 34 },
      { id: 'mat-goal', x: 1360, y: 564, w: 420, h: 46, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 650, y: 335 },
      { id: 's2', x: 975, y: 185 },
      { id: 's3', x: 1560, y: 390 },
    ],
  },
  {
    id: 'staircase-bars',
    mode: 'bars',
    name: 'Sky Ladder',
    subtitle: 'Climb four ascending arena bars higher and higher before a towering dismount.',
    difficulty: 'Medium',
    theme: 'arena',
    spawn: { x: 320, y: 330 },
    startOnBarId: 'bar-1',
    worldWidth: 2350,
    groundY: 640,
    bars: [
      { id: 'bar-1', x: 320, y: 330, label: 'Step 1' },
      { id: 'bar-2', x: 630, y: 285 },
      { id: 'bar-3', x: 940, y: 240 },
      { id: 'bar-4', x: 1260, y: 195 },
      { id: 'bar-5', x: 1590, y: 235, label: 'Top' },
    ],
    platforms: [],
    trampolines: [
      { id: 'tramp-1', x: 1020, y: 602, w: 210, power: 1090 },
    ],
    mats: [
      { id: 'mat-1', x: 180, y: 606, w: 500, h: 34 },
      { id: 'mat-goal', x: 1810, y: 592, w: 400, h: 48, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 475, y: 225 },
      { id: 's2', x: 1100, y: 145 },
      { id: 's3', x: 1980, y: 375 },
    ],
    rings: [
      { id: 'ring-1', x: 1425, y: 165, vxBoost: 150, vyBoost: -155 },
    ],
  },
  {
    id: 'cascade-drop',
    mode: 'bars',
    name: 'Cascade Drop',
    subtitle: 'Dive through descending park bars into a spring trampoline launch up to the finale bar.',
    difficulty: 'Medium',
    theme: 'park',
    spawn: { x: 320, y: 175 },
    startOnBarId: 'bar-1',
    worldWidth: 2400,
    groundY: 640,
    bars: [
      { id: 'bar-1', x: 320, y: 175, label: 'Drop In' },
      { id: 'bar-2', x: 650, y: 225 },
      { id: 'bar-3', x: 980, y: 275 },
      { id: 'bar-4', x: 1540, y: 210, label: 'Finale' },
    ],
    platforms: [],
    trampolines: [
      { id: 'tramp-1', x: 1160, y: 602, w: 210, power: 1090 },
    ],
    mats: [
      { id: 'mat-1', x: 180, y: 606, w: 680, h: 34 },
      { id: 'mat-goal', x: 1790, y: 592, w: 410, h: 48, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 485, y: 130 },
      { id: 's2', x: 815, y: 180 },
      { id: 's3', x: 1365, y: 205 },
    ],
    rings: [
      { id: 'ring-1', x: 1365, y: 245, vxBoost: 175, vyBoost: -175 },
    ],
  },
  {
    id: 'ring-chain-rig',
    mode: 'bars',
    name: 'Ring Chain Rig',
    subtitle: 'Long-distance arena transfers where mid-air boost rings rocket you straight to the next bar.',
    difficulty: 'Hard',
    theme: 'arena',
    spawn: { x: 320, y: 230 },
    startOnBarId: 'bar-1',
    worldWidth: 2600,
    groundY: 650,
    bars: [
      { id: 'bar-1', x: 320, y: 230, label: 'Launch' },
      { id: 'bar-2', x: 800, y: 220 },
      { id: 'bar-3', x: 1280, y: 210 },
      { id: 'bar-4', x: 1780, y: 205, label: 'Exit' },
    ],
    platforms: [],
    trampolines: [
      { id: 'tramp-1', x: 960, y: 612, w: 200, power: 1110 },
    ],
    mats: [
      { id: 'mat-1', x: 180, y: 616, w: 300, h: 34 },
      { id: 'mat-goal', x: 2040, y: 602, w: 390, h: 48, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 555, y: 150 },
      { id: 's2', x: 1525, y: 135 },
      { id: 's3', x: 2210, y: 370 },
    ],
    rings: [
      { id: 'ring-1', x: 555, y: 190, vxBoost: 190, vyBoost: -185 },
      { id: 'ring-2', x: 1525, y: 175, vxBoost: 200, vyBoost: -185 },
    ],
  },
  {
    id: 'midnight-cranes',
    mode: 'bars',
    name: 'Midnight Cranes',
    subtitle: 'Charge off the rooftop kicker into four high-altitude crane bars above the night skyline.',
    difficulty: 'Hard',
    theme: 'city',
    spawn: { x: 180, y: 360 },
    worldWidth: 2650,
    groundY: 680,
    bars: [
      { id: 'bar-1', x: 720, y: 210 },
      { id: 'bar-2', x: 1070, y: 190 },
      { id: 'bar-3', x: 1520, y: 215 },
      { id: 'bar-4', x: 1870, y: 195 },
    ],
    platforms: [
      { id: 'roof-1', x: 90, y: 450, w: 340, h: 230, type: 'rooftop' },
      { id: 'ramp-1', x: 270, y: 375, w: 160, h: 75, type: 'ramp-up' },
      { id: 'roof-2', x: 880, y: 500, w: 260, h: 180, type: 'rooftop' },
      { id: 'roof-3', x: 2080, y: 490, w: 460, h: 190, type: 'rooftop' },
    ],
    trampolines: [
      { id: 'tramp-launch', x: 470, y: 642, w: 180, power: 1150 },
      { id: 'tramp-mid', x: 1230, y: 642, w: 190, power: 1160 },
    ],
    mats: [
      { id: 'mat-goal', x: 2150, y: 446, w: 330, h: 44, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 575, y: 205 },
      { id: 's2', x: 1285, y: 140 },
      { id: 's3', x: 2020, y: 210 },
    ],
    rings: [
      { id: 'ring-1', x: 1285, y: 175, vxBoost: 185, vyBoost: -180 },
    ],
  },
  {
    id: 'twin-canyon',
    mode: 'bars',
    name: 'Twin Canyon',
    subtitle: 'Two breezy rooftop bars bridging twin city blocks with a cushioned safety deck below.',
    difficulty: 'Easy',
    theme: 'city',
    spawn: { x: 320, y: 245 },
    startOnBarId: 'bar-1',
    worldWidth: 1850,
    groundY: 640,
    bars: [
      { id: 'bar-1', x: 320, y: 245, label: 'West' },
      { id: 'bar-2', x: 640, y: 240, label: 'East' },
    ],
    platforms: [
      { id: 'roof-1', x: 120, y: 490, w: 380, h: 150, type: 'rooftop' },
      { id: 'roof-2', x: 900, y: 490, w: 620, h: 150, type: 'rooftop' },
    ],
    trampolines: [],
    mats: [
      { id: 'mat-goal', x: 980, y: 446, w: 410, h: 44, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 480, y: 165 },
      { id: 's2', x: 800, y: 190 },
      { id: 's3', x: 1180, y: 315 },
    ],
  },
  {
    id: 'arena-swingline',
    mode: 'bars',
    name: 'Arena Swingline',
    subtitle: 'Four rhythmic arena bars split by a spring trampoline and high-speed boost ring.',
    difficulty: 'Medium',
    theme: 'arena',
    spawn: { x: 320, y: 250 },
    startOnBarId: 'bar-1',
    worldWidth: 2450,
    groundY: 640,
    bars: [
      { id: 'bar-1', x: 320, y: 250, label: 'Start' },
      { id: 'bar-2', x: 650, y: 245 },
      { id: 'bar-3', x: 1180, y: 220 },
      { id: 'bar-4', x: 1540, y: 235, label: 'Exit' },
    ],
    platforms: [],
    trampolines: [
      { id: 'tramp-1', x: 800, y: 602, w: 230, power: 1080 },
    ],
    mats: [
      { id: 'mat-1', x: 180, y: 606, w: 340, h: 34 },
      { id: 'mat-goal', x: 1820, y: 592, w: 420, h: 48, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 485, y: 170 },
      { id: 's2', x: 915, y: 205 },
      { id: 's3', x: 1360, y: 155 },
    ],
    rings: [
      { id: 'ring-1', x: 1360, y: 195, vxBoost: 160, vyBoost: -155 },
    ],
  },
  {
    id: 'park-canopy',
    mode: 'bars',
    name: 'Park Canopy',
    subtitle: 'Thread high timber bars above park vault hurdles before soaring to the finish mat.',
    difficulty: 'Medium',
    theme: 'park',
    spawn: { x: 200, y: 510 },
    worldWidth: 2450,
    groundY: 620,
    bars: [
      { id: 'bar-1', x: 760, y: 245 },
      { id: 'bar-2', x: 1110, y: 235 },
      { id: 'bar-3', x: 1470, y: 225 },
    ],
    platforms: [
      { id: 'box-1', x: 360, y: 550, w: 120, h: 70, type: 'box' },
      { id: 'box-2', x: 960, y: 530, w: 130, h: 90, type: 'box' },
    ],
    trampolines: [
      { id: 'tramp-1', x: 520, y: 582, w: 180, power: 980 },
    ],
    mats: [
      { id: 'mat-goal', x: 1760, y: 574, w: 440, h: 46, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 630, y: 265 },
      { id: 's2', x: 935, y: 165 },
      { id: 's3', x: 1290, y: 155 },
    ],
  },
  {
    id: 'apex-gauntlet',
    mode: 'bars',
    name: 'Apex Gauntlet',
    subtitle: 'Five pro-level bars strung high across the arena with dual boost rings and a podium finish.',
    difficulty: 'Hard',
    theme: 'arena',
    spawn: { x: 300, y: 220 },
    startOnBarId: 'bar-1',
    worldWidth: 2800,
    groundY: 660,
    bars: [
      { id: 'bar-1', x: 300, y: 220, label: '1' },
      { id: 'bar-2', x: 680, y: 205, label: '2' },
      { id: 'bar-3', x: 1160, y: 225, label: '3' },
      { id: 'bar-4', x: 1580, y: 190, label: '4' },
      { id: 'bar-5', x: 2020, y: 210, label: '5' },
    ],
    platforms: [
      { id: 'podium', x: 2240, y: 540, w: 380, h: 120, type: 'box' },
    ],
    trampolines: [
      { id: 'tramp-1', x: 1260, y: 622, w: 200, power: 1140 },
    ],
    mats: [
      { id: 'mat-goal', x: 2270, y: 496, w: 320, h: 44, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 920, y: 145 },
      { id: 's2', x: 1370, y: 165 },
      { id: 's3', x: 1800, y: 130 },
    ],
    rings: [
      { id: 'ring-1', x: 920, y: 185, vxBoost: 185, vyBoost: -175 },
      { id: 'ring-2', x: 1800, y: 170, vxBoost: 190, vyBoost: -170 },
    ],
  },
  {
    id: 'sliding-pendulum',
    mode: 'bars',
    name: 'Sliding Gliders',
    subtitle: 'Two horizontal gliding high bars that carry extra release momentum toward the finish mat.',
    difficulty: 'Easy',
    theme: 'gym',
    spawn: { x: 320, y: 265 },
    startOnBarId: 'bar-1',
    worldWidth: 1850,
    groundY: 610,
    bars: [
      {
        id: 'bar-1',
        x: 320,
        y: 265,
        label: 'Glide 1',
        motion: { ampX: 48, speed: 1.35, phase: 0 },
      },
      {
        id: 'bar-2',
        x: 680,
        y: 255,
        label: 'Glide 2',
        motion: { ampX: 52, speed: 1.35, phase: Math.PI },
      },
    ],
    platforms: [],
    trampolines: [],
    mats: [
      { id: 'mat-1', x: 160, y: 576, w: 620, h: 34 },
      { id: 'mat-goal', x: 940, y: 564, w: 460, h: 46, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 500, y: 175 },
      { id: 's2', x: 840, y: 205 },
      { id: 's3', x: 1150, y: 395 },
    ],
  },
  {
    id: 'elevator-bars',
    mode: 'bars',
    name: 'Vertical Cranes',
    subtitle: 'Rhythmically rising and falling outdoor bars—time your jump at the peak of the crane lift.',
    difficulty: 'Medium',
    theme: 'park',
    spawn: { x: 320, y: 265 },
    startOnBarId: 'bar-1',
    worldWidth: 2350,
    groundY: 630,
    bars: [
      {
        id: 'bar-1',
        x: 320,
        y: 265,
        motion: { ampY: 38, speed: 1.5, phase: 0 },
      },
      {
        id: 'bar-2',
        x: 670,
        y: 245,
        motion: { ampY: 44, speed: 1.5, phase: Math.PI * 0.7 },
      },
      {
        id: 'bar-3',
        x: 1160,
        y: 230,
        motion: { ampX: 46, ampY: 26, speed: 1.4, phase: Math.PI * 0.35 },
      },
      {
        id: 'bar-4',
        x: 1520,
        y: 225,
        motion: { ampY: 42, speed: 1.6, phase: Math.PI },
      },
    ],
    platforms: [],
    trampolines: [
      { id: 'tramp-1', x: 820, y: 592, w: 200, power: 1060 },
    ],
    mats: [
      { id: 'mat-1', x: 170, y: 596, w: 320, h: 34 },
      { id: 'mat-goal', x: 1780, y: 582, w: 410, h: 48, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 495, y: 170 },
      { id: 's2', x: 920, y: 215 },
      { id: 's3', x: 1340, y: 145 },
    ],
  },
  {
    id: 'kinetic-arena',
    mode: 'bars',
    name: 'Kinetic Arena',
    subtitle: 'Alternating sliding tracks and bobbing boost rings across the spotlight arena.',
    difficulty: 'Medium',
    theme: 'arena',
    spawn: { x: 310, y: 250 },
    startOnBarId: 'bar-1',
    worldWidth: 2500,
    groundY: 640,
    bars: [
      {
        id: 'bar-1',
        x: 310,
        y: 250,
        motion: { ampX: 45, speed: 1.45, phase: 0 },
      },
      {
        id: 'bar-2',
        x: 680,
        y: 235,
        motion: { ampY: 42, speed: 1.55, phase: 1.1 },
      },
      {
        id: 'bar-3',
        x: 1220,
        y: 215,
        motion: { ampX: 55, speed: 1.5, phase: 2.2 },
      },
      {
        id: 'bar-4',
        x: 1620,
        y: 220,
        motion: { ampX: 42, ampY: 28, speed: 1.55, phase: 0.4 },
      },
    ],
    platforms: [],
    trampolines: [
      {
        id: 'tramp-1',
        x: 840,
        y: 602,
        w: 200,
        power: 1080,
        motion: { ampX: 55, speed: 1.35, phase: 0.5 },
      },
    ],
    mats: [
      { id: 'mat-1', x: 170, y: 606, w: 320, h: 34 },
      { id: 'mat-goal', x: 1890, y: 592, w: 420, h: 48, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 495, y: 165 },
      { id: 's2', x: 1420, y: 140 },
      { id: 's3', x: 2080, y: 365 },
    ],
    rings: [
      {
        id: 'ring-1',
        x: 1420,
        y: 185,
        vxBoost: 175,
        vyBoost: -165,
        motion: { ampY: 36, speed: 1.7, phase: 0 },
      },
    ],
  },
  {
    id: 'skyline-shuttles',
    mode: 'bars',
    name: 'Skyline Shuttles',
    subtitle: 'Five synchronized moving crane bars strung high above city rooftops—chain them cleanly.',
    difficulty: 'Hard',
    theme: 'city',
    spawn: { x: 300, y: 215 },
    startOnBarId: 'bar-1',
    worldWidth: 2850,
    groundY: 680,
    bars: [
      { id: 'bar-1', x: 300, y: 215, motion: { ampX: 46, speed: 1.55, phase: 0 } },
      { id: 'bar-2', x: 700, y: 195, motion: { ampY: 42, speed: 1.65, phase: 1.2 } },
      { id: 'bar-3', x: 1180, y: 215, motion: { ampX: 56, speed: 1.6, phase: 2.5 } },
      { id: 'bar-4', x: 1640, y: 185, motion: { ampY: 44, speed: 1.75, phase: 0.6 } },
      { id: 'bar-5', x: 2050, y: 205, motion: { ampX: 48, speed: 1.65, phase: 1.8 } },
    ],
    platforms: [
      { id: 'roof-1', x: 120, y: 480, w: 320, h: 200, type: 'rooftop' },
      {
        id: 'roof-2',
        x: 840,
        y: 515,
        w: 240,
        h: 165,
        type: 'rooftop',
        motion: { ampX: 45, speed: 1.25, phase: 0.8 },
      },
      { id: 'roof-3', x: 2290, y: 500, w: 440, h: 180, type: 'rooftop' },
    ],
    trampolines: [
      { id: 'tramp-1', x: 1320, y: 642, w: 195, power: 1150 },
    ],
    mats: [
      { id: 'mat-goal', x: 2340, y: 456, w: 340, h: 44, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 940, y: 135 },
      { id: 's2', x: 1410, y: 155 },
      { id: 's3', x: 1845, y: 125 },
    ],
    rings: [
      {
        id: 'ring-1',
        x: 940,
        y: 175,
        vxBoost: 190,
        vyBoost: -175,
        motion: { ampY: 34, speed: 1.8, phase: 0.5 },
      },
      {
        id: 'ring-2',
        x: 1845,
        y: 165,
        vxBoost: 195,
        vyBoost: -170,
        motion: { ampX: 35, speed: 1.7, phase: 1.2 },
      },
    ],
  },

  // =========================================================
  // PARKOUR / TUMBLING MODE
  // =========================================================
  {
    id: 'easy-parkour',
    mode: 'tumbling',
    name: 'Parkour Basics',
    subtitle: 'Beginner sprint with a low vault box, springboard trampoline, and giant finish mat.',
    difficulty: 'Easy',
    theme: 'park',
    spawn: { x: 200, y: 495 },
    worldWidth: 1550,
    groundY: 600,
    bars: [],
    platforms: [
      { id: 'box-1', x: 420, y: 540, w: 140, h: 60, type: 'box' },
    ],
    trampolines: [
      { id: 'tramp-1', x: 660, y: 564, w: 210, power: 920 },
    ],
    mats: [
      { id: 'mat-goal', x: 960, y: 554, w: 420, h: 46, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 490, y: 430 },
      { id: 's2', x: 765, y: 315 },
      { id: 's3', x: 1140, y: 410 },
    ],
  },
  {
    id: 'obstacle-flow',
    mode: 'tumbling',
    name: 'Obstacle Flow',
    subtitle: 'Vault boxes, launch ramp, and bonus overhead bar for effortless flip chains.',
    difficulty: 'Easy',
    theme: 'gym',
    spawn: { x: 220, y: 515 },
    worldWidth: 2150,
    groundY: 620,
    bars: [
      { id: 'bar-bonus', x: 1320, y: 280, label: 'Bonus' },
    ],
    platforms: [
      { id: 'box-1', x: 420, y: 545, w: 150, h: 75, type: 'box' },
      { id: 'ramp-1', x: 640, y: 525, w: 190, h: 95, type: 'ramp-up' },
      { id: 'box-2', x: 950, y: 505, w: 170, h: 115, type: 'box' },
    ],
    trampolines: [
      { id: 'tramp-1', x: 1180, y: 582, w: 190, power: 960 },
    ],
    mats: [
      { id: 'mat-goal', x: 1560, y: 572, w: 400, h: 48, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 495, y: 420 },
      { id: 's2', x: 890, y: 375 },
      { id: 's3', x: 1320, y: 195 },
    ],
  },
  {
    id: 'mega-ramps',
    mode: 'tumbling',
    name: 'Mega Ramps',
    subtitle: 'High-speed downhill drop into a steep launch kicker and soaring aerial boost ring.',
    difficulty: 'Medium',
    theme: 'park',
    spawn: { x: 190, y: 310 },
    worldWidth: 2450,
    groundY: 640,
    bars: [],
    platforms: [
      { id: 'start-deck', x: 100, y: 410, w: 220, h: 230, type: 'box' },
      { id: 'down-ramp', x: 320, y: 410, w: 280, h: 150, type: 'ramp-down' },
      { id: 'runway', x: 600, y: 560, w: 220, h: 80, type: 'box' },
      { id: 'up-ramp', x: 820, y: 455, w: 230, h: 185, type: 'ramp-up' },
      { id: 'mid-deck', x: 1240, y: 500, w: 220, h: 140, type: 'box' },
    ],
    trampolines: [
      { id: 'tramp-1', x: 1530, y: 602, w: 200, power: 1120 },
    ],
    mats: [
      { id: 'mat-goal', x: 1820, y: 592, w: 400, h: 48, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 460, y: 360 },
      { id: 's2', x: 1135, y: 315 },
      { id: 's3', x: 1690, y: 270 },
    ],
    rings: [
      { id: 'ring-1', x: 1120, y: 330, vxBoost: 160, vyBoost: -180 },
      { id: 'ring-2', x: 1680, y: 295, vxBoost: 190, vyBoost: -150 },
    ],
  },
  {
    id: 'rooftop-parkour',
    mode: 'tumbling',
    name: 'Rooftop Run',
    subtitle: 'Leap between city rooftops, vault AC units, and hit the skyline bar to finish.',
    difficulty: 'Hard',
    theme: 'city',
    spawn: { x: 200, y: 350 },
    worldWidth: 2500,
    groundY: 680,
    bars: [
      { id: 'bar-city', x: 1460, y: 240 },
    ],
    platforms: [
      { id: 'roof-1', x: 100, y: 450, w: 360, h: 230, type: 'rooftop' },
      { id: 'ac-1', x: 340, y: 390, w: 90, h: 60, type: 'box' },
      { id: 'roof-2', x: 600, y: 420, w: 380, h: 260, type: 'rooftop' },
      { id: 'ramp-city', x: 810, y: 335, w: 170, h: 85, type: 'ramp-up' },
      { id: 'roof-3', x: 1140, y: 470, w: 290, h: 210, type: 'rooftop' },
      { id: 'roof-4', x: 1620, y: 500, w: 560, h: 180, type: 'rooftop' },
    ],
    trampolines: [
      { id: 'tramp-roof', x: 1220, y: 434, w: 150, power: 980 },
    ],
    mats: [
      { id: 'mat-goal', x: 1760, y: 456, w: 340, h: 44, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 525, y: 280 },
      { id: 's2', x: 1050, y: 230 },
      { id: 's3', x: 1580, y: 205 },
    ],
    rings: [
      { id: 'ring-1', x: 1045, y: 245, vxBoost: 180, vyBoost: -170 },
    ],
  },
  {
    id: 'box-rhythm',
    mode: 'tumbling',
    name: 'Box Rhythm',
    subtitle: 'Crisp vault blocks and a smooth launch kicker built for clean frontflips in the gym.',
    difficulty: 'Easy',
    theme: 'gym',
    spawn: { x: 180, y: 510 },
    worldWidth: 1950,
    groundY: 610,
    bars: [],
    platforms: [
      { id: 'box-1', x: 380, y: 545, w: 150, h: 65, type: 'box' },
      { id: 'box-2', x: 640, y: 510, w: 160, h: 100, type: 'box' },
      { id: 'ramp-1', x: 900, y: 505, w: 200, h: 105, type: 'ramp-up' },
    ],
    trampolines: [
      { id: 'tramp-1', x: 1180, y: 574, w: 190, power: 940 },
    ],
    mats: [
      { id: 'mat-goal', x: 1460, y: 564, w: 400, h: 46, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 455, y: 425 },
      { id: 's2', x: 720, y: 385 },
      { id: 's3', x: 1275, y: 300 },
    ],
  },
  {
    id: 'steeple-chase',
    mode: 'tumbling',
    name: 'Steeple Chase',
    subtitle: 'Drop down the park chute, bound across high timber decks, and nail the final ramp transfer.',
    difficulty: 'Medium',
    theme: 'park',
    spawn: { x: 180, y: 310 },
    worldWidth: 2450,
    groundY: 640,
    bars: [
      { id: 'bar-end', x: 1520, y: 255 },
    ],
    platforms: [
      { id: 'deck-1', x: 100, y: 410, w: 210, h: 230, type: 'box' },
      { id: 'ramp-down', x: 310, y: 410, w: 250, h: 145, type: 'ramp-down' },
      { id: 'box-mid', x: 690, y: 530, w: 180, h: 110, type: 'box' },
      { id: 'ramp-up', x: 980, y: 470, w: 220, h: 170, type: 'ramp-up' },
    ],
    trampolines: [
      { id: 'tramp-1', x: 1260, y: 602, w: 190, power: 1060 },
    ],
    mats: [
      { id: 'mat-goal', x: 1810, y: 592, w: 420, h: 48, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 440, y: 365 },
      { id: 's2', x: 1190, y: 295 },
      { id: 's3', x: 1700, y: 245 },
    ],
    rings: [
      { id: 'ring-1', x: 1210, y: 320, vxBoost: 170, vyBoost: -175 },
    ],
  },
  {
    id: 'skyline-sprint',
    mode: 'tumbling',
    name: 'Skyline Sprint',
    subtitle: 'Fast rooftop parkour over night city gaps, AC hurdles, and a soaring trampoline leap.',
    difficulty: 'Hard',
    theme: 'city',
    spawn: { x: 180, y: 350 },
    worldWidth: 2650,
    groundY: 680,
    bars: [
      { id: 'bar-roof', x: 1620, y: 225 },
    ],
    platforms: [
      { id: 'roof-1', x: 90, y: 450, w: 350, h: 230, type: 'rooftop' },
      { id: 'ac-1', x: 290, y: 395, w: 95, h: 55, type: 'box' },
      { id: 'roof-2', x: 590, y: 440, w: 380, h: 240, type: 'rooftop' },
      { id: 'ramp-city', x: 800, y: 360, w: 170, h: 80, type: 'ramp-up' },
      { id: 'roof-3', x: 1140, y: 465, w: 340, h: 215, type: 'rooftop' },
      { id: 'roof-4', x: 1850, y: 495, w: 540, h: 185, type: 'rooftop' },
    ],
    trampolines: [
      { id: 'tramp-1', x: 1280, y: 429, w: 155, power: 1000 },
    ],
    mats: [
      { id: 'mat-goal', x: 1960, y: 451, w: 350, h: 44, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 515, y: 280 },
      { id: 's2', x: 1055, y: 245 },
      { id: 's3', x: 1790, y: 210 },
    ],
    rings: [
      { id: 'ring-1', x: 1055, y: 265, vxBoost: 185, vyBoost: -175 },
    ],
  },
  {
    id: 'moving-bridges',
    mode: 'tumbling',
    name: 'Sliding Bridges',
    subtitle: 'Time your vaults across gliding gym blocks into a springboard finish.',
    difficulty: 'Easy',
    theme: 'gym',
    spawn: { x: 180, y: 505 },
    worldWidth: 2050,
    groundY: 615,
    bars: [],
    platforms: [
      {
        id: 'box-1',
        x: 420,
        y: 545,
        w: 160,
        h: 70,
        type: 'box',
        motion: { ampX: 48, speed: 1.25, phase: 0 },
      },
      {
        id: 'box-2',
        x: 770,
        y: 515,
        w: 165,
        h: 100,
        type: 'box',
        motion: { ampX: 52, speed: 1.35, phase: Math.PI },
      },
    ],
    trampolines: [
      {
        id: 'tramp-1',
        x: 1110,
        y: 577,
        w: 200,
        power: 960,
        motion: { ampX: 45, speed: 1.25, phase: 0.6 },
      },
    ],
    mats: [
      { id: 'mat-goal', x: 1470, y: 567, w: 420, h: 48, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 500, y: 420 },
      { id: 's2', x: 850, y: 385 },
      { id: 's3', x: 1210, y: 295 },
    ],
  },
  {
    id: 'piston-park',
    mode: 'tumbling',
    name: 'Piston Park',
    subtitle: 'Vertical-moving vault risers, a gliding launch ramp, and a swinging park bar.',
    difficulty: 'Medium',
    theme: 'park',
    spawn: { x: 180, y: 510 },
    worldWidth: 2450,
    groundY: 640,
    bars: [
      {
        id: 'bar-end',
        x: 1480,
        y: 250,
        motion: { ampX: 48, speed: 1.5, phase: 0.4 },
      },
    ],
    platforms: [
      {
        id: 'box-1',
        x: 400,
        y: 525,
        w: 155,
        h: 115,
        type: 'box',
        motion: { ampY: 36, speed: 1.5, phase: 0 },
      },
      {
        id: 'box-2',
        x: 700,
        y: 505,
        w: 165,
        h: 135,
        type: 'box',
        motion: { ampY: 42, speed: 1.5, phase: Math.PI },
      },
      {
        id: 'ramp-1',
        x: 990,
        y: 495,
        w: 210,
        h: 145,
        type: 'ramp-up',
        motion: { ampX: 40, speed: 1.35, phase: 0.7 },
      },
    ],
    trampolines: [
      { id: 'tramp-1', x: 1280, y: 602, w: 195, power: 1060 },
    ],
    mats: [
      { id: 'mat-goal', x: 1830, y: 592, w: 420, h: 48, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 475, y: 385 },
      { id: 's2', x: 1120, y: 315 },
      { id: 's3', x: 1690, y: 220 },
    ],
  },
  {
    id: 'metro-elevators',
    mode: 'tumbling',
    name: 'Metro Elevators',
    subtitle: 'Ride rising rooftop decks across the night skyline and launch off a gliding trampoline.',
    difficulty: 'Hard',
    theme: 'city',
    spawn: { x: 180, y: 350 },
    worldWidth: 2650,
    groundY: 685,
    bars: [
      {
        id: 'bar-city',
        x: 1640,
        y: 220,
        motion: { ampY: 40, speed: 1.65, phase: 0.9 },
      },
    ],
    platforms: [
      { id: 'roof-1', x: 90, y: 455, w: 340, h: 230, type: 'rooftop' },
      {
        id: 'roof-lift',
        x: 560,
        y: 450,
        w: 250,
        h: 235,
        type: 'rooftop',
        motion: { ampY: 46, speed: 1.5, phase: 0 },
      },
      {
        id: 'ramp-city',
        x: 940,
        y: 410,
        w: 190,
        h: 95,
        type: 'ramp-up',
        motion: { ampX: 38, speed: 1.4, phase: 1.2 },
      },
      { id: 'roof-3', x: 1210, y: 470, w: 280, h: 215, type: 'rooftop' },
      { id: 'roof-4', x: 1890, y: 495, w: 540, h: 190, type: 'rooftop' },
    ],
    trampolines: [
      {
        id: 'tramp-1',
        x: 1290,
        y: 432,
        w: 160,
        power: 1020,
        motion: { ampX: 35, speed: 1.4, phase: 0 },
      },
    ],
    mats: [
      { id: 'mat-goal', x: 1990, y: 451, w: 350, h: 44, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 685, y: 270 },
      { id: 's2', x: 1120, y: 245 },
      { id: 's3', x: 1790, y: 200 },
    ],
    rings: [
      {
        id: 'ring-1',
        x: 1120,
        y: 270,
        vxBoost: 185,
        vyBoost: -175,
        motion: { ampY: 30, speed: 1.7, phase: 0.4 },
      },
    ],
  },

  // =========================================================
  // FREESTYLE MODE (BOOST RINGS + HYBRID STUNT PLAYGROUNDS)
  // =========================================================
  {
    id: 'sky-bounce',
    mode: 'freestyle',
    name: 'Sky Bounce',
    subtitle: 'Chain trampolines, golden boost rings, and a breeze-easy bar to stack huge combos.',
    difficulty: 'Easy',
    theme: 'park',
    spawn: { x: 180, y: 510 },
    worldWidth: 2050,
    groundY: 620,
    bars: [
      { id: 'bar-sky', x: 1260, y: 250, label: 'Sky Bar' },
    ],
    platforms: [],
    trampolines: [
      { id: 'tramp-1', x: 350, y: 582, w: 220, power: 980 },
      { id: 'tramp-2', x: 780, y: 582, w: 240, power: 1060 },
    ],
    mats: [
      { id: 'mat-safe', x: 590, y: 586, w: 165, h: 34 },
      { id: 'mat-goal', x: 1480, y: 572, w: 410, h: 48, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 560, y: 240 },
      { id: 's2', x: 1030, y: 185 },
      { id: 's3', x: 1660, y: 320 },
    ],
    rings: [
      { id: 'ring-1', x: 560, y: 280, vxBoost: 200, vyBoost: -180 },
      { id: 'ring-2', x: 1020, y: 225, vxBoost: 210, vyBoost: -175 },
    ],
  },
  {
    id: 'ring-rush',
    mode: 'freestyle',
    name: 'Ring Rush Arena',
    subtitle: 'Aerial stunt course linking boost rings directly into spotlight horizontal bars.',
    difficulty: 'Medium',
    theme: 'arena',
    spawn: { x: 320, y: 240 },
    startOnBarId: 'bar-1',
    worldWidth: 2400,
    groundY: 640,
    bars: [
      { id: 'bar-1', x: 320, y: 240, label: 'Launch' },
      { id: 'bar-2', x: 960, y: 220 },
      { id: 'bar-3', x: 1580, y: 205 },
    ],
    platforms: [],
    trampolines: [
      { id: 'tramp-1', x: 560, y: 602, w: 220, power: 1080 },
      { id: 'tramp-2', x: 1180, y: 602, w: 220, power: 1080 },
    ],
    mats: [
      { id: 'mat-1', x: 170, y: 606, w: 320, h: 34 },
      { id: 'mat-goal', x: 1840, y: 590, w: 390, h: 50, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 640, y: 180 },
      { id: 's2', x: 1270, y: 170 },
      { id: 's3', x: 1990, y: 340 },
    ],
    rings: [
      { id: 'ring-1', x: 640, y: 220, vxBoost: 220, vyBoost: -195 },
      { id: 'ring-2', x: 1270, y: 210, vxBoost: 220, vyBoost: -195 },
      { id: 'ring-3', x: 1790, y: 210, vxBoost: 150, vyBoost: -140 },
    ],
  },
  {
    id: 'vault-cascade',
    mode: 'freestyle',
    name: 'Vault Cascade',
    subtitle: 'Roll down the launch deck, vault the gym blocks, and fly through the ring finale.',
    difficulty: 'Medium',
    theme: 'gym',
    spawn: { x: 170, y: 330 },
    worldWidth: 2450,
    groundY: 640,
    bars: [
      { id: 'bar-mid', x: 1460, y: 245 },
    ],
    platforms: [
      { id: 'deck-1', x: 90, y: 420, w: 200, h: 220, type: 'box' },
      { id: 'ramp-d', x: 290, y: 420, w: 260, h: 140, type: 'ramp-down' },
      { id: 'box-a', x: 660, y: 530, w: 150, h: 110, type: 'box' },
      { id: 'ramp-u', x: 920, y: 485, w: 200, h: 155, type: 'ramp-up' },
    ],
    trampolines: [
      { id: 'tramp-1', x: 1200, y: 602, w: 190, power: 1050 },
    ],
    mats: [
      { id: 'mat-goal', x: 1840, y: 590, w: 420, h: 50, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 735, y: 410 },
      { id: 's2', x: 1295, y: 255 },
      { id: 's3', x: 1680, y: 215 },
    ],
    rings: [
      { id: 'ring-1', x: 1170, y: 345, vxBoost: 190, vyBoost: -200 },
      { id: 'ring-2', x: 1680, y: 250, vxBoost: 210, vyBoost: -150 },
    ],
  },
  {
    id: 'neon-skyline',
    mode: 'freestyle',
    name: 'Skyline Gauntlet',
    subtitle: 'Master-tier rooftop gaps, dual boost rings, and high steel bars over the night city.',
    difficulty: 'Hard',
    theme: 'city',
    spawn: { x: 190, y: 350 },
    worldWidth: 2650,
    groundY: 690,
    bars: [
      { id: 'bar-1', x: 870, y: 215 },
      { id: 'bar-2', x: 1620, y: 200 },
    ],
    platforms: [
      { id: 'roof-1', x: 90, y: 450, w: 320, h: 240, type: 'rooftop' },
      { id: 'ramp-1', x: 260, y: 375, w: 150, h: 75, type: 'ramp-up' },
      { id: 'roof-2', x: 1060, y: 470, w: 310, h: 220, type: 'rooftop' },
      { id: 'roof-3', x: 1860, y: 490, w: 540, h: 200, type: 'rooftop' },
    ],
    trampolines: [
      { id: 'tramp-1', x: 520, y: 652, w: 190, power: 1140 },
      { id: 'tramp-2', x: 1170, y: 434, w: 150, power: 1020 },
    ],
    mats: [
      { id: 'mat-goal', x: 1970, y: 446, w: 350, h: 44, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 640, y: 230 },
      { id: 's2', x: 1380, y: 195 },
      { id: 's3', x: 1820, y: 205 },
    ],
    rings: [
      { id: 'ring-1', x: 635, y: 265, vxBoost: 200, vyBoost: -185 },
      { id: 'ring-2', x: 1380, y: 230, vxBoost: 215, vyBoost: -175 },
    ],
  },
  {
    id: 'ring-slalom',
    mode: 'freestyle',
    name: 'Ring Slalom',
    subtitle: 'Bounce off dual trampolines through glowing sky rings into a breeze-easy finish.',
    difficulty: 'Easy',
    theme: 'park',
    spawn: { x: 180, y: 510 },
    worldWidth: 2050,
    groundY: 620,
    bars: [],
    platforms: [],
    trampolines: [
      { id: 'tramp-1', x: 380, y: 582, w: 220, power: 980 },
      { id: 'tramp-2', x: 880, y: 582, w: 230, power: 1020 },
    ],
    mats: [
      { id: 'mat-mid', x: 630, y: 586, w: 220, h: 34 },
      { id: 'mat-goal', x: 1380, y: 572, w: 430, h: 48, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 580, y: 255 },
      { id: 's2', x: 1120, y: 215 },
      { id: 's3', x: 1580, y: 360 },
    ],
    rings: [
      { id: 'ring-1', x: 580, y: 295, vxBoost: 195, vyBoost: -170 },
      { id: 'ring-2', x: 1120, y: 255, vxBoost: 205, vyBoost: -165 },
    ],
  },
  {
    id: 'bounce-tower',
    mode: 'freestyle',
    name: 'Bounce Tower',
    subtitle: 'Chain arena trampolines into an overhead steel bar and soar through a finishing boost ring.',
    difficulty: 'Medium',
    theme: 'arena',
    spawn: { x: 180, y: 520 },
    worldWidth: 2350,
    groundY: 640,
    bars: [
      { id: 'bar-tower', x: 1240, y: 215, label: 'Apex' },
    ],
    platforms: [
      { id: 'box-1', x: 860, y: 520, w: 160, h: 120, type: 'box' },
    ],
    trampolines: [
      { id: 'tramp-1', x: 380, y: 602, w: 210, power: 1050 },
      { id: 'tramp-2', x: 890, y: 484, w: 110, power: 960 },
    ],
    mats: [
      { id: 'mat-goal', x: 1740, y: 592, w: 420, h: 48, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 650, y: 235 },
      { id: 's2', x: 1240, y: 130 },
      { id: 's3', x: 1560, y: 195 },
    ],
    rings: [
      { id: 'ring-1', x: 650, y: 270, vxBoost: 190, vyBoost: -170 },
      { id: 'ring-2', x: 1555, y: 235, vxBoost: 210, vyBoost: -160 },
    ],
  },
  {
    id: 'hyper-circuit',
    mode: 'freestyle',
    name: 'Hyper Circuit',
    subtitle: 'Full hybrid gauntlet linking rooftop ramps, boost rings, high bars, and final spring bounce.',
    difficulty: 'Hard',
    theme: 'city',
    spawn: { x: 180, y: 350 },
    worldWidth: 2800,
    groundY: 690,
    bars: [
      { id: 'bar-1', x: 960, y: 210 },
      { id: 'bar-2', x: 1780, y: 195 },
    ],
    platforms: [
      { id: 'roof-1', x: 90, y: 450, w: 330, h: 240, type: 'rooftop' },
      { id: 'ramp-1', x: 260, y: 375, w: 160, h: 75, type: 'ramp-up' },
      { id: 'roof-2', x: 1160, y: 480, w: 320, h: 210, type: 'rooftop' },
      { id: 'roof-3', x: 2040, y: 495, w: 560, h: 195, type: 'rooftop' },
    ],
    trampolines: [
      { id: 'tramp-1', x: 540, y: 652, w: 190, power: 1150 },
      { id: 'tramp-2', x: 1270, y: 444, w: 150, power: 1030 },
    ],
    mats: [
      { id: 'mat-goal', x: 2160, y: 451, w: 360, h: 44, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 685, y: 225 },
      { id: 's2', x: 1495, y: 185 },
      { id: 's3', x: 1995, y: 195 },
    ],
    rings: [
      { id: 'ring-1', x: 685, y: 260, vxBoost: 195, vyBoost: -185 },
      { id: 'ring-2', x: 1495, y: 220, vxBoost: 215, vyBoost: -175 },
    ],
  },
  {
    id: 'orbit-rings',
    mode: 'freestyle',
    name: 'Orbit Rings',
    subtitle: 'Bobbing boost rings and a gliding sky bar make big aerial flip chains effortless.',
    difficulty: 'Easy',
    theme: 'park',
    spawn: { x: 180, y: 510 },
    worldWidth: 2150,
    groundY: 620,
    bars: [
      {
        id: 'bar-orbit',
        x: 1320,
        y: 250,
        label: 'Orbit Bar',
        motion: { ampX: 45, speed: 1.35, phase: 0 },
      },
    ],
    platforms: [],
    trampolines: [
      { id: 'tramp-1', x: 370, y: 582, w: 225, power: 990 },
      {
        id: 'tramp-2',
        x: 840,
        y: 582,
        w: 230,
        power: 1060,
        motion: { ampX: 48, speed: 1.3, phase: 1.0 },
      },
    ],
    mats: [
      { id: 'mat-mid', x: 615, y: 586, w: 180, h: 34 },
      { id: 'mat-goal', x: 1580, y: 572, w: 420, h: 48, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 600, y: 230 },
      { id: 's2', x: 1070, y: 185 },
      { id: 's3', x: 1750, y: 330 },
    ],
    rings: [
      {
        id: 'ring-1',
        x: 600,
        y: 270,
        vxBoost: 195,
        vyBoost: -175,
        motion: { ampY: 36, speed: 1.5, phase: 0 },
      },
      {
        id: 'ring-2',
        x: 1070,
        y: 225,
        vxBoost: 205,
        vyBoost: -170,
        motion: { ampY: 36, speed: 1.5, phase: Math.PI },
      },
    ],
  },
  {
    id: 'pendulum-circus',
    mode: 'freestyle',
    name: 'Pendulum Circus',
    subtitle: 'Oscillating arena trampolines, orbiting rings, and vertical-gliding stunt bars.',
    difficulty: 'Medium',
    theme: 'arena',
    spawn: { x: 180, y: 515 },
    worldWidth: 2500,
    groundY: 640,
    bars: [
      {
        id: 'bar-1',
        x: 920,
        y: 235,
        motion: { ampY: 42, speed: 1.55, phase: 0 },
      },
      {
        id: 'bar-2',
        x: 1540,
        y: 215,
        motion: { ampX: 52, speed: 1.5, phase: 1.4 },
      },
    ],
    platforms: [],
    trampolines: [
      {
        id: 'tramp-1',
        x: 410,
        y: 602,
        w: 220,
        power: 1060,
        motion: { ampX: 46, speed: 1.4, phase: 0 },
      },
      {
        id: 'tramp-2',
        x: 1120,
        y: 602,
        w: 220,
        power: 1080,
        motion: { ampX: 52, speed: 1.45, phase: Math.PI },
      },
    ],
    mats: [
      { id: 'mat-goal', x: 1860, y: 590, w: 430, h: 50, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 650, y: 225 },
      { id: 's2', x: 1280, y: 175 },
      { id: 's3', x: 1780, y: 210 },
    ],
    rings: [
      {
        id: 'ring-1',
        x: 650,
        y: 265,
        vxBoost: 205,
        vyBoost: -180,
        motion: { ampY: 36, speed: 1.7, phase: 0.4 },
      },
      {
        id: 'ring-2',
        x: 1280,
        y: 215,
        vxBoost: 210,
        vyBoost: -175,
        motion: { ampX: 38, speed: 1.65, phase: 1.1 },
      },
    ],
  },
  {
    id: 'gravity-factory',
    mode: 'freestyle',
    name: 'Gravity Factory',
    subtitle: 'Full kinetic gauntlet of moving shuttle blocks, sliding bars, and oscillating rings.',
    difficulty: 'Hard',
    theme: 'city',
    spawn: { x: 180, y: 350 },
    worldWidth: 2850,
    groundY: 690,
    bars: [
      {
        id: 'bar-1',
        x: 980,
        y: 215,
        motion: { ampX: 50, speed: 1.65, phase: 0.3 },
      },
      {
        id: 'bar-2',
        x: 1820,
        y: 195,
        motion: { ampY: 44, speed: 1.75, phase: 1.7 },
      },
    ],
    platforms: [
      { id: 'roof-1', x: 90, y: 450, w: 330, h: 240, type: 'rooftop' },
      { id: 'ramp-1', x: 260, y: 375, w: 160, h: 75, type: 'ramp-up' },
      {
        id: 'shuttle-box',
        x: 1180,
        y: 480,
        w: 280,
        h: 210,
        type: 'rooftop',
        motion: { ampX: 52, speed: 1.4, phase: 0 },
      },
      { id: 'roof-3', x: 2100, y: 495, w: 560, h: 195, type: 'rooftop' },
    ],
    trampolines: [
      {
        id: 'tramp-1',
        x: 540,
        y: 652,
        w: 195,
        power: 1150,
        motion: { ampX: 45, speed: 1.45, phase: 0.7 },
      },
      { id: 'tramp-2', x: 1320, y: 444, w: 155, power: 1040 },
    ],
    mats: [
      { id: 'mat-goal', x: 2210, y: 451, w: 360, h: 44, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 690, y: 225 },
      { id: 's2', x: 1540, y: 185 },
      { id: 's3', x: 2040, y: 195 },
    ],
    rings: [
      {
        id: 'ring-1',
        x: 690,
        y: 260,
        vxBoost: 200,
        vyBoost: -185,
        motion: { ampY: 36, speed: 1.75, phase: 0 },
      },
      {
        id: 'ring-2',
        x: 1540,
        y: 220,
        vxBoost: 215,
        vyBoost: -175,
        motion: { ampX: 40, speed: 1.7, phase: 1.2 },
      },
    ],
  },
  {
    id: 'molten-vault',
    mode: 'bars',
    name: 'Molten Vault',
    subtitle: 'The floor is lava! Swing across steel high bars and moving trampolines over glowing magma.',
    difficulty: 'Medium',
    theme: 'lava',
    spawn: { x: 300, y: 245 },
    startOnBarId: 'bar-1',
    worldWidth: 2550,
    groundY: 640,
    bars: [
      { id: 'bar-1', x: 300, y: 245, label: 'Start' },
      { id: 'bar-2', x: 640, y: 230, motion: { ampY: 34, speed: 1.4, phase: 0 } },
      { id: 'bar-3', x: 1180, y: 215, motion: { ampX: 46, speed: 1.45, phase: 1.2 } },
      { id: 'bar-4', x: 1620, y: 225, label: 'Exit' },
    ],
    platforms: [
      { id: 'pier-1', x: 150, y: 575, w: 300, h: 65, type: 'box' },
      { id: 'pier-2', x: 1790, y: 560, w: 540, h: 80, type: 'box' },
    ],
    trampolines: [
      {
        id: 'tramp-1',
        x: 800,
        y: 598,
        w: 220,
        power: 1090,
        motion: { ampX: 45, speed: 1.35, phase: 0.4 },
      },
    ],
    mats: [
      { id: 'mat-goal', x: 1850, y: 514, w: 420, h: 46, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 470, y: 170 },
      { id: 's2', x: 910, y: 220 },
      { id: 's3', x: 1400, y: 150 },
    ],
    rings: [
      { id: 'ring-1', x: 1400, y: 190, vxBoost: 175, vyBoost: -165 },
    ],
  },
  {
    id: 'volcano-run',
    mode: 'tumbling',
    name: 'Volcano Run',
    subtitle: 'Floor is molten lava! Vault obsidian piers, launch off ramps, and bounce off trampolines.',
    difficulty: 'Medium',
    theme: 'lava',
    spawn: { x: 180, y: 470 },
    worldWidth: 2550,
    groundY: 645,
    bars: [
      { id: 'bar-lava', x: 1480, y: 235, motion: { ampX: 44, speed: 1.45, phase: 0.7 } },
    ],
    platforms: [
      { id: 'pier-start', x: 70, y: 560, w: 280, h: 85, type: 'box' },
      { id: 'pier-1', x: 440, y: 530, w: 185, h: 115, type: 'box' },
      { id: 'ramp-lava', x: 730, y: 485, w: 215, h: 160, type: 'ramp-up' },
      { id: 'pier-mid', x: 1140, y: 545, w: 210, h: 100, type: 'box', motion: { ampX: 42, speed: 1.35, phase: 0 } },
      { id: 'pier-goal', x: 1780, y: 560, w: 560, h: 85, type: 'box' },
    ],
    trampolines: [
      { id: 'tramp-1', x: 1165, y: 507, w: 165, power: 1030, motion: { ampX: 42, speed: 1.35, phase: 0 } },
    ],
    mats: [
      { id: 'mat-goal', x: 1840, y: 514, w: 430, h: 46, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 530, y: 400 },
      { id: 's2', x: 1050, y: 315 },
      { id: 's3', x: 1680, y: 210 },
    ],
    rings: [
      { id: 'ring-1', x: 1050, y: 345, vxBoost: 175, vyBoost: -170 },
    ],
  },
  {
    id: 'magma-bounce',
    mode: 'freestyle',
    name: 'Magma Bounce',
    subtitle: 'Floor is lava! Chain trampolines over boiling magma and soar through boost rings.',
    difficulty: 'Hard',
    theme: 'lava',
    spawn: { x: 180, y: 470 },
    worldWidth: 2650,
    groundY: 650,
    bars: [
      { id: 'bar-magma', x: 1380, y: 215, motion: { ampY: 38, speed: 1.55, phase: 0.5 } },
    ],
    platforms: [
      { id: 'pier-start', x: 70, y: 560, w: 260, h: 90, type: 'box' },
      { id: 'pier-goal', x: 1890, y: 565, w: 560, h: 85, type: 'box' },
    ],
    trampolines: [
      { id: 'tramp-1', x: 420, y: 608, w: 240, power: 1080 },
      { id: 'tramp-2', x: 960, y: 608, w: 240, power: 1120, motion: { ampX: 48, speed: 1.4, phase: 0 } },
      { id: 'tramp-3', x: 1580, y: 608, w: 220, power: 1080 },
    ],
    mats: [
      { id: 'mat-goal', x: 1960, y: 519, w: 420, h: 46, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 720, y: 235 },
      { id: 's2', x: 1380, y: 135 },
      { id: 's3', x: 1780, y: 240 },
    ],
    rings: [
      { id: 'ring-1', x: 720, y: 270, vxBoost: 205, vyBoost: -180 },
      { id: 'ring-2', x: 1760, y: 270, vxBoost: 195, vyBoost: -165 },
    ],
  },
  // =========================================================
  // UPDATE 1.1 NEW THEMES: VOID, ATMOSPHERIC, BUNKER, MALL
  // =========================================================
  {
    id: 'void-rift',
    mode: 'bars',
    name: 'Void Rift',
    subtitle: 'Suspended high bars above the bottomless cosmic abyss—miss a platform and the void claims you.',
    difficulty: 'Medium',
    theme: 'void',
    spawn: { x: 300, y: 245 },
    startOnBarId: 'bar-1',
    worldWidth: 2500,
    groundY: 645,
    bars: [
      { id: 'bar-1', x: 300, y: 245, label: 'Rift' },
      { id: 'bar-2', x: 640, y: 230, motion: { ampY: 34, speed: 1.45, phase: 0 } },
      { id: 'bar-3', x: 1150, y: 215, motion: { ampX: 46, speed: 1.5, phase: 1.1 } },
      { id: 'bar-4', x: 1580, y: 220, label: 'Portal' },
    ],
    platforms: [
      { id: 'void-dock-1', x: 150, y: 575, w: 300, h: 70, type: 'box' },
      { id: 'void-dock-2', x: 1780, y: 560, w: 540, h: 85, type: 'box' },
    ],
    trampolines: [
      { id: 'tramp-1', x: 790, y: 598, w: 220, power: 1090, motion: { ampX: 44, speed: 1.35, phase: 0.4 } },
    ],
    mats: [
      { id: 'mat-goal', x: 1840, y: 514, w: 420, h: 46, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 470, y: 170 },
      { id: 's2', x: 900, y: 215 },
      { id: 's3', x: 1365, y: 150 },
    ],
    rings: [
      { id: 'ring-1', x: 1365, y: 190, vxBoost: 180, vyBoost: -170 },
    ],
  },
  {
    id: 'abyss-walker',
    mode: 'tumbling',
    name: 'Abyss Walker',
    subtitle: 'Leap between drifting obsidian monoliths and boost rings over the deep Void abyss.',
    difficulty: 'Hard',
    theme: 'void',
    spawn: { x: 180, y: 470 },
    worldWidth: 2600,
    groundY: 650,
    bars: [
      { id: 'bar-void', x: 1520, y: 225, motion: { ampX: 44, speed: 1.5, phase: 0.7 } },
    ],
    platforms: [
      { id: 'pier-start', x: 70, y: 560, w: 280, h: 90, type: 'box' },
      { id: 'pier-1', x: 440, y: 530, w: 185, h: 120, type: 'box' },
      { id: 'ramp-void', x: 730, y: 485, w: 215, h: 165, type: 'ramp-up' },
      { id: 'pier-mid', x: 1140, y: 545, w: 220, h: 105, type: 'box', motion: { ampX: 40, speed: 1.35, phase: 0 } },
      { id: 'pier-goal', x: 1820, y: 560, w: 560, h: 90, type: 'box' },
    ],
    trampolines: [
      { id: 'tramp-1', x: 1170, y: 507, w: 165, power: 1030, motion: { ampX: 40, speed: 1.35, phase: 0 } },
    ],
    mats: [
      { id: 'mat-goal', x: 1880, y: 514, w: 430, h: 46, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 530, y: 400 },
      { id: 's2', x: 1050, y: 315 },
      { id: 's3', x: 1710, y: 205 },
    ],
    rings: [
      { id: 'ring-1', x: 1050, y: 345, vxBoost: 180, vyBoost: -175 },
    ],
  },
  {
    id: 'void-singularity',
    mode: 'freestyle',
    name: 'Void Singularity',
    subtitle: 'Chain dimensional boost rings and suspended spring pads across the cosmic chasm.',
    difficulty: 'Hard',
    theme: 'void',
    spawn: { x: 180, y: 470 },
    worldWidth: 2650,
    groundY: 650,
    bars: [
      { id: 'bar-sing', x: 1380, y: 215, motion: { ampY: 36, speed: 1.55, phase: 0.5 } },
    ],
    platforms: [
      { id: 'pier-start', x: 70, y: 560, w: 260, h: 90, type: 'box' },
      { id: 'pier-t1', x: 410, y: 580, w: 260, h: 70, type: 'box' },
      { id: 'pier-t2', x: 940, y: 580, w: 280, h: 70, type: 'box' },
      { id: 'pier-t3', x: 1560, y: 580, w: 240, h: 70, type: 'box' },
      { id: 'pier-goal', x: 1920, y: 565, w: 540, h: 85, type: 'box' },
    ],
    trampolines: [
      { id: 'tramp-1', x: 430, y: 542, w: 220, power: 1060 },
      { id: 'tramp-2', x: 970, y: 542, w: 220, power: 1100 },
      { id: 'tramp-3', x: 1580, y: 542, w: 200, power: 1060 },
    ],
    mats: [
      { id: 'mat-goal', x: 1980, y: 519, w: 420, h: 46, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 720, y: 225 },
      { id: 's2', x: 1380, y: 135 },
      { id: 's3', x: 1790, y: 220 },
    ],
    rings: [
      { id: 'ring-1', x: 720, y: 260, vxBoost: 205, vyBoost: -180 },
      { id: 'ring-2', x: 1790, y: 255, vxBoost: 195, vyBoost: -165 },
    ],
  },
  {
    id: 'aurora-ridge',
    mode: 'bars',
    name: 'Aurora Ridge',
    subtitle: 'High-altitude atmospheric bars bathed in glowing northern lights and crisp alpine winds.',
    difficulty: 'Medium',
    theme: 'atmospheric',
    spawn: { x: 310, y: 245 },
    startOnBarId: 'bar-1',
    worldWidth: 2450,
    groundY: 635,
    bars: [
      { id: 'bar-1', x: 310, y: 245, label: 'Summit' },
      { id: 'bar-2', x: 640, y: 225, motion: { ampY: 36, speed: 1.4, phase: 0.4 } },
      { id: 'bar-3', x: 1160, y: 210, motion: { ampX: 48, speed: 1.45, phase: 1.3 } },
      { id: 'bar-4', x: 1560, y: 225, label: 'Horizon' },
    ],
    platforms: [],
    trampolines: [
      { id: 'tramp-1', x: 810, y: 597, w: 220, power: 1080 },
    ],
    mats: [
      { id: 'mat-start', x: 170, y: 601, w: 320, h: 34 },
      { id: 'mat-goal', x: 1820, y: 587, w: 430, h: 48, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 475, y: 165 },
      { id: 's2', x: 920, y: 210 },
      { id: 's3', x: 1360, y: 145 },
    ],
    rings: [
      { id: 'ring-1', x: 1360, y: 185, vxBoost: 175, vyBoost: -165 },
    ],
  },
  {
    id: 'cloudline-run',
    mode: 'tumbling',
    name: 'Cloudline Run',
    subtitle: 'Carve smooth sky ramps and glide over twilight mist decks beneath the aurora.',
    difficulty: 'Easy',
    theme: 'atmospheric',
    spawn: { x: 180, y: 500 },
    worldWidth: 2150,
    groundY: 620,
    bars: [
      { id: 'bar-sky', x: 1340, y: 260, label: 'Cloud Bar' },
    ],
    platforms: [
      { id: 'box-1', x: 390, y: 545, w: 155, h: 75, type: 'box' },
      { id: 'ramp-1', x: 630, y: 515, w: 205, h: 105, type: 'ramp-up' },
      { id: 'box-2', x: 940, y: 505, w: 165, h: 115, type: 'box' },
    ],
    trampolines: [
      { id: 'tramp-1', x: 1170, y: 582, w: 195, power: 980 },
    ],
    mats: [
      { id: 'mat-goal', x: 1580, y: 572, w: 420, h: 48, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 465, y: 425 },
      { id: 's2', x: 880, y: 365 },
      { id: 's3', x: 1340, y: 180 },
    ],
  },
  {
    id: 'bunker-sector-7',
    mode: 'bars',
    name: 'Bunker Sector 7',
    subtitle: 'Subterranean concrete vault with hydraulic crane bars, hazard beams, and blast doors.',
    difficulty: 'Medium',
    theme: 'bunker',
    spawn: { x: 310, y: 255 },
    startOnBarId: 'bar-1',
    worldWidth: 2450,
    groundY: 640,
    bars: [
      { id: 'bar-1', x: 310, y: 255, label: 'Hatch' },
      { id: 'bar-2', x: 660, y: 235, motion: { ampX: 44, speed: 1.45, phase: 0 } },
      { id: 'bar-3', x: 1180, y: 220, motion: { ampY: 38, speed: 1.5, phase: 1.1 } },
      { id: 'bar-4', x: 1570, y: 235, label: 'Airlock' },
    ],
    platforms: [
      { id: 'crate-1', x: 930, y: 525, w: 145, h: 115, type: 'box' },
    ],
    trampolines: [
      { id: 'tramp-1', x: 740, y: 602, w: 175, power: 1050 },
    ],
    mats: [
      { id: 'mat-1', x: 170, y: 606, w: 340, h: 34 },
      { id: 'mat-goal', x: 1810, y: 592, w: 420, h: 48, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 485, y: 175 },
      { id: 's2', x: 1000, y: 345 },
      { id: 's3', x: 1375, y: 150 },
    ],
    rings: [
      { id: 'ring-1', x: 1375, y: 190, vxBoost: 175, vyBoost: -160 },
    ],
  },
  {
    id: 'reactor-silo',
    mode: 'tumbling',
    name: 'Reactor Silo',
    subtitle: 'Sprint past reinforced steel pistons, launch up armored ramps, and swing through the airlock.',
    difficulty: 'Hard',
    theme: 'bunker',
    spawn: { x: 180, y: 505 },
    worldWidth: 2550,
    groundY: 640,
    bars: [
      { id: 'bar-silo', x: 1530, y: 235, motion: { ampX: 48, speed: 1.55, phase: 0.4 } },
    ],
    platforms: [
      { id: 'piston-1', x: 400, y: 525, w: 160, h: 115, type: 'box', motion: { ampY: 36, speed: 1.5, phase: 0 } },
      { id: 'piston-2', x: 700, y: 500, w: 170, h: 140, type: 'box', motion: { ampY: 42, speed: 1.55, phase: Math.PI } },
      { id: 'ramp-bunker', x: 990, y: 485, w: 220, h: 155, type: 'ramp-up' },
    ],
    trampolines: [
      { id: 'tramp-1', x: 1290, y: 602, w: 200, power: 1090 },
    ],
    mats: [
      { id: 'mat-goal', x: 1850, y: 592, w: 430, h: 48, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 480, y: 380 },
      { id: 's2', x: 1140, y: 300 },
      { id: 's3', x: 1730, y: 215 },
    ],
    rings: [
      { id: 'ring-1', x: 1160, y: 325, vxBoost: 185, vyBoost: -175 },
    ],
  },
  {
    id: 'grand-mall-atrium',
    mode: 'freestyle',
    name: 'Grand Mall Atrium',
    subtitle: 'Bounce between neon atrium fountains, escalator ramps, and glass-ceiling stunt rings.',
    difficulty: 'Easy',
    theme: 'mall',
    spawn: { x: 180, y: 510 },
    worldWidth: 2250,
    groundY: 625,
    bars: [
      { id: 'bar-mall', x: 1350, y: 245, label: 'Atrium Bar' },
    ],
    platforms: [
      { id: 'escalator-1', x: 370, y: 540, w: 180, h: 85, type: 'ramp-up' },
      { id: 'kiosk-1', x: 640, y: 530, w: 150, h: 95, type: 'box' },
    ],
    trampolines: [
      { id: 'tramp-1', x: 860, y: 587, w: 220, power: 1040 },
    ],
    mats: [
      { id: 'mat-goal', x: 1630, y: 577, w: 430, h: 48, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 560, y: 390 },
      { id: 's2', x: 1090, y: 215 },
      { id: 's3', x: 1520, y: 235 },
    ],
    rings: [
      { id: 'ring-1', x: 1090, y: 255, vxBoost: 195, vyBoost: -175 },
    ],
  },
  {
    id: 'shopfront-dash',
    mode: 'tumbling',
    name: 'Shopfront Dash',
    subtitle: 'Parkour over boutique displays, twin escalators, and glowing mall signage to the promo mat.',
    difficulty: 'Medium',
    theme: 'mall',
    spawn: { x: 180, y: 330 },
    worldWidth: 2450,
    groundY: 640,
    bars: [
      { id: 'bar-sign', x: 1510, y: 245, motion: { ampX: 44, speed: 1.45, phase: 0.5 } },
    ],
    platforms: [
      { id: 'mezz-1', x: 90, y: 420, w: 210, h: 220, type: 'box' },
      { id: 'esc-down', x: 300, y: 420, w: 250, h: 140, type: 'ramp-down' },
      { id: 'kiosk-mid', x: 680, y: 535, w: 170, h: 105, type: 'box' },
      { id: 'esc-up', x: 970, y: 475, w: 215, h: 165, type: 'ramp-up' },
    ],
    trampolines: [
      { id: 'tramp-1', x: 1255, y: 602, w: 195, power: 1070 },
    ],
    mats: [
      { id: 'mat-goal', x: 1810, y: 592, w: 430, h: 48, isGoal: true },
    ],
    stars: [
      { id: 's1', x: 430, y: 365 },
      { id: 's2', x: 1185, y: 295 },
      { id: 's3', x: 1700, y: 235 },
    ],
    rings: [
      { id: 'ring-1', x: 1200, y: 325, vxBoost: 175, vyBoost: -170 },
    ],
  },
];

export function generateMapCoins(map: GameMap, dense = true): CoinObj[] {
  const coins: CoinObj[] = [];
  let idx = 1;
  const addCoin = (x: number, y: number, value = 1) => {
    const cx = Math.round(x);
    const cy = Math.round(Math.max(85, Math.min(map.groundY - 26, y)));
    // Avoid overlapping exact star coordinates
    const nearStar = map.stars.some((s) => Math.hypot(s.x - cx, s.y - cy) < 30);
    const nearExisting = coins.some((c) => Math.hypot(c.x - cx, c.y - cy) < 28);
    if (!nearStar && !nearExisting) {
      coins.push({ id: `coin-${idx++}`, x: cx, y: cy, value });
    }
  };

  // Coin arcs between consecutive bars (4-coin high arc)
  for (let i = 0; i < map.bars.length - 1; i++) {
    const a = map.bars[i];
    const b = map.bars[i + 1];
    const midX = (a.x + b.x) * 0.5;
    const peakY = Math.min(a.y, b.y) - 62;
    addCoin(midX - 64, peakY + 26);
    addCoin(midX - 22, peakY + 4);
    addCoin(midX + 22, peakY + 4);
    addCoin(midX + 64, peakY + 26);
  }

  // Coin columns above trampolines
  for (const t of map.trampolines) {
    const cx = t.x + t.w * 0.5;
    addCoin(cx, t.y - 95);
    addCoin(cx, t.y - 148);
    addCoin(cx, t.y - 200);
    if (dense) {
      addCoin(cx - 32, t.y - 245);
      addCoin(cx + 32, t.y - 245);
    }
  }

  // Coins flanking boost rings
  if (map.rings) {
    for (const r of map.rings) {
      addCoin(r.x - 54, r.y + 14);
      addCoin(r.x, r.y - 42);
      addCoin(r.x + 54, r.y - 14);
    }
  }

  // Coins above platforms / ramps
  for (const p of map.platforms) {
    if (p.type === 'ramp-up') {
      addCoin(p.x + p.w * 0.3, p.y + p.h * 0.55 - 36);
      addCoin(p.x + p.w * 0.65, p.y + p.h * 0.25 - 38);
      addCoin(p.x + p.w, p.y - 46);
    } else if (p.type === 'ramp-down') {
      addCoin(p.x + p.w * 0.35, p.y + p.h * 0.25 - 32);
      addCoin(p.x + p.w * 0.7, p.y + p.h * 0.55 - 32);
    } else if (p.type === 'box') {
      addCoin(p.x + p.w * 0.35, p.y - 42);
      addCoin(p.x + p.w * 0.65, p.y - 42);
    }
  }

  // Approach coins right above the goal mat
  const goalMat = map.mats.find((m) => m.isGoal);
  if (goalMat) {
    addCoin(goalMat.x + goalMat.w * 0.2, goalMat.y - 52);
    addCoin(goalMat.x + goalMat.w * 0.38, goalMat.y - 74);
    addCoin(goalMat.x + goalMat.w * 0.56, goalMat.y - 74);
    addCoin(goalMat.x + goalMat.w * 0.74, goalMat.y - 52);
  }

  return coins;
}

export const GAME_MAPS: GameMap[] = RAW_GAME_MAPS.map((m) => ({
  ...m,
  coins: m.coins ?? generateMapCoins(m),
}));

export interface OutfitPreset {
  id: OutfitId;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  headband: boolean;
  premium?: boolean;
}

export const OUTFIT_PRESETS: OutfitPreset[] = [
  {
    id: 'gymnast',
    name: 'Olympian',
    primaryColor: '#2563EB',
    secondaryColor: '#F8FAFC',
    headband: true,
  },
  {
    id: 'street',
    name: 'Street Runner',
    primaryColor: '#F97316',
    secondaryColor: '#1E293B',
    headband: false,
  },
  {
    id: 'calisthenics',
    name: 'Calisthenics',
    primaryColor: '#10B981',
    secondaryColor: '#0F172A',
    headband: true,
  },
  {
    id: 'ninja',
    name: 'Shadow',
    primaryColor: '#334155',
    secondaryColor: '#020617',
    headband: true,
  },
  {
    id: 'champion',
    name: 'Champion',
    primaryColor: '#EAB308',
    secondaryColor: '#1E1B4B',
    headband: true,
  },
  {
    id: 'pro',
    name: 'Crimson Pro',
    primaryColor: '#EF4444',
    secondaryColor: '#0F172A',
    headband: true,
  },
  {
    id: 'cyber',
    name: 'Cyber Neon',
    primaryColor: '#06B6D4',
    secondaryColor: '#0F172A',
    headband: true,
    premium: true,
  },
  {
    id: 'arctic',
    name: 'Arctic Frost',
    primaryColor: '#7DD3FC',
    secondaryColor: '#F8FAFC',
    headband: true,
    premium: true,
  },
  {
    id: 'crimson_flame',
    name: 'Molten Blaze',
    primaryColor: '#F43F5E',
    secondaryColor: '#18181B',
    headband: true,
    premium: true,
  },
  {
    id: 'viper',
    name: 'Emerald Viper',
    primaryColor: '#22C55E',
    secondaryColor: '#052E16',
    headband: true,
    premium: true,
  },
  {
    id: 'galaxy',
    name: 'Galaxy Prism',
    primaryColor: '#A855F7',
    secondaryColor: '#1E1B4B',
    headband: true,
    premium: true,
  },
  {
    id: 'gold',
    name: '24K Legend',
    primaryColor: '#FBBF24',
    secondaryColor: '#1C1917',
    headband: true,
    premium: true,
  },
  {
    id: 'void_walker',
    name: 'Void Walker',
    primaryColor: '#A855F7',
    secondaryColor: '#090514',
    headband: true,
    premium: true,
  },
  {
    id: 'bunker_spec',
    name: 'Bunker Spec',
    primaryColor: '#F59E0B',
    secondaryColor: '#1C1917',
    headband: true,
    premium: true,
  },
  {
    id: 'aurora_spirit',
    name: 'Aurora Spirit',
    primaryColor: '#2DD4BF',
    secondaryColor: '#0F172A',
    headband: true,
    premium: true,
  },
  {
    id: 'mall_drip',
    name: 'Mall Drip',
    primaryColor: '#EC4899',
    secondaryColor: '#1E1B4B',
    headband: false,
    premium: true,
  },
];

export const SKIN_TONES = ['#FDE2C8', '#F3C6A5', '#D99B72', '#A66E4E', '#6B422B'];

export const HAIR_COLORS = ['#1E293B', '#78350F', '#D97706', '#DC2626', '#E2E8F0'];

export interface StyleOptionMeta<T extends string> {
  id: T;
  label: string;
}

export const ACCESSORY_OPTIONS: StyleOptionMeta<AccessoryId>[] = [
  { id: 'none', label: 'None' },
  { id: 'visor', label: 'Cyber Visor' },
  { id: 'glasses', label: 'Sport Shades' },
  { id: 'headphones', label: 'Studio Cans' },
  { id: 'crown', label: 'Champ Crown' },
  { id: 'halo', label: 'Aurora Halo' },
];

export const SHOE_STYLE_OPTIONS: StyleOptionMeta<ShoeStyleId>[] = [
  { id: 'classic', label: 'Classic' },
  { id: 'neon', label: 'Neon Kicks' },
  { id: 'rocket', label: 'Aero Boost' },
  { id: 'gold', label: '24K Gold' },
];

export const BODY_SCALE_OPTIONS: StyleOptionMeta<BodyScaleId>[] = [
  { id: 'slim', label: 'Agile' },
  { id: 'athletic', label: 'Athletic' },
  { id: 'pro', label: 'Power' },
];

export const EYE_STYLE_OPTIONS: StyleOptionMeta<EyeStyleId>[] = [
  { id: 'dot', label: 'Classic' },
  { id: 'fierce', label: 'Fierce' },
  { id: 'glow', label: 'Plasma' },
];

export const DEFAULT_CHARACTER_STYLE: CharacterStyle = {
  outfit: 'street',
  primaryColor: '#F97316',
  secondaryColor: '#1E293B',
  skinColor: '#F3C6A5',
  hairColor: '#1E293B',
  headband: true,
  trail: true,
  autoGrabBars: true,
  accessory: 'none',
  shoeStyle: 'classic',
  bodyScale: 'athletic',
  eyeStyle: 'dot',
  scarf: false,
};


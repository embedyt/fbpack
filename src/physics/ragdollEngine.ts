import { soundEngine } from '../audio/soundEngine';
import { getMotionPos, getMotionVel } from '../utils/motion';
import {
  BarObj,
  ControlInput,
  FloatingPopup,
  GameMap,
  Particle,
  PassId,
  PlatformObj,
  ReplayFrame,
  RunSummary,
  ShockwaveRing,
  TrickEvent,
  Vec2,
} from '../types/game';

export const NODE_HEAD = 0;
export const NODE_CHEST = 1;
export const NODE_HIPS = 2;
export const NODE_HANDS = 3;
export const NODE_ELBOWS = 4;
export const NODE_KNEES = 5;
export const NODE_FEET = 6;

const NODE_RADII = [11, 10, 11, 7, 6, 8, 8];

interface StickConstraint {
  a: number;
  b: number;
  rest: number;
  stiffness: number;
}

const BONES: StickConstraint[] = [
  { a: NODE_HEAD, b: NODE_CHEST, rest: 21, stiffness: 0.95 },
  { a: NODE_CHEST, b: NODE_HIPS, rest: 33, stiffness: 0.95 },
  { a: NODE_CHEST, b: NODE_ELBOWS, rest: 21, stiffness: 0.9 },
  { a: NODE_ELBOWS, b: NODE_HANDS, rest: 21, stiffness: 0.9 },
  { a: NODE_HIPS, b: NODE_KNEES, rest: 26, stiffness: 0.92 },
  { a: NODE_KNEES, b: NODE_FEET, rest: 26, stiffness: 0.92 },
];

const GRAVITY = 1120;
const FIXED_DT = 1 / 120;
const MAX_BAR_ANG_VEL = 5.4; // rad/s
const MAX_AIR_ANG_VEL = 6.2; // rad/s (~1 flip/sec max)
const HIPS_TO_FEET_STAND = 52;

export class RagdollEngine {
  public pos: Vec2[] = [];
  public prev: Vec2[] = [];
  public map: GameMap;

  // Clean rigid-body state (used while alive; seamlessly hands off to Verlet on crash)
  private hipsX = 0;
  private hipsY = 0;
  public vx = 0;
  public vy = 0;
  private bodyAngle = 0; // 0 = upright, + = clockwise (frontflip facing right)
  private bodyAngVel = 0;

  // Bar pendulum state
  private barAngle = 0; // 0 = hanging straight down, + = right & up
  private barAngVel = 0;
  private barLength = 74;

  // Smooth pose interpolation (0..1)
  private tuckBlend = 0;
  private archBlend = 0;
  private crouchOffset = 0;

  public grippedBarId: string | null = null;
  public lastBarId: string | null = null;
  public barCooldownId: string | null = null;
  public barCooldownTimer = 0;

  public grounded = false;
  public coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private groundSlope = 0;
  private standingPlatformId: string | null = null;
  public elapsedTime = 0;
  public crashed = false;
  public landedClean = false;
  public goalReached = false;
  public readonly autoGrabBars = true;

  public airTime = 0;
  public airRotation = 0;
  public flipsInAir = 0;
  private hadAirStunt = false;
  public barSwingAccum = 0;
  public barGiants = 0;
  private lastBodyAngle = 0;
  private lastBarAngle = 0;
  private prevActionPressed = false;
  private pendingActionTap = false;
  private needsActionResetToGrab = false;

  public score = 0;
  public combo = 1;
  public bestCombo = 1;
  public totalFlips = 0;
  public barTransfers = 0;
  public trampolinesBounced = 0;
  public cleanLandings = 0;
  private trampolineCooldown = 0;
  public collectedStars: Set<string> = new Set();
  public collectedRings: Set<string> = new Set();
  public collectedCoins: Set<string> = new Set();
  public coinPositions: Record<string, Vec2> = {};
  public coinsCollected = 0;
  public activePasses: Set<PassId> = new Set();
  public hasDoubleCoins = false;
  public runPhase = 0;

  public camX = 0;
  public camY = 0;
  public camZoom = 1;
  public shake = 0;

  public trampolinePress: Record<string, number> = {};
  public particles: Particle[] = [];
  public shockwaves: ShockwaveRing[] = [];
  public popups: FloatingPopup[] = [];
  public trailPoints: Vec2[] = [];
  public trickFeed: TrickEvent[] = [];
  private nextTrickId = 1;

  public replayBuffer: ReplayFrame[] = [];
  private replayTick = 0;
  private replayStride = 2;
  private postEndRecordTime = 0;

  private accumulator = 0;
  private onSummaryChange?: (summary: RunSummary) => void;
  private onTrick?: (trick: TrickEvent) => void;

  constructor(
    map: GameMap,
    callbacks?: {
      onSummaryChange?: (summary: RunSummary) => void;
      onTrick?: (trick: TrickEvent) => void;
    },
    initialPasses?: PassId[],
    initialDoubleCoins = false
  ) {
    this.map = map;
    this.onSummaryChange = callbacks?.onSummaryChange;
    this.onTrick = callbacks?.onTrick;
    if (initialPasses) {
      this.activePasses = new Set(initialPasses);
    }
    this.hasDoubleCoins = initialDoubleCoins;
    this.reset(map);
  }

  public hasPass(id: PassId): boolean {
    return this.activePasses.has(id);
  }

  public setPasses(passes: PassId[]): void {
    this.activePasses = new Set(passes);
  }

  public setDoubleCoins(enabled: boolean): void {
    this.hasDoubleCoins = enabled;
  }

  public reset(newMap?: GameMap): void {
    if (newMap) {
      this.map = newMap;
    }

    this.elapsedTime = 0;
    this.standingPlatformId = null;

    const startBar = this.map.startOnBarId
      ? this.map.bars.find((b) => b.id === this.map.startOnBarId) ?? null
      : null;

    if (startBar) {
      const startPos = getMotionPos(startBar.x, startBar.y, startBar.motion, 0);
      this.barAngle = 0;
      this.barAngVel = 0;
      this.barLength = 74;
      this.hipsX = startPos.x;
      this.hipsY = startPos.y + this.barLength;
      this.vx = 0;
      this.vy = 0;
      this.bodyAngle = 0;
      this.bodyAngVel = 0;
      this.grippedBarId = startBar.id;
      this.lastBarId = startBar.id;
      this.grounded = false;
    } else {
      let spawnSurfaceY = this.map.groundY;
      for (const mat of this.map.mats) {
        if (this.map.spawn.x >= mat.x && this.map.spawn.x <= mat.x + mat.w && mat.y >= this.map.spawn.y) {
          spawnSurfaceY = Math.min(spawnSurfaceY, mat.y);
        }
      }
      for (const plat of this.map.platforms) {
        const ppos = getMotionPos(plat.x, plat.y, plat.motion, 0);
        if (this.map.spawn.x >= ppos.x && this.map.spawn.x <= ppos.x + plat.w) {
          const py = this.getPlatformTopY(plat, this.map.spawn.x, ppos);
          if (py >= this.map.spawn.y) {
            spawnSurfaceY = Math.min(spawnSurfaceY, py);
          }
        }
      }
      this.hipsX = this.map.spawn.x;
      this.hipsY = spawnSurfaceY - (HIPS_TO_FEET_STAND + 8);
      this.vx = 0;
      this.vy = 0;
      this.bodyAngle = 0;
      this.bodyAngVel = 0;
      this.barAngle = 0;
      this.barAngVel = 0;
      this.barLength = 74;
      this.grippedBarId = null;
      this.lastBarId = null;
      this.grounded = true;
    }

    this.tuckBlend = 0;
    this.archBlend = 0;
    this.crouchOffset = 0;

    this.pos = Array.from({ length: 7 }, () => ({ x: this.hipsX, y: this.hipsY }));
    this.updatePoseNodes(
      { arch: false, tuck: false, action: false, forward: false },
      startBar
    );
    this.prev = this.pos.map((p) => ({ x: p.x, y: p.y }));

    this.barCooldownId = null;
    this.barCooldownTimer = 0;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.groundSlope = 0;
    this.crashed = false;
    this.landedClean = false;
    this.goalReached = false;

    this.airTime = 0;
    this.airRotation = 0;
    this.flipsInAir = 0;
    this.hadAirStunt = false;
    this.barSwingAccum = 0;
    this.barGiants = 0;
    this.lastBodyAngle = this.bodyAngle;
    this.lastBarAngle = this.barAngle;
    this.prevActionPressed = false;
    this.pendingActionTap = false;
    this.needsActionResetToGrab = false;

    this.score = 0;
    this.combo = 1;
    this.bestCombo = 1;
    this.totalFlips = 0;
    this.barTransfers = 0;
    this.trampolinesBounced = 0;
    this.cleanLandings = 0;
    this.trampolineCooldown = 0;
    this.collectedStars = new Set();
    this.collectedRings = new Set();
    this.collectedCoins = new Set();
    this.coinPositions = {};
    if (this.map.coins) {
      for (const c of this.map.coins) {
        this.coinPositions[c.id] = { x: c.x, y: c.y };
      }
    }
    this.coinsCollected = 0;
    this.runPhase = 0;

    this.camX = this.hipsX + 120;
    this.camY = this.hipsY - 30;
    this.camZoom = 1;
    this.shake = 0;

    this.trampolinePress = {};
    this.particles = [];
    this.shockwaves = [];
    this.popups = [];
    this.trailPoints = [];
    this.trickFeed = [];
    this.replayBuffer = [];
    this.replayTick = 0;
    this.replayStride = 2;
    this.postEndRecordTime = 0;
    this.accumulator = 0;

    this.pushReplayFrame();
    this.emitSummary();
  }

  private pushReplayFrame(): void {
    this.replayBuffer.push({
      nodes: this.pos.map((p) => ({ x: p.x, y: p.y })),
      grippedBarId: this.grippedBarId,
      crashed: this.crashed,
      landedClean: this.landedClean,
      camX: this.camX,
      camY: this.camY,
      camZoom: this.camZoom,
      elapsedTime: this.elapsedTime,
      trampolinePress: { ...this.trampolinePress },
      collectedStars: Array.from(this.collectedStars),
      collectedRings: Array.from(this.collectedRings),
      collectedCoins: Array.from(this.collectedCoins),
    });

    if (this.replayBuffer.length >= 3600) {
      this.replayBuffer = this.replayBuffer.filter((_, idx) => idx % 2 === 0);
      this.replayStride = Math.min(16, this.replayStride * 2);
    }
  }

  public queueActionTap(): void {
    this.pendingActionTap = true;
  }

  private emitSummary(): void {
    this.onSummaryChange?.({
      score: this.score,
      combo: this.combo,
      bestCombo: this.bestCombo,
      flips: this.totalFlips,
      barTransfers: this.barTransfers,
      trampolinesBounced: this.trampolinesBounced,
      ringsCollected: this.collectedRings.size,
      cleanLandings: this.cleanLandings,
      starsCollected: this.collectedStars.size,
      totalStars: this.map.stars.length,
      coinsCollected: this.coinsCollected,
      landedClean: this.landedClean,
      goalReached: this.goalReached,
      crashed: this.crashed,
    });
  }

  private getMaxCombo(): number {
    return 6;
  }

  private addTrick(label: string, points: number, kind: TrickEvent['kind']): void {
    const awarded = points > 0 ? points * this.combo : 0;
    if (awarded > 0) {
      this.score += awarded;
      if (this.combo > this.bestCombo) this.bestCombo = this.combo;
    }
    const ev: TrickEvent = {
      id: this.nextTrickId++,
      label,
      points: awarded,
      kind,
      timestamp: performance.now(),
    };
    this.trickFeed = [ev, ...this.trickFeed].slice(0, 4);

    if (awarded > 0 || kind === 'crash' || kind === 'coin') {
      const color =
        kind === 'crash'
          ? '#F87171'
          : kind === 'star' || kind === 'coin'
          ? '#FBBF24'
          : kind === 'ring'
          ? '#38BDF8'
          : kind === 'landing'
          ? '#34D399'
          : '#FDBA74';
      this.popups.push({
        id: ev.id,
        x: this.hipsX,
        y: this.hipsY - 52,
        vy: -54,
        text: awarded > 0 ? `${label} +${awarded}` : label,
        color,
        life: 0.9,
        maxLife: 0.9,
      });
    }

    this.onTrick?.(ev);
    this.emitSummary();
  }

  private spawnBurst(
    x: number,
    y: number,
    color: string,
    count: number,
    speed = 160,
    shape: Particle['shape'] = 'circle'
  ): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.7) * speed;
      const life = 0.25 + Math.random() * 0.35;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        size: 2.5 + Math.random() * 3.5,
        alpha: 0.9,
        life,
        maxLife: life,
        color,
        shape,
      });
    }
  }

  private spawnShockwave(x: number, y: number, color: string, maxRadius = 82): void {
    this.shockwaves.push({
      x,
      y,
      radius: 10,
      maxRadius,
      alpha: 0.85,
      color,
      life: 0.36,
      maxLife: 0.36,
    });
  }

  private spawnGoalConfetti(x: number, y: number): void {
    const palette = ['#FBBF24', '#10B981', '#38BDF8', '#F472B6', '#A78BFA'];
    for (let i = 0; i < 36; i++) {
      const ang = -Math.PI + Math.random() * Math.PI;
      const spd = 110 + Math.random() * 210;
      const life = 0.65 + Math.random() * 0.55;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 28,
        y: y - 16,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        size: 3.5 + Math.random() * 3.5,
        alpha: 1,
        life,
        maxLife: life,
        color: palette[i % palette.length],
        shape: i % 2 === 0 ? 'diamond' : 'circle',
      });
    }
    this.spawnShockwave(x, y, '#FBBF24', 120);
    this.spawnShockwave(x, y, '#10B981', 86);
  }

  public step(frameDt: number, input: ControlInput): void {
    const clampedDt = Math.min(frameDt, 0.05);
    this.accumulator += clampedDt;

    while (this.accumulator >= FIXED_DT) {
      this.fixedStep(FIXED_DT, input);
      this.accumulator -= FIXED_DT;
    }

    this.updateParticles(clampedDt);
    this.updateCamera(clampedDt);
  }

  private fixedStep(dt: number, input: ControlInput): void {
    const prevTime = this.elapsedTime;
    this.elapsedTime += dt;

    if (this.barCooldownTimer > 0) {
      this.barCooldownTimer = Math.max(0, this.barCooldownTimer - dt);
      if (this.barCooldownTimer === 0) {
        this.barCooldownId = null;
      }
    }

    if (this.coyoteTimer > 0) {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    if (this.trampolineCooldown > 0) {
      this.trampolineCooldown = Math.max(0, this.trampolineCooldown - dt);
    }

    for (const key of Object.keys(this.trampolinePress)) {
      this.trampolinePress[key] = Math.max(0, this.trampolinePress[key] - dt * 5);
    }

    const actionJustPressed = (input.action && !this.prevActionPressed) || this.pendingActionTap;
    this.pendingActionTap = false;
    this.prevActionPressed = input.action;
    if (!input.action) {
      this.needsActionResetToGrab = false;
    }

    if (actionJustPressed && !this.grippedBarId && !this.grounded) {
      this.jumpBufferTimer = 0.13;
    }

    if (this.crashed) {
      this.stepVerletRagdoll(dt);
    } else {
      // Carry athlete seamlessly with moving platform if grounded on one
      if (this.grounded && this.standingPlatformId) {
        const standPlat = this.map.platforms.find((p) => p.id === this.standingPlatformId);
        if (standPlat?.motion) {
          const prevPlat = getMotionPos(standPlat.x, standPlat.y, standPlat.motion, prevTime);
          const curPlat = getMotionPos(standPlat.x, standPlat.y, standPlat.motion, this.elapsedTime);
          this.hipsX += curPlat.x - prevPlat.x;
          this.hipsY += curPlat.y - prevPlat.y;
        }
      }

      // Smoothly blend pose weights
      const blendRate = 12 * dt;
      const targetTuck = input.tuck ? 1 : 0;
      const targetArch = input.arch && !input.tuck ? 1 : 0;
      this.tuckBlend += (targetTuck - this.tuckBlend) * Math.min(1, blendRate);
      this.archBlend += (targetArch - this.archBlend) * Math.min(1, blendRate);

      const activeBar = this.grippedBarId
        ? this.map.bars.find((b) => b.id === this.grippedBarId) ?? null
        : null;

      if (activeBar) {
        if (actionJustPressed) {
          this.releaseBar(activeBar);
        } else {
          this.stepBarPendulum(activeBar, dt, input);
        }
      } else {
        const shouldJump = actionJustPressed || (this.grounded && this.jumpBufferTimer > 0);
        if (this.grounded || this.coyoteTimer > 0) {
          this.stepGroundMovement(dt, input, shouldJump);
        } else {
          this.stepAirMovement(dt, input);
        }

        // Rebuild pose before checking bar grab & world collisions
        const curBar = this.grippedBarId
          ? this.map.bars.find((b) => b.id === this.grippedBarId) ?? null
          : null;
        this.updatePoseNodes(input, curBar);

        const wantsGrab = this.autoGrabBars || (!this.needsActionResetToGrab && (input.action || actionJustPressed));
        if (!this.grounded && wantsGrab) {
          this.tryCatchBar(input);
        }
      }

      const finalBar = this.grippedBarId
        ? this.map.bars.find((b) => b.id === this.grippedBarId) ?? null
        : null;
      this.updatePoseNodes(input, finalBar);

      if (!finalBar && !this.crashed) {
        this.solveRigidCollisions(dt, input);
        this.updatePoseNodes(input, null);
      }

      this.checkStarPickups();
      this.checkRingPickups();
      this.checkCoinPickups(dt);
      this.trackAcrobatics();
    }

    if (this.crashed || this.goalReached) {
      this.postEndRecordTime += dt;
    }

    // Record trail & full-run replay buffer (preserve start frame 0 to finish/crash)
    this.replayTick++;
    if (this.replayTick % 2 === 0) {
      const hips = this.pos[NODE_HIPS];
      if (!this.grounded && !this.crashed) {
        this.trailPoints.push({ x: hips.x, y: hips.y });
        if (this.trailPoints.length > 26) this.trailPoints.shift();
      } else if (this.trailPoints.length > 0) {
        this.trailPoints.shift();
      }
    }

    if (this.replayTick % this.replayStride === 0 && this.postEndRecordTime <= 2.2) {
      this.pushReplayFrame();
    }
  }

  private stepBarPendulum(bar: BarObj, dt: number, input: ControlInput): void {
    // Tucking pulls center of mass closer to bar -> speeds up swing naturally
    const targetLen = input.tuck ? 60 : input.arch ? 78 : 74;
    const prevLen = this.barLength;
    this.barLength += (targetLen - this.barLength) * Math.min(1, 10 * dt);
    if (prevLen > 1 && this.barLength !== prevLen) {
      // Angular momentum conservation (L^2 * w = const, clamped gently)
      this.barAngVel *= Math.min(1.06, Math.max(0.94, prevLen / this.barLength));
    }

    // Real pendulum gravity torque
    let angAcc = -(GRAVITY / this.barLength) * Math.sin(this.barAngle);

    // Athletic swing pumping
    if (input.tuck || input.forward) {
      angAcc += 13.5;
      if (this.barAngVel > 0.25) angAcc += 4.5;
    } else if (input.arch) {
      angAcc -= 13.5;
      if (this.barAngVel < -0.25) angAcc -= 4.5;
    } else {
      // Gentle friction when idle
      angAcc -= this.barAngVel * 0.45;
    }

    this.barAngVel += angAcc * dt;
    this.barAngVel = Math.max(-MAX_BAR_ANG_VEL, Math.min(MAX_BAR_ANG_VEL, this.barAngVel));
    this.barAngle += this.barAngVel * dt;

    const barPos = getMotionPos(bar.x, bar.y, bar.motion, this.elapsedTime);

    // Update world position & linear velocity from pendulum state
    this.hipsX = barPos.x + this.barLength * Math.sin(this.barAngle);
    this.hipsY = barPos.y + this.barLength * Math.cos(this.barAngle);
    this.vx = this.barLength * this.barAngVel * Math.cos(this.barAngle);
    this.vy = -this.barLength * this.barAngVel * Math.sin(this.barAngle);
    this.bodyAngle = -this.barAngle;
    this.bodyAngVel = -this.barAngVel;

    // Track 360° Bar Giants
    let dAngle = this.barAngle - this.lastBarAngle;
    while (dAngle > Math.PI) dAngle -= Math.PI * 2;
    while (dAngle < -Math.PI) dAngle += Math.PI * 2;
    this.barSwingAccum += dAngle;
    this.lastBarAngle = this.barAngle;

    if (Math.abs(this.barSwingAccum) >= Math.PI * 1.92) {
      this.barGiants++;
      this.barSwingAccum = 0;
      this.addTrick('Bar Giant!', 160, 'bar');
      soundEngine.playFlip();
      soundEngine.haptic(12);
    }
  }

  private computeReleaseBoost(vx: number, vy: number): { vx: number; vy: number } {
    const speed = Math.hypot(vx, vy);
    if (speed < 110) {
      return { vx: vx * 0.5, vy: 45 };
    }
    const extraVy = vy < 70 ? -165 : -55;
    const extraVx = vx > 35 ? 65 : vx < -35 ? -50 : 0;
    return {
      vx: vx + extraVx,
      vy: vy + extraVy,
    };
  }

  private releaseBar(bar: BarObj): void {
    const barPos = getMotionPos(bar.x, bar.y, bar.motion, this.elapsedTime);
    const barVel = getMotionVel(bar.motion, this.elapsedTime);
    this.grippedBarId = null;
    this.barCooldownId = bar.id;
    this.barCooldownTimer = 0.52;
    this.needsActionResetToGrab = true;
    this.airTime = 0.02;
    this.airRotation = 0;
    this.flipsInAir = 0;
    this.hadAirStunt = true;
    this.lastBodyAngle = this.bodyAngle;

    const launched = this.computeReleaseBoost(this.vx, this.vy);
    this.vx = launched.vx + barVel.vx * 0.65;
    this.vy = launched.vy + barVel.vy * 0.65;
    if (Math.hypot(this.vx, this.vy) < 120) {
      this.hipsY += 12;
      this.bodyAngVel *= 0.25;
    }

    this.spawnBurst(barPos.x, barPos.y, '#F8FAFC', 10, 110);
    soundEngine.playRelease();
    soundEngine.haptic(10);
  }

  private tryCatchBar(input: ControlInput): void {
    const hands = this.pos[NODE_HANDS];
    const chest = this.pos[NODE_CHEST];
    const hips = this.pos[NODE_HIPS];
    const knees = this.pos[NODE_KNEES];
    const feet = this.pos[NODE_FEET];

    for (const bar of this.map.bars) {
      if (bar.id === this.barCooldownId && this.barCooldownTimer > 0) continue;
      const barPos = getMotionPos(bar.x, bar.y, bar.motion, this.elapsedTime);

      const distHands = Math.hypot(hands.x - barPos.x, hands.y - barPos.y);
      const distChest = Math.hypot(chest.x - barPos.x, chest.y - barPos.y);
      const distHips = Math.hypot(hips.x - barPos.x, hips.y - barPos.y);
      const distKnees = Math.hypot(knees.x - barPos.x, knees.y - barPos.y);
      const distFeet = Math.hypot(feet.x - barPos.x, feet.y - barPos.y);

      const handsLeading =
        distHands < 22 &&
        distHands < distFeet - 6 &&
        distHands <= distKnees - 2 &&
        distHands <= distHips - 2 &&
        distHands <= distChest + 4;

      if (handsLeading) {
        const dx = this.hipsX - barPos.x;
        const dy = this.hipsY - barPos.y;
        this.barLength = Math.max(58, Math.min(78, Math.hypot(dx, dy) || 74));
        this.barAngle = Math.atan2(dx, dy);
        // Convert linear flight velocity into clean tangential angular velocity
        const rawAngVel =
          (this.vx * Math.cos(this.barAngle) - this.vy * Math.sin(this.barAngle)) /
          this.barLength;
        this.barAngVel = Math.max(-MAX_BAR_ANG_VEL, Math.min(MAX_BAR_ANG_VEL, rawAngVel));

        this.hipsX = barPos.x + this.barLength * Math.sin(this.barAngle);
        this.hipsY = barPos.y + this.barLength * Math.cos(this.barAngle);
        this.bodyAngle = -this.barAngle;
        this.bodyAngVel = -this.barAngVel;

        this.grippedBarId = bar.id;
        this.grounded = false;
        this.standingPlatformId = null;
        this.barSwingAccum = 0;
        this.barGiants = 0;
        this.lastBarAngle = this.barAngle;

        if (this.lastBarId && this.lastBarId !== bar.id) {
          this.barTransfers++;
          this.combo = Math.min(this.getMaxCombo(), this.combo + 1);
          this.addTrick('Bar Transfer!', 220, 'bar');
        } else if (this.flipsInAir > 0) {
          this.combo = Math.min(this.getMaxCombo(), this.combo + 1);
          this.addTrick('Flip Catch!', 180, 'bar');
        }

        this.lastBarId = bar.id;
        this.airTime = 0;
        this.airRotation = 0;
        this.flipsInAir = 0;
        this.hadAirStunt = false;
        this.shake = Math.max(this.shake, 4);
        this.spawnBurst(barPos.x, barPos.y, '#F8FAFC', 14, 140);
        if (this.barTransfers > 0 || this.combo > 1) {
          this.spawnShockwave(barPos.x, barPos.y, '#38BDF8', 68);
        }
        soundEngine.playGrab();
        soundEngine.haptic(14);
        void input;
        break;
      }
    }
  }

  private stepGroundMovement(dt: number, input: ControlInput, actionJustPressed: boolean): void {
    const accel = 2200;
    if (input.forward) {
      const targetVx = 360;
      const diff = targetVx - this.vx;
      this.vx += Math.sign(diff) * Math.min(Math.abs(diff), accel * dt);
      this.runPhase += dt * 13;
    } else if (input.arch) {
      const targetVx = -220;
      const diff = targetVx - this.vx;
      this.vx += Math.sign(diff) * Math.min(Math.abs(diff), accel * dt);
      this.runPhase -= dt * 10;
    } else {
      // Smooth stopping friction
      const stopRate = 1800 * dt;
      if (Math.abs(this.vx) <= stopRate) {
        this.vx = 0;
      } else {
        this.vx -= Math.sign(this.vx) * stopRate;
      }
    }

    // Crouch / landing absorption spring
    const targetCrouch = input.tuck ? 14 : 0;
    this.crouchOffset += (targetCrouch - this.crouchOffset) * Math.min(1, 14 * dt);

    // Lean slightly in run direction and smoothly return upright
    const targetBodyAngle = input.forward ? 0.14 : input.arch ? -0.14 : 0;
    this.bodyAngle += (targetBodyAngle - this.bodyAngle) * Math.min(1, 14 * dt);
    this.bodyAngVel = 0;

    // Integrate linear motion
    this.hipsX += this.vx * dt;
    this.vy += GRAVITY * dt;
    this.hipsY += this.vy * dt;

    // Jump!
    if (actionJustPressed) {
      const slopeBoost = this.groundSlope < 0 ? Math.max(-220, this.vx * this.groundSlope * 0.55) : 0;
      let platVx = 0;
      let platVy = 0;
      if (this.standingPlatformId) {
        const standPlat = this.map.platforms.find((p) => p.id === this.standingPlatformId);
        if (standPlat?.motion) {
          const pv = getMotionVel(standPlat.motion, this.elapsedTime);
          platVx = pv.vx * 0.55;
          platVy = Math.min(0, pv.vy * 0.45);
        }
      }
      const wasRampJump = this.groundSlope < 0 && this.vx > 140;
      this.grounded = false;
      this.standingPlatformId = null;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.groundSlope = 0;
      this.airTime = 0.02;
      this.airRotation = 0;
      this.flipsInAir = 0;
      this.hadAirStunt = wasRampJump;
      this.lastBodyAngle = this.bodyAngle;
      this.crouchOffset = 0;

      // Preserve upward ramp launch if jumping off a ramp
      this.vy = slopeBoost - 605 + platVy;
      this.vx += platVx;
      if (input.forward) {
        this.vx = Math.max(this.vx, 235) + 45;
      } else if (input.arch) {
        this.vx = Math.min(this.vx, -120) - 35;
      }

      this.spawnBurst(this.pos[NODE_FEET].x, this.pos[NODE_FEET].y, '#CBD5E1', 8, 95);
      soundEngine.playJump();
      soundEngine.haptic(10);
    }
  }

  private stepAirMovement(dt: number, input: ControlInput): void {
    // Pure clean parabolic flight
    this.vy += GRAVITY * dt;
    this.hipsX += this.vx * dt;
    this.hipsY += this.vy * dt;
    this.crouchOffset += (0 - this.crouchOffset) * Math.min(1, 10 * dt);

    // Subtle mid-air horizontal control so players can line up bars and mats
    if (input.forward) {
      this.vx += 240 * dt;
    } else if (input.arch && !input.tuck) {
      this.vx -= 180 * dt;
    }
    this.vx = Math.max(-620, Math.min(720, this.vx));

    // Smooth, predictable angular velocity control
    let targetAngVel = this.bodyAngVel;
    let responsiveness = 2.0;

    if (input.tuck) {
      const dir = this.bodyAngVel < -0.9 ? -1 : 1;
      targetAngVel = dir * 5.6;
      responsiveness = 9.5;
    } else if (input.arch) {
      targetAngVel = -4.6;
      responsiveness = 8.5;
    } else if (input.forward) {
      targetAngVel = 3.0;
      responsiveness = 6.0;
    } else {
      // Gentle stabilization when hands off controls
      targetAngVel = 0;
      responsiveness = 2.2;
    }

    this.bodyAngVel += (targetAngVel - this.bodyAngVel) * Math.min(1, responsiveness * dt);
    this.bodyAngVel = Math.max(-MAX_AIR_ANG_VEL, Math.min(MAX_AIR_ANG_VEL, this.bodyAngVel));
    this.bodyAngle += this.bodyAngVel * dt;
  }

  private updatePoseNodes(input: ControlInput, activeBar: BarObj | null): void {
    const upX = Math.sin(this.bodyAngle);
    const upY = -Math.cos(this.bodyAngle);
    const fwdX = Math.cos(this.bodyAngle);
    const fwdY = Math.sin(this.bodyAngle);

    const hx = this.hipsX;
    const hy = this.hipsY;

    const chestX = hx + upX * 33;
    const chestY = hy + upY * 33;

    const headX = chestX + upX * 21 + fwdX * (this.tuckBlend * 4 - this.archBlend * 4);
    const headY = chestY + upY * 21 + fwdY * (this.tuckBlend * 4 - this.archBlend * 4);

    // Leg targets (neutral vs tuck vs arch) + subtle stride when running
    const crouchDrop = this.grounded ? this.crouchOffset : 0;
    const legLen = Math.max(32, HIPS_TO_FEET_STAND - crouchDrop);
    const runSpeedRatio = this.grounded ? Math.min(1, Math.abs(this.vx) / 260) : 0;
    const stride = runSpeedRatio * Math.sin(this.runPhase);
    const strideLift = runSpeedRatio * Math.max(0, -Math.cos(this.runPhase)) * 7;
    const neutKneeX = hx - upX * (legLen * 0.5) + fwdX * (3 + crouchDrop * 0.45 + stride * 11);
    const neutKneeY = hy - upY * (legLen * 0.5) + fwdY * (3 + crouchDrop * 0.45 + stride * 11);
    const neutFootX = hx - upX * (legLen - strideLift) + fwdX * (stride * 13);
    const neutFootY = hy - upY * (legLen - strideLift) + fwdY * (stride * 13);

    const tuckKneeX = hx + upX * 14 + fwdX * 19;
    const tuckKneeY = hy + upY * 14 + fwdY * 19;
    const tuckFootX = hx - upX * 6 + fwdX * 14;
    const tuckFootY = hy - upY * 6 + fwdY * 14;

    const archKneeX = hx - upX * 24 - fwdX * 10;
    const archKneeY = hy - upY * 24 - fwdY * 10;
    const archFootX = archKneeX - upX * 22 - fwdX * 12;
    const archFootY = archKneeY - upY * 22 - fwdY * 12;

    const wRest = Math.max(0, 1 - this.tuckBlend - this.archBlend);
    const kneeX = neutKneeX * wRest + tuckKneeX * this.tuckBlend + archKneeX * this.archBlend;
    const kneeY = neutKneeY * wRest + tuckKneeY * this.tuckBlend + archKneeY * this.archBlend;
    const footX = neutFootX * wRest + tuckFootX * this.tuckBlend + archFootX * this.archBlend;
    const footY = neutFootY * wRest + tuckFootY * this.tuckBlend + archFootY * this.archBlend;

    // Hands & elbows
    let handX = chestX + upX * 14 + fwdX * 15;
    let handY = chestY + upY * 14 + fwdY * 15;

    let nearestBarPos: Vec2 | null = null;
    if (!activeBar && !this.grounded && !input.tuck && !input.arch && (this.autoGrabBars || (input.action && !this.needsActionResetToGrab))) {
      let bestDist = 110;
      for (const bar of this.map.bars) {
        if (bar.id === this.barCooldownId && this.barCooldownTimer > 0) continue;
        const barPos = getMotionPos(bar.x, bar.y, bar.motion, this.elapsedTime);
        const relX = barPos.x - chestX;
        const relY = barPos.y - chestY;
        const d = Math.hypot(relX, relY);
        if (d < bestDist) {
          const invD = 1 / (d || 1);
          const dotUp = (relX * upX + relY * upY) * invD;
          const dotFwd = (relX * fwdX + relY * fwdY) * invD;
          // Only reach arms toward bars in the overhead/forward shoulder arc, never down toward hips/feet
          if (dotUp >= -0.15 || (dotFwd >= 0.45 && dotUp >= -0.35)) {
            bestDist = d;
            nearestBarPos = barPos;
          }
        }
      }
    }

    if (activeBar) {
      const activePos = getMotionPos(activeBar.x, activeBar.y, activeBar.motion, this.elapsedTime);
      handX = activePos.x;
      handY = activePos.y;
    } else if (this.grounded) {
      handX = chestX - upX * 14 + fwdX * 14;
      handY = chestY - upY * 14 + fwdY * 14;
    } else if (nearestBarPos) {
      // Automatically reach arms toward approaching bar
      const dx = nearestBarPos.x - chestX;
      const dy = nearestBarPos.y - chestY;
      const d = Math.hypot(dx, dy) || 1;
      const reach = Math.min(38, d);
      handX = chestX + (dx / d) * reach;
      handY = chestY + (dy / d) * reach;
    } else {
      const tuckHandX = kneeX + fwdX * 4;
      const tuckHandY = kneeY + fwdY * 4;
      const archHandX = chestX + upX * 26 - fwdX * 14;
      const archHandY = chestY + upY * 26 - fwdY * 14;
      const neutHandX = chestX + upX * 15 + fwdX * 15;
      const neutHandY = chestY + upY * 15 + fwdY * 15;

      handX = neutHandX * wRest + tuckHandX * this.tuckBlend + archHandX * this.archBlend;
      handY = neutHandY * wRest + tuckHandY * this.tuckBlend + archHandY * this.archBlend;
    }

    const elbowX = (chestX + handX) * 0.5 + fwdX * (activeBar ? 2 : 5);
    const elbowY = (chestY + handY) * 0.5 + fwdY * (activeBar ? 2 : 5);

    this.pos[NODE_HEAD] = { x: headX, y: headY };
    this.pos[NODE_CHEST] = { x: chestX, y: chestY };
    this.pos[NODE_HIPS] = { x: hx, y: hy };
    this.pos[NODE_HANDS] = { x: handX, y: handY };
    this.pos[NODE_ELBOWS] = { x: elbowX, y: elbowY };
    this.pos[NODE_KNEES] = { x: kneeX, y: kneeY };
    this.pos[NODE_FEET] = { x: footX, y: footY };
  }

  private getPlatformTopY(p: PlatformObj, x: number, basePos?: Vec2): number {
    const px = basePos ? basePos.x : p.x;
    const py = basePos ? basePos.y : p.y;
    const t = Math.max(0, Math.min(1, (x - px) / p.w));
    if (p.type === 'ramp-up') {
      return py + p.h * (1 - t);
    }
    if (p.type === 'ramp-down') {
      return py + p.h * t;
    }
    return py;
  }

  private solveRigidCollisions(dt: number, input: ControlInput): void {
    // Keep within horizontal world bounds
    if (this.hipsX < 48) {
      this.hipsX = 48;
      if (this.vx < 0) this.vx *= -0.25;
    } else if (this.hipsX > this.map.worldWidth - 48) {
      this.hipsX = this.map.worldWidth - 48;
      if (this.vx > 0) this.vx *= -0.25;
    }

    const feet = this.pos[NODE_FEET];
    const head = this.pos[NODE_HEAD];
    const chest = this.pos[NODE_CHEST];

    // 1. Check Trampoline bounce first (any body part — including horizontal falls — triggers a live bounce!)
    for (const tramp of this.map.trampolines) {
      const tpos = getMotionPos(tramp.x, tramp.y, tramp.motion, this.elapsedTime);
      let hitTramp = false;
      let maxPenetration = 0;
      let lowestNodeY = -Infinity;

      for (let i = 0; i < this.pos.length; i++) {
        const p = this.pos[i];
        const r = NODE_RADII[i];
        lowestNodeY = Math.max(lowestNodeY, p.y + r);
        if (
          p.x + r >= tpos.x - 10 &&
          p.x - r <= tpos.x + tramp.w + 10 &&
          p.y + r >= tpos.y - 2 &&
          p.y - r <= tpos.y + 38
        ) {
          hitTramp = true;
          maxPenetration = Math.max(maxPenetration, p.y + r - tpos.y);
        }
      }

      if (hitTramp && this.trampolineCooldown <= 0 && (this.vy >= -120 || this.grounded)) {
        this.trampolinePress[tramp.id] = 1;
        this.trampolineCooldown = 0.14;
        this.grounded = false;
        this.standingPlatformId = null;
        this.coyoteTimer = 0;
        this.airTime = Math.max(this.airTime, 0.06);
        this.hadAirStunt = true;

        const lift = Math.max(maxPenetration + 10, lowestNodeY - tpos.y + 8);
        this.hipsY -= Math.max(6, lift);
        this.vy = -tramp.power;

        const normAng = this.normalizeAngle(this.bodyAngle);
        const wasHorizontal = Math.abs(normAng) > 0.72;
        if (wasHorizontal && !input.tuck && !input.arch) {
          // Cushion horizontal belly/back bounce and pop athlete gently upright
          this.bodyAngle = normAng * 0.6;
          this.bodyAngVel = -normAng * 3.6;
        }

        this.trampolinesBounced++;
        this.shake = Math.max(this.shake, 5);
        this.spawnBurst(this.hipsX, tpos.y, '#38BDF8', 14, 170);
        this.spawnShockwave(this.hipsX, tpos.y, '#38BDF8', 74);
        this.addTrick(
          wasHorizontal ? 'Body Bounce!' : 'Trampoline!',
          wasHorizontal ? 110 : 80,
          'boost'
        );
        soundEngine.playTrampoline();
        soundEngine.haptic(18);
        return;
      }
    }

    // 2. Find highest supporting surface beneath gymnast
    const standDist = Math.max(32, HIPS_TO_FEET_STAND - this.crouchOffset) + 8; // +8 shoe radius
    const prevFeetBottomY = this.hipsY + standDist;

    let surfaceY = this.map.groundY;
    let onMat = false;
    let onGoalMat = false;
    let matchedSlope = 0;
    let matchedPlatId: string | null = null;

    for (const mat of this.map.mats) {
      if (this.hipsX >= mat.x - 6 && this.hipsX <= mat.x + mat.w + 6) {
        if (prevFeetBottomY <= mat.y + 22 && mat.y < surfaceY) {
          surfaceY = mat.y;
          onMat = true;
          onGoalMat = Boolean(mat.isGoal);
          matchedSlope = 0;
          matchedPlatId = null;
        }
      }
    }

    for (const plat of this.map.platforms) {
      const ppos = getMotionPos(plat.x, plat.y, plat.motion, this.elapsedTime);
      if (this.hipsX + 12 > ppos.x && this.hipsX - 12 < ppos.x + plat.w) {
        const topY = this.getPlatformTopY(plat, this.hipsX, ppos);
        if (!plat.type.startsWith('ramp') && this.hipsY < ppos.y + plat.h) {
          const penTop = prevFeetBottomY - topY;
          const penLeft = this.hipsX + 12 - ppos.x;
          const penRight = ppos.x + plat.w - (this.hipsX - 12);
          const minSidePen = Math.min(penLeft, penRight);

          // Parkour Ledge Vault: smoothly climb onto box/rooftop lip if jumping just short
          if (
            !this.grounded &&
            input.forward &&
            penLeft < 26 &&
            penTop > 18 &&
            penTop <= 48 &&
            this.vx >= 40
          ) {
            this.hipsX = ppos.x + 16;
            this.hipsY = topY - standDist;
            this.vy = 0;
            this.vx = Math.max(this.vx, 240);
            this.bodyAngle = this.normalizeAngle(this.bodyAngle) * 0.2;
            this.bodyAngVel = 0;
            this.grounded = true;
            this.coyoteTimer = 0.14;
            this.airTime = 0;
            this.hadAirStunt = false;
            this.spawnBurst(ppos.x, topY, '#F8FAFC', 9, 105);
            this.addTrick('Ledge Vault!', 70, 'boost');
            soundEngine.playJump();
            soundEngine.haptic(12);
            surfaceY = Math.min(surfaceY, topY);
            onMat = false;
            onGoalMat = false;
            matchedSlope = 0;
            matchedPlatId = plat.id;
            continue;
          }

          // Side wall only blocks horizontally when entered from the side (minSidePen < penTop)
          if (penTop > 22 && minSidePen < penTop) {
            if (penLeft < penRight) {
              this.hipsX = ppos.x - 12;
              if (this.vx > 0) this.vx = 0;
            } else {
              this.hipsX = ppos.x + plat.w + 12;
              if (this.vx < 0) this.vx = 0;
            }
            continue;
          }
        }
        if (prevFeetBottomY <= topY + 28 && topY < surfaceY) {
          surfaceY = topY;
          onMat = false;
          onGoalMat = false;
          matchedPlatId = plat.id;
          if (plat.type.startsWith('ramp') && this.hipsX >= ppos.x && this.hipsX <= ppos.x + plat.w) {
            matchedSlope = plat.type === 'ramp-up' ? -plat.h / plat.w : plat.h / plat.w;
          } else {
            matchedSlope = 0;
          }
        }
      }
    }

    // 3. Lava & Void floor hazards: touching open magma or falling into void abyss wipes out!
    const onLavaFloor =
      this.map.theme === 'lava' && !onMat && matchedPlatId === null && surfaceY >= this.map.groundY;
    const onVoidAbyss =
      this.map.theme === 'void' && !onMat && matchedPlatId === null && surfaceY >= this.map.groundY;
    const lowestAnyNodeY = Math.max(feet.y + 8, head.y + 11, chest.y + 10, this.hipsY + 11);
    if (onLavaFloor && lowestAnyNodeY >= this.map.groundY - 2) {
      this.spawnBurst(this.hipsX, this.map.groundY - 4, '#F97316', 24, 240);
      this.spawnBurst(this.hipsX, this.map.groundY - 2, '#FACC15', 14, 180);
      this.spawnShockwave(this.hipsX, this.map.groundY - 2, '#F97316', 92);
      this.triggerCrash(this.hipsX, this.map.groundY - 2, 'Lava Wipeout!');
      return;
    }
    if (onVoidAbyss && lowestAnyNodeY >= this.map.groundY + 14) {
      this.spawnBurst(this.hipsX, this.map.groundY, '#A855F7', 22, 220, 'diamond');
      this.spawnBurst(this.hipsX, this.map.groundY + 4, '#22D3EE', 14, 180, 'diamond');
      this.spawnShockwave(this.hipsX, this.map.groundY + 4, '#A855F7', 96);
      this.triggerCrash(this.hipsX, this.map.groundY + 4, 'Void Fall!');
      return;
    }

    // 4. Check head/chest hard impact if upside down
    const lowestBodyY = Math.max(head.y + 11, chest.y + 10);
    if (!this.grounded && !onVoidAbyss && lowestBodyY >= surfaceY && this.vy > 180) {
      const normalizedAngle = this.normalizeAngle(this.bodyAngle);
      const maxAllowed = onMat ? 1.25 : 1.05;
      if (Math.abs(normalizedAngle) > maxAllowed && lowestBodyY > feet.y - 6) {
        this.triggerCrash(this.hipsX, surfaceY);
        return;
      }
    }

    // 5. Feet / Ground contact (allow sticking to ramp slope while grounded)
    const feetBottomY = this.hipsY + standDist;
    const rampStickMargin = this.grounded && matchedSlope !== 0 ? 14 : 0;

    if (
      !onVoidAbyss &&
      feetBottomY + rampStickMargin >= surfaceY &&
      (this.vy >= -20 || (this.grounded && matchedSlope !== 0))
    ) {
      this.hipsY = surfaceY - standDist;

      if (!this.grounded && this.airTime > 0.25) {
        const signedNormAngle = this.normalizeAngle(this.bodyAngle);
        const absNormAngle = Math.abs(signedNormAngle);
        const maxAllowedAngle = onMat ? 1.25 : 1.05;

        if (absNormAngle <= maxAllowedAngle) {
          const rem = Math.abs(this.airRotation) - this.flipsInAir * Math.PI * 1.85;
          if (rem > Math.PI * 1.45) {
            this.flipsInAir++;
            this.totalFlips++;
            this.hadAirStunt = true;
            this.addTrick(
              this.getFlipName(this.flipsInAir, this.airRotation < 0),
              150 * this.flipsInAir,
              'flip'
            );
          }

          const isStuntLanding = this.flipsInAir > 0 || this.hadAirStunt;
          this.crouchOffset = Math.min(12, Math.max(4, this.vy * 0.015));
          this.bodyAngle = signedNormAngle * 0.35;
          this.bodyAngVel = 0;
          this.vy = 0;

          if (onGoalMat && !this.goalReached) {
            this.goalReached = true;
            this.landedClean = true;
            this.cleanLandings++;
            this.combo = Math.min(this.getMaxCombo(), this.combo + 1);
            this.shake = Math.max(this.shake, 5);
            this.spawnGoalConfetti(this.hipsX, surfaceY);
            if (this.map.isBonusStage) {
              this.addTrick('Bonus Cleared!', 1000, 'landing');
              soundEngine.playBonusClear();
            } else {
              this.addTrick('Finish Landed!', 400, 'landing');
              soundEngine.playLandClean();
            }
            soundEngine.haptic(20);
          } else if (isStuntLanding) {
            this.landedClean = true;
            this.cleanLandings++;
            this.shake = Math.max(this.shake, 4);
            this.spawnBurst(this.hipsX, surfaceY, '#10B981', 16, 150);
            this.spawnShockwave(this.hipsX, surfaceY, '#10B981', 72);
            this.addTrick('Clean Landing!', onMat ? 200 : 140, 'landing');
            soundEngine.playLandClean();
            soundEngine.haptic(20);
          } else {
            // Plain flat-ground hop: soft landing without awarding trick points
            this.spawnBurst(this.hipsX, surfaceY, '#CBD5E1', 6, 75);
            soundEngine.playSoftLand();
          }
        } else {
          this.triggerCrash(this.hipsX, surfaceY);
          return;
        }
      } else {
        this.bodyAngle = this.normalizeAngle(this.bodyAngle) * 0.25;
        this.bodyAngVel = 0;
        this.vy = 0;
        if (onGoalMat && !this.goalReached) {
          this.goalReached = true;
          this.landedClean = true;
          this.cleanLandings++;
          this.spawnGoalConfetti(this.hipsX, surfaceY);
          if (this.map.isBonusStage) {
            this.addTrick('Bonus Cleared!', 900, 'landing');
            soundEngine.playBonusClear();
          } else {
            this.addTrick('Finish Cleared!', 300, 'landing');
            soundEngine.playLandClean();
          }
          soundEngine.haptic(20);
        }
      }

      this.grounded = true;
      this.coyoteTimer = 0.14;
      this.groundSlope = matchedSlope;
      this.standingPlatformId = matchedPlatId;
      this.airTime = 0;
      this.airRotation = 0;
      this.flipsInAir = 0;
      this.hadAirStunt = false;
    } else {
      if (this.grounded) {
        // Cresting off an upward ramp launches smoothly into the air!
        if (this.groundSlope < 0 && this.vx > 80) {
          this.vy = this.vx * this.groundSlope;
          this.hadAirStunt = true;
        }
        this.grounded = false;
        this.groundSlope = 0;
        this.standingPlatformId = null;
        this.lastBodyAngle = this.bodyAngle;
      }
      this.airTime += dt;
    }
    void input;
  }

  private normalizeAngle(a: number): number {
    let res = a;
    while (res > Math.PI) res -= Math.PI * 2;
    while (res < -Math.PI) res += Math.PI * 2;
    return res;
  }

  private triggerCrash(x: number, y: number, label = 'Wipeout!'): void {
    if (this.crashed) return;
    this.crashed = true;
    this.grippedBarId = null;
    this.grounded = false;
    this.combo = 1;
    this.shake = 10;

    // Seed Verlet ragdoll velocities seamlessly from current rigid-body flight
    for (let i = 0; i < this.pos.length; i++) {
      const rx = this.pos[i].x - this.hipsX;
      const ry = this.pos[i].y - this.hipsY;
      const pvx = this.vx - ry * this.bodyAngVel;
      const pvy = this.vy + rx * this.bodyAngVel;
      this.prev[i] = {
        x: this.pos[i].x - pvx * FIXED_DT,
        y: this.pos[i].y - pvy * FIXED_DT,
      };
    }

    this.spawnBurst(x, y, '#EF4444', 18, 190);
    this.addTrick(label, 0, 'crash');
    soundEngine.playCrash();
    soundEngine.haptic(35);
  }

  private stepVerletRagdoll(dt: number): void {
    // True floppy ragdoll simulation after crash
    for (let i = 0; i < this.pos.length; i++) {
      const p = this.pos[i];
      const o = this.prev[i];
      const dvx = (p.x - o.x) * 0.996;
      const dvy = (p.y - o.y) * 0.996;
      o.x = p.x;
      o.y = p.y;
      p.x += dvx;
      p.y += dvy + GRAVITY * dt * dt;
    }

    for (let iter = 0; iter < 8; iter++) {
      for (const bone of BONES) {
        const a = this.pos[bone.a];
        const b = this.pos[bone.b];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.0001;
        const diff = ((dist - bone.rest) / dist) * bone.stiffness;
        a.x += dx * 0.5 * diff;
        a.y += dy * 0.5 * diff;
        b.x -= dx * 0.5 * diff;
        b.y -= dy * 0.5 * diff;
      }
    }

    for (let i = 0; i < this.pos.length; i++) {
      const p = this.pos[i];
      const o = this.prev[i];
      const r = NODE_RADII[i];

      if (p.x < 40) {
        p.x = 40;
        o.x = p.x + (p.x - o.x) * 0.3;
      } else if (p.x > this.map.worldWidth - 40) {
        p.x = this.map.worldWidth - 40;
        o.x = p.x + (p.x - o.x) * 0.3;
      }

      for (const tramp of this.map.trampolines) {
        if (p.x + r > tramp.x && p.x - r < tramp.x + tramp.w && p.y + r > tramp.y && p.y - r < tramp.y + 24) {
          p.y = tramp.y - r;
          o.y = p.y + tramp.power * 0.45 * dt;
          this.trampolinePress[tramp.id] = 1;
        }
      }

      for (const mat of this.map.mats) {
        if (p.x + r > mat.x && p.x - r < mat.x + mat.w && p.y + r > mat.y && p.y - r < mat.y + mat.h) {
          p.y = mat.y - r;
          o.y = p.y + (p.y - o.y) * 0.1;
          o.x = p.x - (p.x - o.x) * 0.95;
        }
      }

      for (const plat of this.map.platforms) {
        if (p.x + r > plat.x && p.x - r < plat.x + plat.w) {
          const sy = this.getPlatformTopY(plat, p.x);
          if (p.y + r > sy && p.y - r < plat.y + plat.h) {
            const penTop = p.y + r - sy;
            const penLeft = p.x + r - plat.x;
            const penRight = plat.x + plat.w - (p.x - r);
            if (penTop <= Math.min(penLeft, penRight) + 10 || plat.type.startsWith('ramp')) {
              p.y = sy - r;
              o.y = p.y + (p.y - o.y) * 0.15;
              o.x = p.x - (p.x - o.x) * 0.96;
            } else if (penLeft < penRight) {
              p.x = plat.x - r;
              o.x = p.x + (p.x - o.x) * 0.3;
            } else {
              p.x = plat.x + plat.w + r;
              o.x = p.x + (p.x - o.x) * 0.3;
            }
          }
        }
      }

      if (p.y + r > this.map.groundY) {
        if (this.map.theme === 'lava') {
          // Magma is molten liquid — athlete splashes and sinks beneath the surface
          const vxStep = (p.x - o.x) * 0.965;
          const vyStep = (p.y - o.y) * 0.965;
          o.x = p.x - vxStep;
          o.y = p.y - vyStep + 0.65 * GRAVITY * dt * dt;
          if (Math.abs(p.y - this.map.groundY) < 22 && Math.random() < 0.04) {
            this.spawnBurst(p.x, this.map.groundY - 2, '#F97316', 2, 105);
          }
          if (p.y > this.map.groundY + 115) {
            p.y = this.map.groundY + 115;
            o.y = p.y;
          }
        } else if (this.map.theme === 'void') {
          // Abyssal void — ragdoll drifts deep into cosmic mist
          const vxStep = (p.x - o.x) * 0.98;
          const vyStep = (p.y - o.y) * 0.98;
          o.x = p.x - vxStep;
          o.y = p.y - vyStep + 0.45 * GRAVITY * dt * dt;
          if (Math.abs(p.y - this.map.groundY) < 28 && Math.random() < 0.04) {
            this.spawnBurst(p.x, this.map.groundY, '#A855F7', 2, 110, 'diamond');
          }
          if (p.y > this.map.groundY + 185) {
            p.y = this.map.groundY + 185;
            o.y = p.y;
          }
        } else {
          p.y = this.map.groundY - r;
          o.y = p.y + (p.y - o.y) * 0.18;
          o.x = p.x - (p.x - o.x) * 0.96;
        }
      }
    }

    this.hipsX = this.pos[NODE_HIPS].x;
    this.hipsY = this.pos[NODE_HIPS].y;
    this.vx = (this.pos[NODE_HIPS].x - this.prev[NODE_HIPS].x) / dt;
    this.vy = (this.pos[NODE_HIPS].y - this.prev[NODE_HIPS].y) / dt;
  }

  private checkStarPickups(): void {
    if (this.crashed || this.map.stars.length === 0) return;
    const hips = this.pos[NODE_HIPS];
    const chest = this.pos[NODE_CHEST];
    const feet = this.pos[NODE_FEET];
    const radius = 42;

    for (const star of this.map.stars) {
      if (this.collectedStars.has(star.id)) continue;
      const d1 = Math.hypot(hips.x - star.x, hips.y - star.y);
      const d2 = Math.hypot(chest.x - star.x, chest.y - star.y);
      const d3 = Math.hypot(feet.x - star.x, feet.y - star.y);
      if (Math.min(d1, d2, d3) < radius) {
        this.collectedStars.add(star.id);
        if (!this.grounded) {
          this.hadAirStunt = true;
        }
        this.spawnBurst(star.x, star.y, '#FBBF24', 18, 175, 'diamond');
        this.addTrick('Star! ★', 150, 'star');
        soundEngine.playStar();
        soundEngine.haptic(15);
      }
    }
  }

  private checkRingPickups(): void {
    if (this.crashed || !this.map.rings || this.map.rings.length === 0) return;
    const hips = this.pos[NODE_HIPS];
    const chest = this.pos[NODE_CHEST];
    const radius = 46;

    for (const ring of this.map.rings) {
      if (this.collectedRings.has(ring.id)) continue;
      const rpos = getMotionPos(ring.x, ring.y, ring.motion, this.elapsedTime);
      const d1 = Math.hypot(hips.x - rpos.x, hips.y - rpos.y);
      const d2 = Math.hypot(chest.x - rpos.x, chest.y - rpos.y);
      if (Math.min(d1, d2) < radius) {
        this.collectedRings.add(ring.id);
        this.hadAirStunt = true;
        if (!this.grippedBarId) {
          this.vx = Math.min(720, Math.max(this.vx, 220) + (ring.vxBoost ?? 180));
          this.vy = Math.min(this.vy, 120) + (ring.vyBoost ?? -180);
        }
        this.combo = Math.min(this.getMaxCombo(), this.combo + 1);
        this.shake = Math.max(this.shake, 4);
        this.spawnBurst(rpos.x, rpos.y, '#38BDF8', 20, 210);
        this.spawnShockwave(rpos.x, rpos.y, '#FBBF24', 86);
        this.addTrick('Boost Ring!', 120, 'ring');
        soundEngine.playRingBoost();
        soundEngine.haptic(16);
      }
    }
  }

  private checkCoinPickups(dt: number): void {
    void dt;
    if (this.crashed || !this.map.coins || this.map.coins.length === 0) return;
    const hips = this.pos[NODE_HIPS];
    const chest = this.pos[NODE_CHEST];
    const feet = this.pos[NODE_FEET];
    const pickupRadius = 36;
    const doubleCoins = this.hasDoubleCoins;

    for (const coin of this.map.coins) {
      if (this.collectedCoins.has(coin.id)) continue;
      const cpos = this.coinPositions[coin.id] ?? { x: coin.x, y: coin.y };
      const d1 = Math.hypot(hips.x - cpos.x, hips.y - cpos.y);
      const d2 = Math.hypot(chest.x - cpos.x, chest.y - cpos.y);
      const d3 = Math.hypot(feet.x - cpos.x, feet.y - cpos.y);
      if (Math.min(d1, d2, d3) < pickupRadius) {
        this.collectedCoins.add(coin.id);
        const gain = (coin.value ?? 1) * (doubleCoins ? 2 : 1);
        this.coinsCollected += gain;
        this.spawnBurst(cpos.x, cpos.y, '#FCD34D', 10, 130);
        this.addTrick(`+${gain} Coin${gain > 1 ? 's' : ''}`, 40, 'coin');
        soundEngine.playCoin();
        soundEngine.haptic(8);
      }
    }
  }

  public getProgressRatio(): number {
    const goalMat = this.map.mats.find((m) => m.isGoal);
    const startX = this.map.spawn.x;
    const endX = goalMat ? goalMat.x + goalMat.w * 0.25 : this.map.worldWidth - 200;
    if (endX <= startX) return 1;
    return Math.max(0, Math.min(1, (this.hipsX - startX) / (endX - startX)));
  }

  public getReleaseTrajectory(): Vec2[] | null {
    if (!this.grippedBarId || this.crashed) return null;
    if (Math.hypot(this.vx, this.vy) < 110) return null;

    const launched = this.computeReleaseBoost(this.vx, this.vy);
    const pts: Vec2[] = [];
    for (let step = 1; step <= 8; step++) {
      const t = step * 0.08;
      pts.push({
        x: this.hipsX + launched.vx * t,
        y: this.hipsY + launched.vy * t + 0.5 * GRAVITY * t * t,
      });
    }
    return pts;
  }

  public getLandingForecast(): { x: number; y: number; isCleanAngle: boolean } | null {
    if (this.grounded || this.grippedBarId || this.crashed || this.vy < 40) return null;

    let surfaceY = this.map.groundY;
    let safeSurface = this.map.theme !== 'lava' && this.map.theme !== 'void';
    for (const mat of this.map.mats) {
      if (this.hipsX >= mat.x && this.hipsX <= mat.x + mat.w && mat.y >= this.hipsY) {
        if (mat.y <= surfaceY) {
          surfaceY = mat.y;
          safeSurface = true;
        }
      }
    }
    for (const plat of this.map.platforms) {
      const ppos = getMotionPos(plat.x, plat.y, plat.motion, this.elapsedTime);
      if (this.hipsX >= ppos.x && this.hipsX <= ppos.x + plat.w) {
        const py = this.getPlatformTopY(plat, this.hipsX, ppos);
        if (py >= this.hipsY && py <= surfaceY) {
          surfaceY = py;
          safeSurface = true;
        }
      }
    }
    for (const tramp of this.map.trampolines) {
      const tpos = getMotionPos(tramp.x, tramp.y, tramp.motion, this.elapsedTime);
      if (this.hipsX >= tpos.x && this.hipsX <= tpos.x + tramp.w && tpos.y >= this.hipsY) {
        if (tpos.y <= surfaceY) {
          surfaceY = tpos.y;
          safeSurface = true;
        }
      }
    }

    const dist = surfaceY - this.hipsY;
    if (dist > 340 || dist < 10) return null;

    return {
      x: this.hipsX,
      y: surfaceY,
      isCleanAngle: safeSurface && Math.abs(this.normalizeAngle(this.bodyAngle)) <= 1.05,
    };
  }

  private getFlipName(count: number, isBackflip: boolean): string {
    const type =
      isBackflip && this.vx > 190
        ? 'Gainer'
        : isBackflip
        ? 'Backflip'
        : 'Frontflip';
    if (count === 1) return `${type}!`;
    if (count === 2) return `Double ${type}!`;
    if (count === 3) return `Triple ${type}!`;
    return `${count}× ${type}!`;
  }

  private trackAcrobatics(): void {
    if (this.grounded || this.grippedBarId || this.crashed) return;

    const dAngle = this.bodyAngle - this.lastBodyAngle;
    this.airRotation += dAngle;
    this.lastBodyAngle = this.bodyAngle;

    const threshold = (this.flipsInAir + 1) * (Math.PI * 1.85);
    if (Math.abs(this.airRotation) >= threshold) {
      this.flipsInAir++;
      this.totalFlips++;
      this.hadAirStunt = true;
      this.spawnShockwave(
        this.hipsX,
        this.hipsY,
        this.airRotation < 0 ? '#38BDF8' : '#F97316',
        72
      );
      this.addTrick(
        this.getFlipName(this.flipsInAir, this.airRotation < 0),
        160 * this.flipsInAir,
        'flip'
      );
      soundEngine.playFlip();
      soundEngine.haptic(12);
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 420 * dt;
      pt.alpha = Math.max(0, pt.life / pt.maxLife);
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= dt;
      if (sw.life <= 0) {
        this.shockwaves.splice(i, 1);
        continue;
      }
      const progress = 1 - sw.life / sw.maxLife;
      sw.radius = 12 + (sw.maxRadius - 12) * (1 - Math.pow(1 - progress, 2));
      sw.alpha = Math.max(0, (sw.life / sw.maxLife) * 0.85);
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life -= dt;
      if (pop.life <= 0) {
        this.popups.splice(i, 1);
        continue;
      }
      pop.y += pop.vy * dt;
      pop.vy *= 0.96;
    }
  }

  private updateCamera(dt: number): void {
    const speed = Math.hypot(this.vx, this.vy);
    const lookAheadX = Math.max(-90, Math.min(180, this.vx * 0.25));
    const lookAheadY = Math.max(-70, Math.min(70, this.vy * 0.12));

    const targetX = this.hipsX + lookAheadX;
    const targetY = Math.min(this.map.groundY - 160, this.hipsY + lookAheadY - 25);
    const targetZoom = Math.max(0.72, Math.min(1.02, 1.0 - Math.max(0, speed - 350) / 2200));

    const smooth = 1 - Math.exp(-7.5 * dt);
    this.camX += (targetX - this.camX) * smooth;
    this.camY += (targetY - this.camY) * smooth;
    this.camZoom += (targetZoom - this.camZoom) * (1 - Math.exp(-3.5 * dt));

    if (this.shake > 0) {
      this.shake = Math.max(0, this.shake - dt * 28);
    }
  }
}

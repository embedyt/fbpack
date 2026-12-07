import {
  NODE_CHEST,
  NODE_ELBOWS,
  NODE_FEET,
  NODE_HANDS,
  NODE_HEAD,
  NODE_HIPS,
  NODE_KNEES,
} from '../physics/ragdollEngine';
import {
  CharacterStyle,
  FloatingPopup,
  GameMap,
  MotionSpec,
  Particle,
  PassId,
  PlatformObj,
  ShockwaveRing,
  Vec2,
} from '../types/game';
import { getMotionPos } from '../utils/motion';

export interface RenderState {
  map: GameMap;
  nodes: Vec2[];
  style: CharacterStyle;
  grippedBarId: string | null;
  crashed: boolean;
  camX: number;
  camY: number;
  camZoom: number;
  shake: number;
  elapsedTime?: number;
  trampolinePress: Record<string, number>;
  particles: Particle[];
  shockwaves?: ShockwaveRing[];
  popups: FloatingPopup[];
  trailPoints: Vec2[];
  isActionHeld: boolean;
  barCooldownId: string | null;
  barCooldownTimer: number;
  collectedStars: string[];
  collectedRings: string[];
  collectedCoins: string[];
  coinPositions?: Record<string, Vec2>;
  trailEffect?: PassId | 'gold' | 'neon' | null;
  releaseTrajectory: Vec2[] | null;
  landingForecast: { x: number; y: number; isCleanAngle: boolean } | null;
  isRunning: boolean;
  runPhase: number;
  vx?: number;
  vy?: number;
}

export function renderGameFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: RenderState
): void {
  const { map, camX, camY, camZoom, shake } = state;
  const elapsed = state.elapsedTime ?? 0;

  ctx.save();
  drawBackdrop(ctx, width, height, map, camX);

  // Camera transform
  const sx = shake > 0 ? (Math.random() - 0.5) * shake : 0;
  const sy = shake > 0 ? (Math.random() - 0.5) * shake : 0;

  const baseScale = Math.min(width / 540, height / 620);
  const responsiveZoom = Math.max(0.62, Math.min(1.15, baseScale)) * camZoom;

  ctx.translate(width * 0.5 + sx, height * 0.52 + sy);
  ctx.scale(responsiveZoom, responsiveZoom);
  ctx.translate(-camX, -camY);

  // Draw ground
  drawGround(ctx, map);

  // Draw bar stanchions behind platforms/character
  drawBarStanchions(ctx, map, elapsed);

  // Draw platforms & ramps
  for (const plat of map.platforms) {
    drawPlatform(ctx, plat, map.theme, elapsed);
  }

  // Draw mats
  for (const mat of map.mats) {
    drawMat(ctx, mat.x, mat.y, mat.w, mat.h, !!mat.isGoal);
  }

  // Draw trampolines
  for (const tramp of map.trampolines) {
    const press = state.trampolinePress[tramp.id] ?? 0;
    drawTrampoline(ctx, tramp.x, tramp.y, tramp.w, press, tramp.motion, elapsed);
  }

  // Draw boost rings
  drawBoostRings(ctx, map, state.collectedRings, elapsed);

  // Draw collectible coins
  drawCoins(ctx, map, state.collectedCoins, state.coinPositions);

  // Draw collectible stars
  drawStars(ctx, map, state.collectedStars);

  // Draw soft athlete drop shadow on surface below
  drawAthleteShadow(ctx, map, state.nodes[NODE_HIPS], elapsed);

  // Draw cosmetic aura FX when equipped (zero gameplay boost)
  const fxHex = getTrailFxHex(state.trailEffect);
  if (fxHex && !state.crashed) {
    const chest = state.nodes[NODE_CHEST];
    ctx.save();
    ctx.strokeStyle = fxHex;
    ctx.globalAlpha = 0.38;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.arc(chest.x, chest.y, 40, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Draw release trajectory preview arc when swinging
  if (state.releaseTrajectory && state.releaseTrajectory.length > 0) {
    drawTrajectoryArc(ctx, state.releaseTrajectory);
  }

  // Draw landing alignment forecast when falling
  if (state.landingForecast) {
    drawLandingForecast(ctx, state.landingForecast, state.nodes[NODE_HIPS]);
  }

  // Draw motion trail (cosmetic FX overrides trail color cleanly)
  if ((state.style.trail || state.trailEffect) && state.trailPoints.length > 2) {
    const trailColor = fxHex ?? state.style.primaryColor;
    drawTrail(ctx, state.trailPoints, trailColor);
  }

  // Draw speed streaks during fast aerial flight
  const speed = Math.hypot(state.vx ?? 0, state.vy ?? 0);
  if (speed > 430 && !state.crashed) {
    drawSpeedStreaks(ctx, state.nodes[NODE_HIPS], state.vx ?? 0, state.vy ?? 0, speed);
  }

  // Draw gymnast
  drawGymnast(
    ctx,
    state.nodes,
    state.style,
    state.crashed,
    state.grippedBarId !== null,
    state.isRunning,
    state.runPhase,
    state.vx ?? 0,
    state.vy ?? 0
  );

  // Foreground molten lava or void mist surface so sinking ragdoll limbs submerge cleanly
  if (map.theme === 'lava') {
    drawLavaSubmergeOverlay(ctx, map);
  } else if (map.theme === 'void') {
    drawVoidSubmergeOverlay(ctx, map);
  }

  // Draw bar crossbars & catch indicators on top of hands
  drawBarHeads(ctx, state);

  // Draw shockwave rings
  if (state.shockwaves && state.shockwaves.length > 0) {
    for (const sw of state.shockwaves) {
      ctx.save();
      ctx.globalAlpha = sw.alpha;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Draw particles
  for (const pt of state.particles) {
    ctx.save();
    ctx.globalAlpha = pt.alpha;
    if (pt.shape === 'ring') {
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * 1.4, 0, Math.PI * 2);
      ctx.stroke();
    } else if (pt.shape === 'diamond') {
      ctx.fillStyle = pt.color;
      ctx.translate(pt.x, pt.y);
      ctx.rotate(Math.PI * 0.25);
      const s = pt.size * 1.5;
      ctx.fillRect(-s * 0.5, -s * 0.5, s, s);
    } else {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  // Draw floating world trick popups
  drawPopups(ctx, state.popups);

  ctx.restore();
}

function getTrailFxHex(fx?: RenderState['trailEffect']): string | null {
  if (!fx) return null;
  if (fx === 'gold' || fx === 'golden_aura') return '#FDE047';
  if (fx === 'neon' || fx === 'neon_aura') return '#22D3EE';
  if (fx === 'void_rift') return '#A855F7';
  if (fx === 'flame_surge') return '#FB923C';
  if (fx === 'aurora_mist') return '#2DD4BF';
  return null;
}

function drawBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  map: GameMap,
  camX: number
): void {
  const grad = ctx.createLinearGradient(0, 0, 0, height);

  if (map.theme === 'city') {
    grad.addColorStop(0, '#070B14');
    grad.addColorStop(0.55, '#0F172A');
    grad.addColorStop(1, '#1E293B');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Moon & subtle atmospheric glow
    const moonX = width * 0.78 - camX * 0.02;
    const moonY = height * 0.16;
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 90);
    moonGlow.addColorStop(0, 'rgba(226, 232, 240, 0.25)');
    moonGlow.addColorStop(1, 'rgba(226, 232, 240, 0)');
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 90, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 16, 0, Math.PI * 2);
    ctx.fill();

    // Far skyline layer
    const farParallax = camX * 0.08;
    ctx.fillStyle = '#0B1324';
    for (let i = -2; i < 16; i++) {
      const bx = ((i * 140 - farParallax) % (width + 450)) - 140;
      const bh = 180 + ((i * 89) % 170);
      const bw = 96 + ((i * 31) % 45);
      ctx.fillRect(bx, height - bh, bw, bh);
    }

    // Near skyline layer with lit windows
    const parallax = camX * 0.16;
    for (let i = -2; i < 16; i++) {
      const bx = ((i * 165 - parallax) % (width + 480)) - 160;
      const bh = 130 + ((i * 73) % 150);
      const bw = 92 + ((i * 29) % 48);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(bx, height - bh, bw, bh);

      // Rooftop antenna
      if (i % 3 === 0) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(bx + bw * 0.5, height - bh - 26, 2, 26);
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(bx + bw * 0.5 + 1, height - bh - 26, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = 'rgba(251, 191, 36, 0.24)';
      for (let wy = height - bh + 18; wy < height - 40; wy += 22) {
        for (let wx = bx + 14; wx < bx + bw - 18; wx += 20) {
          if ((wx + wy) % 3 !== 0) {
            ctx.fillRect(wx, wy, 7, 10);
          }
        }
      }
    }
  } else if (map.theme === 'arena') {
    grad.addColorStop(0, '#090E1A');
    grad.addColorStop(0.55, '#172033');
    grad.addColorStop(1, '#0F172A');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Stadium rafters
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.18)';
    ctx.lineWidth = 3;
    const trussShift = camX * 0.1;
    for (let i = -1; i < 10; i++) {
      const tx = ((i * 220 - trussShift) % (width + 320)) - 100;
      ctx.beginPath();
      ctx.moveTo(tx, 0);
      ctx.lineTo(tx + 90, 62);
      ctx.lineTo(tx + 180, 0);
      ctx.stroke();
    }

    // Overhead spotlight beams
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const sx = width * (0.16 + i * 0.23) - ((camX * 0.08) % 120);
      const beam = ctx.createLinearGradient(sx, 0, sx, height * 0.85);
      beam.addColorStop(0, 'rgba(248, 250, 252, 0.13)');
      beam.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(sx - 18, 0);
      ctx.lineTo(sx + 18, 0);
      ctx.lineTo(sx + 145, height * 0.86);
      ctx.lineTo(sx - 145, height * 0.86);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Distant crowd tiers
    ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
    ctx.fillRect(0, height * 0.72, width, height * 0.28);
  } else if (map.theme === 'park') {
    grad.addColorStop(0, '#7DD3FC');
    grad.addColorStop(0.55, '#BAE6FD');
    grad.addColorStop(1, '#F0F9FF');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Warm sun & halo
    const sunX = width * 0.82 - camX * 0.02;
    const sunY = height * 0.16;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 110);
    sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.75)');
    sunGlow.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 110, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 22, 0, Math.PI * 2);
    ctx.fill();

    // Soft clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
    const cloudOffset = camX * 0.07;
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 260 - cloudOffset) % (width + 360)) - 100;
      const cy = 62 + (i % 3) * 42;
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.arc(cx + 24, cy - 8, 30, 0, Math.PI * 2);
      ctx.arc(cx + 52, cy, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    // Far park hills
    ctx.fillStyle = '#A7F3D0';
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width + 60; x += 60) {
      const hy = height * 0.72 + Math.sin((x + camX * 0.09) * 0.006) * 28;
      ctx.lineTo(x, hy);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Closer rolling hills & tree silhouettes
    ctx.fillStyle = '#86EFAC';
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width + 60; x += 60) {
      const hy = height * 0.8 + Math.cos((x + camX * 0.15) * 0.009) * 18;
      ctx.lineTo(x, hy);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    const treeShift = camX * 0.2;
    for (let i = 0; i < 9; i++) {
      const tx = ((i * 210 - treeShift) % (width + 320)) - 80;
      const baseTreeY = height * 0.81;
      ctx.fillStyle = '#475569';
      ctx.fillRect(tx - 4, baseTreeY - 26, 8, 30);
      ctx.fillStyle = '#15803D';
      ctx.beginPath();
      ctx.arc(tx, baseTreeY - 40, 22, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (map.theme === 'lava') {
    // Volcanic Cavern with magma horizon glow & floating embers
    grad.addColorStop(0, '#090407');
    grad.addColorStop(0.55, '#1D0908');
    grad.addColorStop(0.85, '#431407');
    grad.addColorStop(1, '#7C2D12');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Distant volcanic basalt columns
    const pillarShift = camX * 0.1;
    ctx.fillStyle = '#140708';
    for (let i = -1; i < 12; i++) {
      const px = ((i * 210 - pillarShift) % (width + 380)) - 110;
      const pw = 56 + ((i * 23) % 34);
      ctx.fillRect(px, 0, pw, height);
    }

    // Rising magma embers
    const now = performance.now() * 0.001;
    for (let i = 0; i < 18; i++) {
      const ex = ((i * 97 - camX * 0.14) % width + width) % width;
      const ey = ((height - ((now * (36 + (i % 5) * 9) + i * 53) % (height * 0.85))));
      ctx.fillStyle = i % 2 === 0 ? 'rgba(251, 146, 60, 0.55)' : 'rgba(250, 204, 21, 0.45)';
      ctx.beginPath();
      ctx.arc(ex, ey, 1.8 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (map.theme === 'void') {
    // Cosmic Void Abyss with nebula blooms, drifting crystal shards, and starfield
    grad.addColorStop(0, '#030014');
    grad.addColorStop(0.5, '#0F0728');
    grad.addColorStop(1, '#240B4C');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    const now = performance.now() * 0.001;
    // Nebula glow orbs
    const nebX = width * 0.65 - ((camX * 0.03) % 240);
    const nebGrad = ctx.createRadialGradient(nebX, height * 0.28, 12, nebX, height * 0.28, 220);
    nebGrad.addColorStop(0, 'rgba(168, 85, 247, 0.22)');
    nebGrad.addColorStop(0.5, 'rgba(34, 211, 238, 0.09)');
    nebGrad.addColorStop(1, 'rgba(3, 0, 20, 0)');
    ctx.fillStyle = nebGrad;
    ctx.fillRect(0, 0, width, height);

    // Distant cosmic starfield
    for (let i = 0; i < 36; i++) {
      const sx = ((i * 137 - camX * 0.04) % width + width) % width;
      const sy = ((i * 79) % (height * 0.78));
      const twinkle = 0.3 + 0.5 * Math.abs(Math.sin(now * 1.4 + i));
      ctx.fillStyle = i % 3 === 0 ? `rgba(34, 211, 238, ${twinkle})` : `rgba(233, 213, 255, ${twinkle})`;
      ctx.fillRect(sx, sy, 2, 2);
    }

    // Floating parallax monolith shards
    const shardShift = camX * 0.12;
    for (let i = -1; i < 10; i++) {
      const mx = ((i * 220 - shardShift) % (width + 380)) - 100;
      const my = height * 0.34 + Math.sin(now * 0.9 + i) * 14 + (i % 3) * 45;
      ctx.fillStyle = 'rgba(24, 12, 52, 0.85)';
      ctx.beginPath();
      ctx.moveTo(mx, my - 36);
      ctx.lineTo(mx + 22, my);
      ctx.lineTo(mx, my + 48);
      ctx.lineTo(mx - 22, my);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  } else if (map.theme === 'atmospheric') {
    // High-altitude Twilight Sky with Aurora Borealis waves & snowy ridge
    grad.addColorStop(0, '#071324');
    grad.addColorStop(0.45, '#0F2942');
    grad.addColorStop(0.85, '#1B4B62');
    grad.addColorStop(1, '#2D6A7E');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    const now = performance.now() * 0.001;
    // Aurora borealis sweeping ribbons
    for (let band = 0; band < 2; band++) {
      const aGrad = ctx.createLinearGradient(0, height * 0.08, 0, height * 0.48);
      aGrad.addColorStop(0, band === 0 ? 'rgba(45, 212, 191, 0.26)' : 'rgba(129, 140, 248, 0.22)');
      aGrad.addColorStop(1, 'rgba(15, 41, 66, 0)');
      ctx.fillStyle = aGrad;
      ctx.beginPath();
      ctx.moveTo(0, height * 0.5);
      for (let x = 0; x <= width + 40; x += 40) {
        const wy =
          height * (0.16 + band * 0.08) +
          Math.sin(x * 0.006 + now * 0.7 + camX * 0.0008 + band) * 32;
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(width, height * 0.5);
      ctx.closePath();
      ctx.fill();
    }

    // Distant alpine peaks
    ctx.fillStyle = '#0F2537';
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width + 80; x += 80) {
      const py = height * 0.7 + Math.abs(Math.sin((x + camX * 0.08) * 0.005)) * -64;
      ctx.lineTo(x, py);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Soft twilight clouds
    ctx.fillStyle = 'rgba(226, 232, 240, 0.16)';
    const cloudOff = camX * 0.07;
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 280 - cloudOff) % (width + 380)) - 110;
      const cy = height * 0.28 + (i % 3) * 44;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 72, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (map.theme === 'bunker') {
    // Subterranean Industrial Bunker with ribbed concrete & emergency beacons
    grad.addColorStop(0, '#0D0F12');
    grad.addColorStop(0.55, '#181C21');
    grad.addColorStop(1, '#101317');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    const wallShift = camX * 0.15;
    // Concrete structural bays + pipes
    for (let i = -1; i < 12; i++) {
      const bx = ((i * 230 - wallShift) % (width + 440)) - 120;
      ctx.fillStyle = '#1F242B';
      ctx.fillRect(bx, 0, 26, height);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.fillRect(bx + 26, 0, 4, height);

      // Amber emergency beacon light cone
      const cone = ctx.createLinearGradient(bx + 13, 28, bx + 13, height * 0.65);
      cone.addColorStop(0, 'rgba(245, 158, 11, 0.22)');
      cone.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(bx + 6, 28);
      ctx.lineTo(bx + 20, 28);
      ctx.lineTo(bx + 90, height * 0.65);
      ctx.lineTo(bx - 64, height * 0.65);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(bx + 6, 20, 14, 8);
    }

    // Horizontal overhead conduit pipe & hazard trim
    ctx.fillStyle = '#272C33';
    ctx.fillRect(0, 56, width, 14);
    ctx.fillStyle = 'rgba(245, 158, 11, 0.35)';
    ctx.fillRect(0, 70, width, 3);
  } else if (map.theme === 'mall') {
    // Bright Grand Mall Atrium with skylights & neon storefronts
    grad.addColorStop(0, '#1E293B');
    grad.addColorStop(0.35, '#293548');
    grad.addColorStop(1, '#0F172A');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    const mallShift = camX * 0.16;
    // Glass skylight roof beams + sunlit shafts
    for (let i = -1; i < 10; i++) {
      const sx = ((i * 260 - mallShift) % (width + 460)) - 120;
      ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
      ctx.fillRect(sx + 20, 12, 180, 44);
      const beam = ctx.createLinearGradient(sx + 90, 56, sx + 150, height * 0.78);
      beam.addColorStop(0, 'rgba(224, 242, 254, 0.15)');
      beam.addColorStop(1, 'rgba(224, 242, 254, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(sx + 20, 56);
      ctx.lineTo(sx + 200, 56);
      ctx.lineTo(sx + 280, height * 0.78);
      ctx.lineTo(sx + 70, height * 0.78);
      ctx.closePath();
      ctx.fill();

      // Storefront bays along lower backdrop
      const shopY = height * 0.56;
      ctx.fillStyle = '#141B2D';
      ctx.fillRect(sx + 10, shopY, 200, height - shopY);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(236, 72, 153, 0.22)' : 'rgba(56, 189, 248, 0.22)';
      ctx.fillRect(sx + 24, shopY + 26, 172, 68);
      // Neon shop sign bar
      ctx.fillStyle = i % 2 === 0 ? '#EC4899' : '#38BDF8';
      ctx.fillRect(sx + 48, shopY + 8, 124, 6);
    }
  } else {
    // Classic Gym Hall with warm skylight shafts & rafters
    grad.addColorStop(0, '#CBD5E1');
    grad.addColorStop(0.5, '#E2E8F0');
    grad.addColorStop(1, '#F1F5F9');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    const offset = camX * 0.22;

    // Clerestory skylight windows + sun shafts
    for (let i = -2; i < 12; i++) {
      const wx = ((i * 240 - offset) % (width + 480)) - 120;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(wx + 24, 24, 130, 56);
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.35)';
      ctx.lineWidth = 3;
      ctx.strokeRect(wx + 24, 24, 130, 56);

      // Angled light shaft
      const shaft = ctx.createLinearGradient(wx + 40, 80, wx + 180, height * 0.8);
      shaft.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
      shaft.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = shaft;
      ctx.beginPath();
      ctx.moveTo(wx + 24, 80);
      ctx.lineTo(wx + 154, 80);
      ctx.lineTo(wx + 270, height * 0.85);
      ctx.lineTo(wx + 110, height * 0.85);
      ctx.closePath();
      ctx.fill();
    }

    // Architectural gym wall pillars
    ctx.fillStyle = 'rgba(148, 163, 184, 0.24)';
    for (let i = -2; i < 14; i++) {
      const gx = ((i * 240 - offset) % (width + 480)) - 120;
      ctx.fillRect(gx, 0, 14, height);
    }

    // Ceiling steel beam
    ctx.fillStyle = 'rgba(51, 65, 85, 0.14)';
    ctx.fillRect(0, 0, width, 18);
  }
}

function drawGround(ctx: CanvasRenderingContext2D, map: GameMap): void {
  const gy = map.groundY;
  if (map.theme === 'park') {
    ctx.fillStyle = '#16A34A';
    ctx.fillRect(-400, gy, map.worldWidth + 800, 14);
    // Crisp turf highlight & running path
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(-400, gy, map.worldWidth + 800, 4);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(-400, gy + 14, map.worldWidth + 800, 600);
  } else if (map.theme === 'city') {
    ctx.fillStyle = '#090D16';
    ctx.fillRect(-400, gy, map.worldWidth + 800, 600);
    ctx.fillStyle = '#334155';
    ctx.fillRect(-400, gy, map.worldWidth + 800, 5);
    // Dashed street centerline
    ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
    for (let x = -200; x < map.worldWidth + 400; x += 90) {
      ctx.fillRect(x, gy + 24, 42, 4);
    }
  } else if (map.theme === 'arena') {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-400, gy, map.worldWidth + 800, 600);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(-400, gy, map.worldWidth + 800, 4);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(-400, gy + 4, map.worldWidth + 800, 16);
  } else if (map.theme === 'void') {
    const t = performance.now() * 0.002;
    const voidGlow = ctx.createLinearGradient(0, gy - 70, 0, gy + 20);
    voidGlow.addColorStop(0, 'rgba(168, 85, 247, 0)');
    voidGlow.addColorStop(1, 'rgba(168, 85, 247, 0.32)');
    ctx.fillStyle = voidGlow;
    ctx.fillRect(-400, gy - 70, map.worldWidth + 800, 90);

    const abyssGrad = ctx.createLinearGradient(0, gy, 0, gy + 220);
    abyssGrad.addColorStop(0, 'rgba(88, 28, 135, 0.55)');
    abyssGrad.addColorStop(0.5, 'rgba(15, 7, 40, 0.92)');
    abyssGrad.addColorStop(1, '#030014');
    ctx.fillStyle = abyssGrad;
    ctx.fillRect(-400, gy, map.worldWidth + 800, 620);

    // Shimmering dimensional horizon wave
    ctx.strokeStyle = '#C084FC';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = -400; x <= map.worldWidth + 400; x += 36) {
      const wy = gy + Math.sin(x * 0.025 + t) * 4;
      if (x === -400) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();
  } else if (map.theme === 'atmospheric') {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-400, gy, map.worldWidth + 800, 600);
    ctx.fillStyle = '#2DD4BF';
    ctx.fillRect(-400, gy, map.worldWidth + 800, 4);
    ctx.fillStyle = '#334155';
    ctx.fillRect(-400, gy + 4, map.worldWidth + 800, 14);
  } else if (map.theme === 'bunker') {
    ctx.fillStyle = '#18181B';
    ctx.fillRect(-400, gy, map.worldWidth + 800, 600);
    ctx.fillStyle = '#3F3F46';
    ctx.fillRect(-400, gy, map.worldWidth + 800, 12);
    // Hazard stripes along bunker lip
    ctx.fillStyle = '#F59E0B';
    for (let x = -300; x < map.worldWidth + 400; x += 56) {
      ctx.fillRect(x, gy, 28, 5);
    }
  } else if (map.theme === 'mall') {
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(-400, gy, map.worldWidth + 800, 600);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(-400, gy, map.worldWidth + 800, 10);
    ctx.fillStyle = '#EC4899';
    ctx.fillRect(-400, gy + 10, map.worldWidth + 800, 4);
  } else if (map.theme === 'lava') {
    const t = performance.now() * 0.0025;
    // Ambient magma heat glow above floor
    const glow = ctx.createLinearGradient(0, gy - 75, 0, gy + 12);
    glow.addColorStop(0, 'rgba(249, 115, 22, 0)');
    glow.addColorStop(1, 'rgba(239, 68, 68, 0.36)');
    ctx.fillStyle = glow;
    ctx.fillRect(-400, gy - 75, map.worldWidth + 800, 87);

    // Deep molten lava body
    const lavaGrad = ctx.createLinearGradient(0, gy, 0, gy + 180);
    lavaGrad.addColorStop(0, '#F97316');
    lavaGrad.addColorStop(0.25, '#DC2626');
    lavaGrad.addColorStop(1, '#450A0A');
    ctx.fillStyle = lavaGrad;
    ctx.fillRect(-400, gy, map.worldWidth + 800, 620);

    // Animated bright magma surface wave
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(-400, gy + 10);
    for (let x = -400; x <= map.worldWidth + 400; x += 36) {
      const wy = gy + Math.sin(x * 0.03 + t) * 3.5;
      ctx.lineTo(x, wy);
    }
    ctx.lineTo(map.worldWidth + 400, gy + 10);
    ctx.closePath();
    ctx.fill();

    // Glowing magma crust blisters
    ctx.fillStyle = 'rgba(254, 240, 138, 0.45)';
    for (let x = -200; x < map.worldWidth + 300; x += 120) {
      const bx = x + Math.sin(t * 0.7 + x) * 14;
      ctx.beginPath();
      ctx.ellipse(bx, gy + 18, 22, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Classic Gym polished oak hardwood floor
    ctx.fillStyle = '#D97706';
    ctx.fillRect(-400, gy, map.worldWidth + 800, 22);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(-400, gy, map.worldWidth + 800, 4);
    ctx.fillStyle = '#92400E';
    for (let x = -200; x < map.worldWidth + 400; x += 110) {
      ctx.fillRect(x, gy + 4, 2, 18);
    }
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(-400, gy + 22, map.worldWidth + 800, 600);
  }
}

function drawLavaSubmergeOverlay(ctx: CanvasRenderingContext2D, map: GameMap): void {
  const gy = map.groundY;
  const t = performance.now() * 0.0025;
  ctx.save();
  const veil = ctx.createLinearGradient(0, gy, 0, gy + 140);
  veil.addColorStop(0, 'rgba(249, 115, 22, 0.56)');
  veil.addColorStop(0.28, 'rgba(185, 28, 28, 0.86)');
  veil.addColorStop(1, 'rgba(69, 10, 10, 0.96)');
  ctx.fillStyle = veil;
  ctx.beginPath();
  ctx.moveTo(-400, gy + 600);
  ctx.lineTo(-400, gy);
  for (let x = -400; x <= map.worldWidth + 400; x += 36) {
    const wy = gy + Math.sin(x * 0.03 + t) * 3.5;
    ctx.lineTo(x, wy);
  }
  ctx.lineTo(map.worldWidth + 400, gy + 600);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawVoidSubmergeOverlay(ctx: CanvasRenderingContext2D, map: GameMap): void {
  const gy = map.groundY;
  ctx.save();
  const veil = ctx.createLinearGradient(0, gy, 0, gy + 190);
  veil.addColorStop(0, 'rgba(139, 92, 246, 0.26)');
  veil.addColorStop(0.4, 'rgba(24, 9, 58, 0.78)');
  veil.addColorStop(1, 'rgba(3, 0, 20, 0.98)');
  ctx.fillStyle = veil;
  ctx.fillRect(-400, gy, map.worldWidth + 800, 620);
  ctx.restore();
}

function drawMotionRail(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  motion: MotionSpec | undefined,
  color = 'rgba(148, 163, 184, 0.35)'
): void {
  if (!motion) return;
  const ax = motion.ampX ?? 0;
  const ay = motion.ampY ?? 0;
  if (ax === 0 && ay === 0) return;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 7]);
  ctx.beginPath();
  ctx.moveTo(cx - ax, cy - ay);
  ctx.lineTo(cx + ax, cy + ay);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx - ax, cy - ay, 4, 0, Math.PI * 2);
  ctx.arc(cx + ax, cy + ay, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBarStanchions(ctx: CanvasRenderingContext2D, map: GameMap, elapsed: number): void {
  for (const bar of map.bars) {
    const baseY = map.groundY;
    const barPos = getMotionPos(bar.x, bar.y, bar.motion, elapsed);

    if (bar.motion) {
      drawMotionRail(ctx, bar.x, bar.y, bar.motion, 'rgba(249, 115, 22, 0.35)');
    }

    // Diagonal guy-wires for stadium realism
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(barPos.x, barPos.y + 8);
    ctx.lineTo(barPos.x - 42, baseY);
    ctx.moveTo(barPos.x, barPos.y + 8);
    ctx.lineTo(barPos.x + 42, baseY);
    ctx.stroke();

    // Vertical steel post
    ctx.strokeStyle = map.theme === 'city' || map.theme === 'arena' ? '#64748B' : '#475569';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(barPos.x, barPos.y);
    ctx.lineTo(barPos.x, baseY);
    ctx.stroke();

    // Brushed highlight edge
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(barPos.x - 2, barPos.y + 6);
    ctx.lineTo(barPos.x - 2, baseY - 8);
    ctx.stroke();

    // Base plate
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(barPos.x - 20, baseY - 9, 40, 9);
  }
}

function drawBarHeads(ctx: CanvasRenderingContext2D, state: RenderState): void {
  const hands = state.nodes[NODE_HANDS];
  const elapsed = state.elapsedTime ?? 0;
  for (const bar of state.map.bars) {
    const barPos = getMotionPos(bar.x, bar.y, bar.motion, elapsed);
    const isGripped = state.grippedBarId === bar.id;
    const dist = Math.hypot(hands.x - barPos.x, hands.y - barPos.y);
    const onCooldown = state.barCooldownId === bar.id && state.barCooldownTimer > 0;

    // Catch range hint ring when hands fly near bar
    if (!isGripped && !state.crashed && !onCooldown && dist < 110) {
      const proximity = Math.max(0.2, 1 - dist / 110);
      const inCatchZone = dist < 22;
      ctx.save();
      ctx.strokeStyle = inCatchZone ? '#10B981' : '#F97316';
      ctx.globalAlpha = inCatchZone ? 0.95 : proximity * 0.78;
      ctx.lineWidth = inCatchZone ? 3.5 : 2.5;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(barPos.x, barPos.y, inCatchZone ? 22 : 24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Outer metallic collar (amber accent on moving bars)
    ctx.fillStyle = bar.motion ? '#F59E0B' : '#0F172A';
    ctx.beginPath();
    ctx.arc(barPos.x, barPos.y, bar.motion ? 12 : 11, 0, Math.PI * 2);
    ctx.fill();

    if (bar.motion) {
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(barPos.x, barPos.y, 9.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Chalk grip center
    ctx.fillStyle = isGripped ? '#F97316' : '#F8FAFC';
    ctx.beginPath();
    ctx.arc(barPos.x, barPos.y, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBoostRings(
  ctx: CanvasRenderingContext2D,
  map: GameMap,
  collected: string[],
  elapsed: number
): void {
  if (!map.rings || map.rings.length === 0) return;
  const pulse = 1 + Math.sin(performance.now() * 0.006) * 0.06;

  for (const ring of map.rings) {
    const ringPos = getMotionPos(ring.x, ring.y, ring.motion, elapsed);
    if (ring.motion) {
      drawMotionRail(ctx, ring.x, ring.y, ring.motion, 'rgba(56, 189, 248, 0.28)');
    }
    const used = collected.includes(ring.id);
    ctx.save();
    ctx.translate(ringPos.x, ringPos.y);
    ctx.scale(pulse, pulse);

    ctx.strokeStyle = used ? 'rgba(56, 189, 248, 0.18)' : 'rgba(56, 189, 248, 0.36)';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 30, -0.25, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = used ? '#475569' : '#38BDF8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 30, -0.25, 0, Math.PI * 2);
    ctx.stroke();

    if (!used) {
      ctx.strokeStyle = '#F8FAFC';
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-5, -6);
      ctx.lineTo(4, -2);
      ctx.lineTo(-2, 7);
      ctx.stroke();
    }

    ctx.restore();
  }
}

function drawCoins(
  ctx: CanvasRenderingContext2D,
  map: GameMap,
  collected: string[],
  coinPositions?: Record<string, Vec2>
): void {
  if (!map.coins || map.coins.length === 0) return;
  const now = performance.now() * 0.005;

  for (const coin of map.coins) {
    if (collected.includes(coin.id)) continue;
    const pos = coinPositions?.[coin.id] ?? { x: coin.x, y: coin.y };
    const bob = Math.sin(now + coin.x * 0.03) * 3.5;
    const spinScale = 0.65 + 0.35 * Math.abs(Math.cos(now * 0.9 + coin.x * 0.01));
    const isDouble = (coin.value ?? 1) > 1;

    ctx.save();
    ctx.translate(pos.x, pos.y + bob);

    if (isDouble) {
      ctx.fillStyle = 'rgba(251, 191, 36, 0.24)';
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.scale(spinScale, 1);
    ctx.fillStyle = isDouble ? '#F59E0B' : '#FBBF24';
    ctx.strokeStyle = '#FEF3C7';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, isDouble ? 11 : 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -4.5);
    ctx.lineTo(0, 4.5);
    ctx.stroke();

    ctx.restore();
  }
}

function drawStars(ctx: CanvasRenderingContext2D, map: GameMap, collected: string[]): void {
  if (!map.stars || map.stars.length === 0) return;
  const now = performance.now() * 0.004;

  for (const star of map.stars) {
    if (collected.includes(star.id)) continue;
    const bob = Math.sin(now + star.x * 0.02) * 5;
    const sy = star.y + bob;

    ctx.save();
    ctx.translate(star.x, sy);

    ctx.fillStyle = map.isBonusStage ? 'rgba(251, 191, 36, 0.38)' : 'rgba(251, 191, 36, 0.25)';
    ctx.beginPath();
    ctx.arc(0, 0, map.isBonusStage ? 27 : 23, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FBBF24';
    ctx.strokeStyle = '#FEF3C7';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 13 : 6;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawAthleteShadow(
  ctx: CanvasRenderingContext2D,
  map: GameMap,
  hips: Vec2,
  elapsed: number
): void {
  let surfaceY = map.groundY;
  for (const mat of map.mats) {
    if (hips.x >= mat.x && hips.x <= mat.x + mat.w && mat.y >= hips.y) {
      surfaceY = Math.min(surfaceY, mat.y);
    }
  }
  for (const plat of map.platforms) {
    const pPos = getMotionPos(plat.x, plat.y, plat.motion, elapsed);
    if (hips.x >= pPos.x && hips.x <= pPos.x + plat.w) {
      const t = Math.max(0, Math.min(1, (hips.x - pPos.x) / plat.w));
      const py =
        plat.type === 'ramp-up'
          ? pPos.y + plat.h * (1 - t)
          : plat.type === 'ramp-down'
          ? pPos.y + plat.h * t
          : pPos.y;
      if (py >= hips.y) surfaceY = Math.min(surfaceY, py);
    }
  }
  const heightAbove = Math.max(0, surfaceY - hips.y - 50);
  const ratio = Math.max(0.18, 1 - heightAbove / 320);

  ctx.save();
  ctx.fillStyle = `rgba(2, 6, 23, ${0.28 * ratio})`;
  ctx.beginPath();
  ctx.ellipse(hips.x, surfaceY + 1, 24 * ratio, 5 * ratio, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSpeedStreaks(
  ctx: CanvasRenderingContext2D,
  hips: Vec2,
  vx: number,
  vy: number,
  speed: number
): void {
  const nx = -vx / (speed || 1);
  const ny = -vy / (speed || 1);
  const alpha = Math.min(0.45, (speed - 430) / 700);
  ctx.save();
  ctx.strokeStyle = '#F8FAFC';
  ctx.lineCap = 'round';
  ctx.lineWidth = 2;
  ctx.globalAlpha = alpha;
  for (let i = -1; i <= 1; i++) {
    const ox = -ny * i * 24 + nx * (18 + Math.abs(i) * 14);
    const oy = nx * i * 24 + ny * (18 + Math.abs(i) * 14);
    ctx.beginPath();
    ctx.moveTo(hips.x + ox, hips.y + oy);
    ctx.lineTo(hips.x + ox + nx * 38, hips.y + oy + ny * 38);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTrajectoryArc(ctx: CanvasRenderingContext2D, pts: Vec2[]): void {
  ctx.save();
  for (let i = 0; i < pts.length; i++) {
    const t = 1 - i / pts.length;
    ctx.fillStyle = '#F8FAFC';
    ctx.globalAlpha = t * 0.5;
    ctx.beginPath();
    ctx.arc(pts[i].x, pts[i].y, 2.2 + t * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawLandingForecast(
  ctx: CanvasRenderingContext2D,
  forecast: { x: number; y: number; isCleanAngle: boolean },
  hips: Vec2
): void {
  ctx.save();
  const color = forecast.isCleanAngle ? '#10B981' : '#EF4444';

  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 6]);
  ctx.beginPath();
  ctx.moveTo(hips.x, hips.y + 18);
  ctx.lineTo(forecast.x, forecast.y - 4);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.globalAlpha = 0.58;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(forecast.x, forecast.y + 1, 24, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlatform(
  ctx: CanvasRenderingContext2D,
  p: PlatformObj,
  theme: GameMap['theme'],
  elapsed: number
): void {
  const pos = getMotionPos(p.x, p.y, p.motion, elapsed);
  const px = pos.x;
  const py = pos.y;

  if (p.motion) {
    drawMotionRail(
      ctx,
      p.x + p.w * 0.5,
      p.y + p.h * 0.5,
      p.motion,
      'rgba(251, 191, 36, 0.3)'
    );
  }

  ctx.save();
  if (p.type === 'ramp-up' || p.type === 'ramp-down') {
    ctx.beginPath();
    if (p.type === 'ramp-up') {
      ctx.moveTo(px, py + p.h);
      ctx.lineTo(px + p.w, py);
      ctx.lineTo(px + p.w, py + p.h);
    } else {
      ctx.moveTo(px, py);
      ctx.lineTo(px + p.w, py + p.h);
      ctx.lineTo(px, py + p.h);
    }
    ctx.closePath();
    ctx.fillStyle =
      theme === 'city' || theme === 'bunker'
        ? '#334155'
        : theme === 'void'
        ? '#1E1B4B'
        : theme === 'atmospheric'
        ? '#1E3A5F'
        : theme === 'mall'
        ? '#475569'
        : '#D97706';
    ctx.fill();

    // Inner bevel shading
    ctx.strokeStyle =
      theme === 'void'
        ? '#A855F7'
        : theme === 'bunker'
        ? '#F59E0B'
        : theme === 'mall'
        ? '#EC4899'
        : theme === 'atmospheric'
        ? '#2DD4BF'
        : theme === 'city'
        ? '#1E293B'
        : '#B45309';
    ctx.lineWidth = 2;
    ctx.stroke();

    // High-grip top runway strip
    ctx.strokeStyle =
      theme === 'void'
        ? '#22D3EE'
        : theme === 'bunker'
        ? '#FBBF24'
        : theme === 'mall'
        ? '#F472B6'
        : theme === 'atmospheric'
        ? '#5EEAD4'
        : theme === 'city'
        ? '#94A3B8'
        : '#78350F';
    ctx.lineWidth = 6;
    ctx.beginPath();
    if (p.type === 'ramp-up') {
      ctx.moveTo(px, py + p.h);
      ctx.lineTo(px + p.w, py);
    } else {
      ctx.moveTo(px, py);
      ctx.lineTo(px + p.w, py + p.h);
    }
    ctx.stroke();
  } else if (p.type === 'rooftop') {
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(px, py, p.w, p.h);
    // Concrete parapet cap
    ctx.fillStyle = '#475569';
    ctx.fillRect(px - 3, py, p.w + 6, 12);
    ctx.fillStyle = '#64748B';
    ctx.fillRect(px - 3, py, p.w + 6, 3);
    // Subtle building windows
    ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
    for (let wy = py + 28; wy < py + p.h - 24; wy += 36) {
      for (let wx = px + 22; wx < px + p.w - 30; wx += 38) {
        ctx.fillRect(wx, wy, 18, 22);
      }
    }
  } else if (theme === 'void') {
    // Void obsidian floating monoliths with violet/cyan glow edge
    ctx.fillStyle = '#110926';
    ctx.beginPath();
    ctx.roundRect(px, py, p.w, p.h, 6);
    ctx.fill();

    ctx.strokeStyle = 'rgba(168, 85, 247, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = p.motion ? '#22D3EE' : '#9333EA';
    ctx.beginPath();
    ctx.roundRect(px - 2, py, p.w + 4, 13, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(192, 132, 252, 0.45)';
    ctx.fillRect(px + 4, py + 2, p.w - 8, 3);
  } else if (theme === 'bunker') {
    // Armored steel bunker crates / hydraulic pistons
    ctx.fillStyle = '#27272A';
    ctx.beginPath();
    ctx.roundRect(px, py, p.w, p.h, 5);
    ctx.fill();
    ctx.strokeStyle = '#52525B';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = p.motion ? '#F59E0B' : '#D97706';
    ctx.beginPath();
    ctx.roundRect(px - 2, py, p.w + 4, 13, 4);
    ctx.fill();
  } else if (theme === 'mall') {
    // Sleek mall display kiosks & terraces
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(px, py, p.w, p.h, 8);
    ctx.fill();
    ctx.fillStyle = '#EC4899';
    ctx.beginPath();
    ctx.roundRect(px - 2, py, p.w + 4, 12, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(px + 6, py + 2, p.w - 12, 3);
  } else if (theme === 'atmospheric') {
    // Frosted alpine sky deck
    ctx.fillStyle = '#1E3A5F';
    ctx.beginPath();
    ctx.roundRect(px, py, p.w, p.h, 6);
    ctx.fill();
    ctx.fillStyle = '#2DD4BF';
    ctx.beginPath();
    ctx.roundRect(px - 2, py, p.w + 4, 13, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(226, 232, 240, 0.35)';
    ctx.fillRect(px + 4, py + 2, p.w - 8, 3);
  } else if (theme === 'lava') {
    // Obsidian & forged steel blocks rising from magma
    ctx.fillStyle = '#1C1917';
    ctx.beginPath();
    ctx.roundRect(px, py, p.w, p.h, 6);
    ctx.fill();

    ctx.strokeStyle = 'rgba(249, 115, 22, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = p.motion ? '#F59E0B' : '#EA580C';
    ctx.beginPath();
    ctx.roundRect(px - 2, py, p.w + 4, 14, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
    ctx.fillRect(px + 4, py + 2, p.w - 8, 3);
  } else {
    // Vault Box with warm wood grain & padded leather top
    ctx.fillStyle = '#B45309';
    ctx.beginPath();
    ctx.roundRect(px, py, p.w, p.h, 6);
    ctx.fill();

    // Subtle left highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fillRect(px + 2, py + 14, 6, p.h - 16);

    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let y = py + 24; y < py + p.h - 8; y += 22) {
      ctx.beginPath();
      ctx.moveTo(px + 2, y);
      ctx.lineTo(px + p.w - 2, y);
      ctx.stroke();
    }

    ctx.fillStyle = p.motion ? '#F59E0B' : '#DC2626';
    ctx.beginPath();
    ctx.roundRect(px - 2, py, p.w + 4, 15, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.fillRect(px + 4, py + 2, p.w - 8, 3);
  }
  ctx.restore();
}

function drawMat(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  isGoal: boolean
): void {
  ctx.save();
  ctx.fillStyle = isGoal ? '#0284C7' : '#2563EB';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();

  ctx.fillStyle = isGoal ? '#38BDF8' : '#3B82F6';
  ctx.beginPath();
  ctx.roundRect(x + 4, y + 3, w - 8, 8, 4);
  ctx.fill();

  if (isGoal) {
    // Target bullseye stripe
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x + w * 0.5 - 38, y + 3, 76, 6);
    ctx.fillStyle = '#10B981';
    ctx.fillRect(x + w * 0.5 - 16, y + 3, 32, 6);

    // Finish flag at right edge
    const poleX = x + w - 22;
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(poleX, y + 4);
    ctx.lineTo(poleX, y - 66);
    ctx.stroke();

    ctx.fillStyle = '#10B981';
    ctx.beginPath();
    ctx.moveTo(poleX, y - 66);
    ctx.lineTo(poleX + 30, y - 55);
    ctx.lineTo(poleX, y - 44);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawTrampoline(
  ctx: CanvasRenderingContext2D,
  baseX: number,
  baseY: number,
  w: number,
  press: number,
  motion: MotionSpec | undefined,
  elapsed: number
): void {
  const pos = getMotionPos(baseX, baseY, motion, elapsed);
  const x = pos.x;
  const y = pos.y;
  const dip = press * 14;

  if (motion) {
    drawMotionRail(ctx, baseX + w * 0.5, baseY + 12, motion, 'rgba(56, 189, 248, 0.3)');
  }

  ctx.save();

  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 6);
  ctx.lineTo(x + 6, y + 38);
  ctx.moveTo(x + w - 12, y + 6);
  ctx.lineTo(x + w - 6, y + 38);
  ctx.stroke();

  ctx.fillStyle = '#F97316';
  ctx.fillRect(x, y, 16, 10);
  ctx.fillRect(x + w - 16, y, 16, 10);

  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 4);
  ctx.quadraticCurveTo(x + w * 0.5, y + 6 + dip * 2, x + w - 14, y + 4);
  ctx.stroke();

  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(x + 16, y + 3);
  ctx.quadraticCurveTo(x + w * 0.5, y + 5 + dip * 2, x + w - 16, y + 3);
  ctx.stroke();

  ctx.restore();
}

function drawTrail(ctx: CanvasRenderingContext2D, points: Vec2[], color: string): void {
  ctx.save();
  for (let i = 1; i < points.length; i++) {
    const t = i / points.length;
    ctx.strokeStyle = color;
    ctx.globalAlpha = t * 0.44;
    ctx.lineWidth = 2 + t * 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(points[i - 1].x, points[i - 1].y);
    ctx.lineTo(points[i].x, points[i].y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPopups(ctx: CanvasRenderingContext2D, popups: FloatingPopup[]): void {
  if (!popups || popups.length === 0) return;
  ctx.save();
  ctx.font = '700 15px "Outfit", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (const pop of popups) {
    const alpha = Math.max(0, Math.min(1, pop.life / (pop.maxLife * 0.45)));
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
  }
  ctx.restore();
}

function drawGymnast(
  ctx: CanvasRenderingContext2D,
  nodes: Vec2[],
  style: CharacterStyle,
  crashed: boolean,
  onBar: boolean,
  isRunning: boolean,
  runPhase: number,
  vx: number,
  vy: number
): void {
  const head = nodes[NODE_HEAD];
  const chest = nodes[NODE_CHEST];
  const hips = nodes[NODE_HIPS];
  const hands = nodes[NODE_HANDS];
  const elbows = nodes[NODE_ELBOWS];
  const knees = nodes[NODE_KNEES];
  const feet = nodes[NODE_FEET];

  const tx = chest.x - hips.x;
  const ty = chest.y - hips.y;
  const torsoAngle = Math.atan2(ty, tx);

  const strideA = isRunning ? Math.sin(runPhase) : 0;
  const strideB = isRunning ? Math.cos(runPhase) : 0;
  const frontKneeX = knees.x + strideA * 10;
  const frontKneeY = knees.y - Math.max(0, strideB) * 5;
  const frontFootX = feet.x + strideA * 16;
  const frontFootY = feet.y - Math.max(0, strideA) * 7;

  const backKneeX = knees.x - strideA * 10 - 2;
  const backKneeY = knees.y - Math.max(0, -strideB) * 5 + 2;
  const backFootX = feet.x - strideA * 16 - 3;
  const backFootY = feet.y - Math.max(0, -strideA) * 7 + 1;

  const armSwing = isRunning && !onBar ? strideA * 12 : 0;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const scaleMul =
    style.bodyScale === 'slim' ? 0.86 : style.bodyScale === 'pro' ? 1.18 : 1;

  const isFullSuit =
    style.outfit === 'street' ||
    style.outfit === 'ninja' ||
    style.outfit === 'cyber' ||
    style.outfit === 'crimson_flame' ||
    style.outfit === 'viper' ||
    style.outfit === 'galaxy' ||
    style.outfit === 'gold' ||
    style.outfit === 'arctic' ||
    style.outfit === 'void_walker' ||
    style.outfit === 'bunker_spec' ||
    style.outfit === 'aurora_spirit' ||
    style.outfit === 'mall_drip';

  // Flowing scarf behind torso
  if (style.scarf) {
    const tailX = Math.max(-28, Math.min(24, -vx * 0.045));
    const tailY = Math.max(-18, Math.min(20, -vy * 0.03));
    ctx.strokeStyle = style.primaryColor;
    ctx.lineWidth = 5 * scaleMul;
    ctx.beginPath();
    ctx.moveTo(chest.x, chest.y + 3);
    ctx.quadraticCurveTo(
      chest.x + tailX * 0.55,
      chest.y + 8 + tailY * 0.4,
      chest.x + tailX - 10,
      chest.y + 12 + tailY
    );
    ctx.stroke();
  }

  // Back arm
  ctx.strokeStyle = isFullSuit ? style.primaryColor : style.skinColor;
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 7.5 * scaleMul;
  ctx.beginPath();
  ctx.moveTo(chest.x - 2, chest.y + 2);
  ctx.lineTo(elbows.x - 3 + armSwing * 0.6, elbows.y + 2);
  ctx.lineTo(hands.x - 2 + armSwing, hands.y + 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Back leg
  ctx.strokeStyle = style.secondaryColor;
  ctx.globalAlpha = 0.75;
  ctx.lineWidth = 9.5 * scaleMul;
  ctx.beginPath();
  ctx.moveTo(hips.x - 2, hips.y + 2);
  ctx.lineTo(backKneeX, backKneeY);
  ctx.stroke();
  ctx.strokeStyle = isFullSuit ? style.secondaryColor : style.skinColor;
  ctx.beginPath();
  ctx.moveTo(backKneeX, backKneeY);
  ctx.lineTo(backFootX, backFootY);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Front leg
  ctx.strokeStyle = style.secondaryColor;
  ctx.lineWidth = 10 * scaleMul;
  ctx.beginPath();
  ctx.moveTo(hips.x, hips.y);
  ctx.lineTo(frontKneeX, frontKneeY);
  ctx.stroke();

  ctx.strokeStyle = isFullSuit ? style.secondaryColor : style.skinColor;
  ctx.lineWidth = 8.5 * scaleMul;
  ctx.beginPath();
  ctx.moveTo(frontKneeX, frontKneeY);
  ctx.lineTo(frontFootX, frontFootY);
  ctx.stroke();

  // Shoes (with shoeStyle customization)
  const shoeBase =
    style.shoeStyle === 'gold'
      ? '#FBBF24'
      : style.shoeStyle === 'neon'
      ? '#0F172A'
      : style.shoeStyle === 'rocket'
      ? '#DC2626'
      : '#F8FAFC';
  const shoeAccent =
    style.shoeStyle === 'gold'
      ? '#FEF3C7'
      : style.shoeStyle === 'neon'
      ? '#22D3EE'
      : style.shoeStyle === 'rocket'
      ? '#FBBF24'
      : style.primaryColor;

  ctx.fillStyle = shoeBase;
  ctx.beginPath();
  ctx.arc(frontFootX, frontFootY, 5.5 * scaleMul, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = shoeAccent;
  ctx.beginPath();
  ctx.arc(frontFootX + 2, frontFootY, 3.5 * scaleMul, 0, Math.PI * 2);
  ctx.fill();

  // Torso
  ctx.strokeStyle = style.primaryColor;
  ctx.lineWidth = 15 * scaleMul;
  ctx.beginPath();
  ctx.moveTo(hips.x, hips.y);
  ctx.lineTo(chest.x, chest.y);
  ctx.stroke();

  // Special outfit chest emblem
  if (style.outfit === 'void_walker') {
    ctx.fillStyle = '#22D3EE';
    ctx.beginPath();
    ctx.arc((hips.x + chest.x) * 0.5, (hips.y + chest.y) * 0.5, 3.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (style.outfit === 'bunker_spec') {
    ctx.strokeStyle = '#18181B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(hips.x - 4, hips.y - 10);
    ctx.lineTo(chest.x + 4, chest.y + 8);
    ctx.stroke();
  }

  // Belt / Waist detail
  ctx.fillStyle = style.secondaryColor;
  ctx.beginPath();
  ctx.arc(hips.x, hips.y, 7.5 * scaleMul, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.save();
  ctx.translate(head.x, head.y);
  ctx.rotate(torsoAngle + Math.PI * 0.5);

  ctx.fillStyle = style.skinColor;
  ctx.beginPath();
  ctx.arc(0, 0, 10.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = style.hairColor;
  ctx.beginPath();
  ctx.arc(-1.5, -2, 10.5, Math.PI * 0.9, Math.PI * 2.05);
  ctx.fill();

  if (style.outfit === 'gold' || style.accessory === 'crown') {
    ctx.fillStyle = '#FBBF24';
    ctx.beginPath();
    ctx.moveTo(-7, -9);
    ctx.lineTo(-4, -15.5);
    ctx.lineTo(0, -10.5);
    ctx.lineTo(4, -15.5);
    ctx.lineTo(7, -9);
    ctx.closePath();
    ctx.fill();
  }

  if (style.accessory === 'halo') {
    ctx.strokeStyle = '#5EEAD4';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, -14.5, 9, 2.8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (style.accessory === 'headphones') {
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -1, 11.5, Math.PI * 0.95, Math.PI * 2.05);
    ctx.stroke();
    ctx.fillStyle = style.primaryColor;
    ctx.beginPath();
    ctx.arc(-1, 0, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }

  if (style.headband) {
    ctx.fillStyle = style.primaryColor;
    ctx.fillRect(-10.5, -4, 21, 4);
    const tailDriftX = Math.max(-10, Math.min(4, -vx * 0.015));
    const tailDriftY = Math.max(-6, Math.min(8, -vy * 0.012));
    ctx.strokeStyle = style.primaryColor;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-10, -2);
    ctx.lineTo(-18 + tailDriftX * 0.5, (crashed ? 4 : -5) + tailDriftY * 0.4);
    ctx.moveTo(-10, -1);
    ctx.lineTo(-16 + tailDriftX * 0.4, (crashed ? 8 : 1) + tailDriftY * 0.4);
    ctx.stroke();
  }

  // Eyes / Visor / Glasses
  ctx.fillStyle = '#0F172A';
  if (crashed) {
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#0F172A';
    ctx.beginPath();
    ctx.moveTo(3, -3);
    ctx.lineTo(6.5, 0.5);
    ctx.moveTo(6.5, -3);
    ctx.lineTo(3, 0.5);
    ctx.stroke();
  } else if (style.accessory === 'visor' || style.outfit === 'cyber') {
    ctx.fillStyle = style.outfit === 'void_walker' ? '#C084FC' : '#22D3EE';
    ctx.fillRect(1.5, -3.5, 8.5, 3.8);
  } else if (style.accessory === 'glasses') {
    ctx.fillStyle = '#020617';
    ctx.fillRect(2, -3.5, 7, 3.6);
    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = 1;
    ctx.strokeRect(2, -3.5, 7, 3.6);
  } else if (style.eyeStyle === 'glow') {
    ctx.fillStyle = style.outfit === 'void_walker' ? '#E879F9' : '#38BDF8';
    ctx.beginPath();
    ctx.arc(5, -1.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (style.eyeStyle === 'fierce') {
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.moveTo(2.5, -3.2);
    ctx.lineTo(7.5, -1.6);
    ctx.lineTo(4.5, 0.2);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(5, -1.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Front arm
  ctx.strokeStyle = isFullSuit ? style.primaryColor : style.skinColor;
  ctx.lineWidth = 8 * scaleMul;
  ctx.beginPath();
  ctx.moveTo(chest.x, chest.y);
  ctx.lineTo(elbows.x - armSwing * 0.5, elbows.y);
  ctx.lineTo(hands.x - armSwing, hands.y);
  ctx.stroke();

  // Chalked hands / wristbands
  ctx.fillStyle = onBar ? '#FFFFFF' : style.skinColor;
  ctx.beginPath();
  ctx.arc(hands.x - armSwing, hands.y, 4.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

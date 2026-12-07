import { MotionSpec, Vec2 } from '../types/game';

export function getMotionPos(
  baseX: number,
  baseY: number,
  motion: MotionSpec | undefined,
  time: number
): Vec2 {
  if (!motion) return { x: baseX, y: baseY };
  const speed = motion.speed ?? 1.6;
  const phase = motion.phase ?? 0;
  const wave = Math.sin(time * speed + phase);
  return {
    x: baseX + (motion.ampX ?? 0) * wave,
    y: baseY + (motion.ampY ?? 0) * wave,
  };
}

export function getMotionVel(
  motion: MotionSpec | undefined,
  time: number
): { vx: number; vy: number } {
  if (!motion) return { vx: 0, vy: 0 };
  const speed = motion.speed ?? 1.6;
  const phase = motion.phase ?? 0;
  const dWave = speed * Math.cos(time * speed + phase);
  return {
    vx: (motion.ampX ?? 0) * dWave,
    vy: (motion.ampY ?? 0) * dWave,
  };
}

import type { PatternParams } from './PatternTypes';
import type { ObjectPool } from '../systems/ObjectPool';
import { MONSTER_BULLET_DAMAGE_BASE } from '../config/Constants';

export function aimedShot(
  x: number,
  y: number,
  targetX: number,
  targetY: number,
  pool: ObjectPool,
  params: PatternParams,
): void {
  const angle = Math.atan2(targetY - y, targetX - x);

  for (let i = 0; i < params.count; i++) {
    const bullet = pool.get();
    if (!bullet) continue;

    const offset = (i - Math.floor(params.count / 2)) * params.spread;
    const shootAngle = angle + offset;

    // Add slight inaccuracy
    const inaccuracy = (1 - Math.min(1, params.speed / 400)) * 0.2;
    const finalAngle = shootAngle + (Math.random() - 0.5) * inaccuracy;

    bullet.fire(x, y, finalAngle, params.speed, 'monster', MONSTER_BULLET_DAMAGE_BASE, params.debuffChance ? Math.random() < params.debuffChance : false);
  }
}

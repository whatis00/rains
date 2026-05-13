import type { PatternParams } from './PatternTypes';
import type { ObjectPool } from '../systems/ObjectPool';
import { MONSTER_BULLET_DAMAGE_BASE } from '../config/Constants';

export function coneSpread(
  x: number,
  y: number,
  targetX: number,
  targetY: number,
  pool: ObjectPool,
  params: PatternParams,
): void {
  const baseAngle = Math.atan2(targetY - y, targetX - x);
  const spreadAngle = params.spread;

  for (let i = 0; i < params.count; i++) {
    const bullet = pool.get();
    if (!bullet) continue;

    const offset = (i / (params.count - 1) - 0.5) * spreadAngle;
    bullet.fire(x, y, baseAngle + offset, params.speed, 'monster', MONSTER_BULLET_DAMAGE_BASE, params.debuffChance ? Math.random() < params.debuffChance : false);
  }
}

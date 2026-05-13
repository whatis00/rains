import type { PatternParams } from './PatternTypes';
import type { ObjectPool } from '../systems/ObjectPool';
import { MONSTER_BULLET_DAMAGE_BASE } from '../config/Constants';

let rotationOffset = 0;

export function circularBurst(
  x: number,
  y: number,
  pool: ObjectPool,
  params: PatternParams,
): void {
  const step = (2 * Math.PI) / params.count;

  // Rotate the burst slightly each time for visual variety
  rotationOffset += 0.15;

  for (let i = 0; i < params.count; i++) {
    const bullet = pool.get();
    if (!bullet) continue;

    const angle = i * step + rotationOffset;
    bullet.fire(x, y, angle, params.speed, 'monster', MONSTER_BULLET_DAMAGE_BASE, params.debuffChance ? Math.random() < params.debuffChance : false);
  }
}

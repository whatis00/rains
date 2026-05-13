import type { PatternParams } from './PatternTypes';
import type { ObjectPool } from '../systems/ObjectPool';
import { MONSTER_BULLET_DAMAGE_BASE } from '../config/Constants';

const spiralAngles = new Map<number, number>();

export function spiralStream(
  x: number,
  y: number,
  pool: ObjectPool,
  params: PatternParams,
  monsterId: number,
): void {
  let angle = spiralAngles.get(monsterId) ?? 0;

  const bullet = pool.get();
  if (bullet) {
    bullet.fire(x, y, angle, params.speed, 'monster', MONSTER_BULLET_DAMAGE_BASE, params.debuffChance ? Math.random() < params.debuffChance : false);
  }

  angle += params.rotationStep;
  if (angle > Math.PI * 2) angle -= Math.PI * 2;
  spiralAngles.set(monsterId, angle);
}

export function resetSpiralAngle(monsterId: number): void {
  spiralAngles.delete(monsterId);
}

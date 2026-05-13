import type { PatternType, PatternParams } from '../patterns/PatternTypes';
import type { ObjectPool } from './ObjectPool';
import { aimedShot } from '../patterns/AimedShot';
import { circularBurst } from '../patterns/CircularBurst';
import { spiralStream } from '../patterns/SpiralStream';
import { coneSpread } from '../patterns/ConeSpread';

export class PatternFactory {
  static create(
    type: PatternType,
    x: number,
    y: number,
    targetX: number,
    targetY: number,
    pool: ObjectPool,
    params: PatternParams,
    monsterId = 0,
  ): void {
    switch (type) {
      case 'aimed':
        aimedShot(x, y, targetX, targetY, pool, params);
        break;
      case 'circular':
        circularBurst(x, y, pool, params);
        break;
      case 'spiral':
        spiralStream(x, y, pool, params, monsterId);
        break;
      case 'cone':
        coneSpread(x, y, targetX, targetY, pool, params);
        break;
    }
  }
}

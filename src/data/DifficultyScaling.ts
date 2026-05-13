import {
  DIFFICULTY_BULLET_SPEED_PER_LEVEL,
  DIFFICULTY_MONSTER_HP_PER_LEVEL,
  DIFFICULTY_COOLDOWN_PER_LEVEL,
  DIFFICULTY_MONSTER_COUNT_PER_LEVEL,
  DIFFICULTY_BULLET_COUNT_PER_LEVEL,
} from '../config/Constants';

export function bulletSpeedMultiplier(level: number): number {
  return 1.0 + (level - 1) * DIFFICULTY_BULLET_SPEED_PER_LEVEL;
}

export function monsterHpMultiplier(level: number): number {
  return 1.0 + (level - 1) * DIFFICULTY_MONSTER_HP_PER_LEVEL;
}

export function cooldownMultiplier(level: number): number {
  return Math.max(0.4, 1.0 - (level - 1) * DIFFICULTY_COOLDOWN_PER_LEVEL);
}

export function monsterCountMultiplier(level: number): number {
  return 1.0 + (level - 1) * DIFFICULTY_MONSTER_COUNT_PER_LEVEL;
}

export function bulletCountMultiplier(level: number): number {
  return 1.0 + (level - 1) * DIFFICULTY_BULLET_COUNT_PER_LEVEL;
}


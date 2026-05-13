export const GAME_WIDTH = 800;
export const GAME_HEIGHT = 600;

// Player
export const PLAYER_SPEED = 200;
export const PLAYER_MAX_HP = 100;
export const PLAYER_SHOOT_COOLDOWN = 250;
export const PLAYER_INVINCIBLE_MS = 1000;
export const PLAYER_BULLET_SPEED = 400;
export const PLAYER_BULLET_DAMAGE = 25;
export const PLAYER_MARGIN = 16;

// Weapon levels
export const WEAPON_SPREAD = [1, 3, 5];
export const WEAPON_SPREAD_ANGLE = [0, 10, 8];
export const BASE_WEAPON_LEVEL = 2;
export const DEBUFF_BULLET_CHANCE = 0.15;
export const DEBUFF_BULLET_MIN_LEVEL = 7;

// Monsters
export const CONTACT_DAMAGE = 15;
export const MONSTER_BULLET_DAMAGE_BASE = 10;

// Object pool sizes
export const PLAYER_BULLET_POOL = 30;
export const MONSTER_BULLET_POOL = 200;

// Level
export const TOTAL_LEVELS = 8;
export const WAVE_BREATHER_MS = 3000;
export const LEVEL_BREATHER_MS = 1500;

export interface GameStats {
  level: number;
  wave: number;
  totalWaves: number;
  timeMs: number;
}

// Pickups
export const HEALTH_PICKUP_AMOUNT = 25;
export const PICKUP_DROP_CHANCE = 0.10;
export const POWERUP_DROP_CHANCE = 0.05;
export const POWERUP_DURATION_MS = 8000;

// Difficulty scaling per level (1.0 at level 1, scales linearly)
export const DIFFICULTY_BULLET_SPEED_PER_LEVEL = 0.11;
export const DIFFICULTY_MONSTER_HP_PER_LEVEL = 0.166;
export const DIFFICULTY_COOLDOWN_PER_LEVEL = 0.05;
export const DIFFICULTY_MONSTER_COUNT_PER_LEVEL = 0.11;
export const DIFFICULTY_BULLET_COUNT_PER_LEVEL = 0.088;

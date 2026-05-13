import Phaser, { Physics } from 'phaser';
import {
  PLAYER_SPEED,
  PLAYER_MAX_HP,
  PLAYER_SHOOT_COOLDOWN,
  PLAYER_INVINCIBLE_MS,
  PLAYER_BULLET_SPEED,
  PLAYER_BULLET_DAMAGE,
  PLAYER_MARGIN,
  GAME_WIDTH,
  GAME_HEIGHT,
  WEAPON_SPREAD,
  WEAPON_SPREAD_ANGLE,
} from '../config/Constants';
import { ObjectPool } from '../systems/ObjectPool';
import { normalize } from '../utils/MathUtils';

// Key mapping for shooting directions
const SHOOT_KEYS: Record<string, number> = {
  I: -Math.PI / 2,     // up (270°)
  K: Math.PI / 2,      // down (90°)
  J: Math.PI,          // left (180°)
  L: 0,                // right (0°)
  U: -3 * Math.PI / 4, // up-left (225°)
  O: -Math.PI / 4,     // up-right (315°)
  N: 3 * Math.PI / 4,  // down-left (135°)
  M: Math.PI / 4,      // down-right (45°)
};

export class Player extends Physics.Arcade.Sprite {
  hp: number;
  maxHp: number;
  weaponLevel: number;
  debuffed = false;
  private shootCooldown: number;
  private lastShotTime = 0;
  private invincibleTimer = 0;
  private keys: Record<string, Phaser.Input.Keyboard.Key> = {};
  private bulletPool: ObjectPool;
  private shootKeysHeld: Set<string> = new Set();

  constructor(scene: Phaser.Scene, x: number, y: number, bulletPool: ObjectPool) {
    super(scene, x, y, 'player');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setCollideWorldBounds(false);
    this.setDepth(5);

    this.hp = PLAYER_MAX_HP;
    this.maxHp = PLAYER_MAX_HP;
    this.weaponLevel = 2;
    this.shootCooldown = PLAYER_SHOOT_COOLDOWN;
    this.bulletPool = bulletPool;

    // Setup keyboard input
    const kb = scene.input.keyboard;
    if (kb) {
      // Movement keys
      this.keys['W'] = kb.addKey('W');
      this.keys['A'] = kb.addKey('A');
      this.keys['S'] = kb.addKey('S');
      this.keys['D'] = kb.addKey('D');

      // Shoot keys
      for (const key of Object.keys(SHOOT_KEYS)) {
        this.keys[key] = kb.addKey(key);
      }
    }
  }

  isInvincible(): boolean {
    return this.invincibleTimer > 0;
  }

  isAlive(): boolean {
    return this.hp > 0;
  }

  takeDamage(amount: number): void {
    if (this.invincibleTimer > 0) return;

    this.hp = Math.max(0, this.hp - amount);
    this.invincibleTimer = PLAYER_INVINCIBLE_MS;

    // Screen shake
    this.scene.cameras.main.shake(80, 0.005);

    // Flash red
    this.setTint(0xff0000);
    this.scene.time.delayedCall(100, () => {
      if (this.active) this.clearTint();
    });

    // Emit event for HUD
    this.scene.events.emit('player-hp-changed', this.hp, this.maxHp);

    if (this.hp <= 0) {
      this.scene.events.emit('player-died');
    }
  }

  heal(amount: number): void {
    this.hp = Math.min(this.maxHp, this.hp + amount);
    this.scene.events.emit('player-hp-changed', this.hp, this.maxHp);
  }

  setWeaponLevel(level: number): void {
    this.weaponLevel = Math.min(3, Math.max(1, level));
  }

  setDebuffed(value: boolean): void {
    this.debuffed = value;
    if (value) {
      this.weaponLevel = 1;
    }
  }

  clearDebuff(): void {
    this.debuffed = false;
    this.weaponLevel = 2;
  }

  resetToBase(): void {
    this.debuffed = false;
    this.weaponLevel = 2;
  }

  update(time: number, delta: number): void {
    if (!this.active) return;

    // --- Movement ---
    let vx = 0;
    let vy = 0;
    if (this.keys['W'].isDown) vy -= 1;
    if (this.keys['S'].isDown) vy += 1;
    if (this.keys['A'].isDown) vx -= 1;
    if (this.keys['D'].isDown) vx += 1;

    // Normalize diagonal movement
    const norm = normalize(vx, vy);
    this.setVelocity(norm.x * PLAYER_SPEED, norm.y * PLAYER_SPEED);

    // Clamp to play area
    this.x = Phaser.Math.Clamp(this.x, PLAYER_MARGIN, GAME_WIDTH - PLAYER_MARGIN);
    this.y = Phaser.Math.Clamp(this.y, PLAYER_MARGIN, GAME_HEIGHT - PLAYER_MARGIN);

    // --- Shooting ---
    if (time - this.lastShotTime >= this.shootCooldown) {
      for (const key of Object.keys(SHOOT_KEYS)) {
        if (this.keys[key].isDown) {
          this.fireInDirection(SHOOT_KEYS[key]);
          this.lastShotTime = time;
        }
      }
    }

    // --- Invincibility frames ---
    if (this.invincibleTimer > 0) {
      this.invincibleTimer -= delta;
      // Blink effect
      this.setAlpha(this.invincibleTimer % 200 < 100 ? 0.4 : 1.0);
      if (this.invincibleTimer <= 0) {
        this.invincibleTimer = 0;
        this.setAlpha(1);
      }
    }
  }

  private fireInDirection(baseAngle: number): void {
    const spread = WEAPON_SPREAD[this.weaponLevel - 1];
    const spreadAngleDeg = WEAPON_SPREAD_ANGLE[this.weaponLevel - 1];
    const spreadAngleRad = (spreadAngleDeg * Math.PI) / 180;

    const totalSpread = (spread - 1) * spreadAngleRad;
    const startAngle = baseAngle - totalSpread / 2;

    for (let i = 0; i < spread; i++) {
      const angle = startAngle + i * spreadAngleRad;
      const bullet = this.bulletPool.get();
      if (bullet) {
        bullet.fire(this.x, this.y, angle, PLAYER_BULLET_SPEED, 'player', PLAYER_BULLET_DAMAGE);
      }
    }
  }

  cleanup(): void {
    for (const key of Object.values(this.keys)) {
      key.destroy();
    }
  }
}

import Phaser from 'phaser';
import { Monster } from './Monster';
import { PatternFactory } from '../../systems/PatternFactory';
import type { Player } from '../Player';
import type { ObjectPool } from '../../systems/ObjectPool';
import { GAME_WIDTH, GAME_HEIGHT } from '../../config/Constants';

export class BurstMonster extends Monster {
  private teleportTimer = 0;
  private teleportInterval = 3000;
  private isWarning = false;
  private warningTimer = 0;
  private hasTeleported = false;
  private targetX = 0;
  private targetY = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    player: Player,
    bulletPool: ObjectPool,
    hpMultiplier = 1.0,
    cooldownMultiplier = 1.0,
  ) {
    const hp = Math.floor(40 * hpMultiplier);
    super(scene, x, y, 'burst', hp, 0, 3000 * cooldownMultiplier, player, bulletPool, 22);
    this.teleportInterval = 3000 / Phaser.Math.Clamp(cooldownMultiplier * 1.5, 0.5, 3);
  }

  protected updateMovement(_delta: number): void {
    // Handled by teleport logic
  }

  updateAI(time: number, delta: number): void {
    if (!this.active || !this.isAlive()) return;

    this.teleportTimer += delta;

    // Warning phase (flash before teleport)
    if (!this.isWarning && this.teleportTimer >= this.teleportInterval - 500 && !this.hasTeleported) {
      this.isWarning = true;
      this.warningTimer = 0;

      // Pick a random teleport location
      this.targetX = Phaser.Math.Between(100, GAME_WIDTH - 100);
      this.targetY = Phaser.Math.Between(80, GAME_HEIGHT - 100);
    }

    if (this.isWarning) {
      this.warningTimer += delta;
      // Flash alpha
      this.setAlpha(0.3 + 0.7 * Math.abs(Math.sin(this.warningTimer * 0.02)));
    }

    // Teleport
    if (this.teleportTimer >= this.teleportInterval) {
      this.isWarning = false;
      this.setAlpha(1);
      this.setPosition(this.targetX, this.targetY);

      // Fire circular burst!
      PatternFactory.create(
        'circular',
        this.x,
        this.y,
        0, 0,
        this.monsterBulletPool,
        {
          speed: 200,
          count: 16,
          spread: 0,
          rotationStep: 0,
          debuffChance: this.debuffChance,
        },
      );

      this.teleportTimer = 0;
      this.hasTeleported = false;
      this.lastPatternTime = time;
    }

    this.healthBar.update(this.hp / this.maxHp);
  }

  protected firePattern(): void {
    // Handled in updateAI for this monster
  }
}

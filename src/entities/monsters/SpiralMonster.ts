import { Monster } from './Monster';
import { PatternFactory } from '../../systems/PatternFactory';
import type { Player } from '../Player';
import type { ObjectPool } from '../../systems/ObjectPool';

let nextId = 0;

export class SpiralMonster extends Monster {
  private myId: number;
  private bulletsThisCycle = 0;
  private bulletsPerCycle = 24;
  private cycleTimer = 0;
  private cycleInterval = 50;
  private isFiringCycle = false;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    player: Player,
    bulletPool: ObjectPool,
    hpMultiplier = 1.0,
    cooldownMultiplier = 1.0,
  ) {
    const hp = Math.floor(50 * hpMultiplier);
    super(scene, x, y, 'spiral', hp, 0, 2500 * cooldownMultiplier, player, bulletPool, 24);
    this.myId = nextId++;
    this.bulletsPerCycle = Math.floor(24 + (hpMultiplier - 1) * 12);
    this.cycleInterval = Math.max(30, 50 / cooldownMultiplier);
  }

  protected updateMovement(_delta: number): void {
    this.y += Math.sin(this.scene.time.now * 0.002 + this.myId) * 0.3;
  }

  protected firePattern(): void {
    this.isFiringCycle = true;
    this.bulletsThisCycle = 0;
    this.cycleTimer = 0;
  }

  updateAI(time: number, delta: number): void {
    if (!this.active || !this.isAlive()) return;
    this.updateMovement(delta);

    if (this.isFiringCycle && this.player.isAlive()) {
      this.cycleTimer += delta;
      while (this.cycleTimer >= this.cycleInterval && this.bulletsThisCycle < this.bulletsPerCycle) {
        this.cycleTimer -= this.cycleInterval;
        this.bulletsThisCycle++;

        PatternFactory.create(
          'spiral',
          this.x, this.y, 0, 0,
          this.monsterBulletPool,
          {
            speed: 180,
            count: 1,
            spread: 0,
            rotationStep: (2 * Math.PI) / this.bulletsPerCycle,
            debuffChance: this.debuffChance,
          },
          this.myId,
        );
      }

      if (this.bulletsThisCycle >= this.bulletsPerCycle) {
        this.isFiringCycle = false;
        this.lastPatternTime = time;
      }
    }

    if (!this.isFiringCycle && time - this.lastPatternTime >= this.patternCooldown) {
      this.firePattern();
    }

    this.healthBar.update(this.hp / this.maxHp);
  }
}

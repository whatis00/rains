import Phaser from 'phaser';
import { Monster } from './Monster';
import { PatternFactory } from '../../systems/PatternFactory';
import type { Player } from '../Player';
import type { ObjectPool } from '../../systems/ObjectPool';
import { GAME_WIDTH } from '../../config/Constants';

const PHASE_THRESHOLDS = [0.7, 0.4];

export class BossMonster extends Monster {
  private currentPhase = 0;
  private patternIndex = 0;
  private moveDir = 1;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    player: Player,
    bulletPool: ObjectPool,
  ) {
    super(scene, x, y, 'boss', 500, 40, 1200, player, bulletPool, 40);
  }

  protected updateMovement(_delta: number): void {
    // Smooth horizontal sine-wave drift
    this.x += this.speed * this.moveDir * 0.016;
    if (this.x > GAME_WIDTH - 80) this.moveDir = -1;
    if (this.x < 80) this.moveDir = 1;

    // Bob up and down
    this.y += Math.sin(this.scene.time.now * 0.003) * 0.5;
  }

  protected firePattern(): void {
    if (!this.player.isAlive()) return;

    const phaseIndex = this.getPhaseIndex();
    const patterns = this.getPhasePatterns(phaseIndex);

    const pattern = patterns[this.patternIndex % patterns.length];
    this.patternIndex++;

    switch (pattern) {
      case 'aimed':
        PatternFactory.create('aimed', this.x, this.y, this.player.x, this.player.y, this.monsterBulletPool, {
          speed: 220 + phaseIndex * 30,
          count: 3 + phaseIndex,
          spread: 0.15 + phaseIndex * 0.05,
          rotationStep: 0,
          debuffChance: this.debuffChance,
        });
        break;
      case 'circular':
        PatternFactory.create('circular', this.x, this.y, 0, 0, this.monsterBulletPool, {
          speed: 180 + phaseIndex * 25,
          count: 16 + phaseIndex * 4,
          spread: 0,
          rotationStep: 0,
          debuffChance: this.debuffChance,
        });
        break;
      case 'spiral':
        PatternFactory.create('spiral', this.x, this.y, 0, 0, this.monsterBulletPool, {
          speed: 160 + phaseIndex * 20,
          count: 1,
          spread: 0,
          rotationStep: 0.3 + phaseIndex * 0.05,
          debuffChance: this.debuffChance,
        }, Math.floor(this.x * 1000 + this.y));
        break;
      case 'cone':
        PatternFactory.create('cone', this.x, this.y, this.player.x, this.player.y, this.monsterBulletPool, {
          speed: 200 + phaseIndex * 30,
          count: 5 + phaseIndex * 2,
          spread: 0.8 + phaseIndex * 0.2,
          rotationStep: 0,
          debuffChance: this.debuffChance,
        });
        break;
    }

    // Increase fire rate in higher phases
    this.patternCooldown = Math.max(400, 1200 - phaseIndex * 300);
  }

  private getPhaseIndex(): number {
    const hpPercent = this.hp / this.maxHp;
    let phase = 0;
    for (const threshold of PHASE_THRESHOLDS) {
      if (hpPercent <= threshold) phase++;
    }
    if (phase !== this.currentPhase) {
      this.currentPhase = phase;
      this.scene.cameras.main.shake(200, 0.01);
      this.scene.events.emit('boss-phase-change', phase + 1);
    }
    return phase;
  }

  private getPhasePatterns(phase: number): string[] {
    if (phase === 0) return ['aimed', 'cone'];
    if (phase === 1) return ['aimed', 'circular', 'cone'];
    return ['aimed', 'circular', 'spiral', 'cone'];
  }

  protected die(): void {
    // Big death effect
    this.scene.cameras.main.shake(300, 0.015);
    this.scene.cameras.main.flash(500, 255, 100, 0);

    // Spawn death particles
    for (let i = 0; i < 20; i++) {
      const px = this.x + (Math.random() - 0.5) * 40;
      const py = this.y + (Math.random() - 0.5) * 40;
      const particle = this.scene.add.rectangle(px, py, 6, 6, Phaser.Math.Between(0xcc2222, 0xff8844));
      particle.setDepth(15);
      this.scene.tweens.add({
        targets: particle,
        x: px + (Math.random() - 0.5) * 120,
        y: py + (Math.random() - 0.5) * 120,
        alpha: 0,
        scale: 0,
        duration: Phaser.Math.Between(300, 700),
        onComplete: () => particle.destroy(),
      });
    }

    super.die();
  }
}

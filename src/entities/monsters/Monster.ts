import Phaser, { Physics } from 'phaser';
import { HealthBar } from '../../ui/HealthBar';
import type { Player } from '../Player';
import type { ObjectPool } from '../../systems/ObjectPool';

export abstract class Monster extends Physics.Arcade.Sprite {
  hp: number;
  maxHp: number;
  speed: number;
  protected patternCooldown: number;
  protected lastPatternTime = 0;
  protected healthBar: HealthBar;
  protected debuffChance = 0;
  protected player: Player;
  protected monsterBulletPool: ObjectPool;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    texture: string,
    hp: number,
    speed: number,
    patternCooldown: number,
    player: Player,
    bulletPool: ObjectPool,
    healthBarWidth = 30,
  ) {
    super(scene, x, y, texture);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.hp = hp;
    this.maxHp = hp;
    this.speed = speed;
    this.patternCooldown = patternCooldown;
    this.player = player;
    this.monsterBulletPool = bulletPool;
    this.healthBar = new HealthBar(scene, this, healthBarWidth, -16);
    this.setDepth(4);
  }

  setDebuffChance(chance: number): void {
    this.debuffChance = chance;
  }

  protected fireBullet(x: number, y: number, angle: number, speed: number, damage: number): void {
    const bullet = this.monsterBulletPool.get();
    if (!bullet) return;
    const isDebuff = this.debuffChance > 0 && Math.random() < this.debuffChance;
    bullet.fire(x, y, angle, speed, 'monster', damage, isDebuff);
  }

  isAlive(): boolean {
    return this.hp > 0;
  }

  takeDamage(amount: number): void {
    this.hp = Math.max(0, this.hp - amount);
    this.healthBar.update(this.hp / this.maxHp);

    // Flash white
    this.setTint(0xffffff);
    this.scene.time.delayedCall(60, () => {
      if (this.active) this.clearTint();
    });

    if (this.hp <= 0) {
      this.die();
    }
  }

  protected die(): void {
    // Death particles
    for (let i = 0; i < 6; i++) {
      const px = this.x + (Math.random() - 0.5) * 20;
      const py = this.y + (Math.random() - 0.5) * 20;
      const p = this.scene.add.rectangle(px, py, 4, 4, Phaser.Math.Between(0x888888, 0xcccccc));
      p.setDepth(12);
      this.scene.tweens.add({
        targets: p,
        x: px + (Math.random() - 0.5) * 60,
        y: py + (Math.random() - 0.5) * 60,
        alpha: 0,
        scale: 0,
        duration: Phaser.Math.Between(200, 500),
        onComplete: () => p.destroy(),
      });
    }

    this.healthBar.destroy();
    this.setActive(false);
    this.setVisible(false);
    if (this.body) {
      this.body.enable = false;
    }
    this.scene.events.emit('monster-killed', this);
  }

  updateAI(time: number, delta: number): void {
    if (!this.active || !this.isAlive()) return;

    this.updateMovement(delta);

    if (time - this.lastPatternTime >= this.patternCooldown && this.player.isAlive()) {
      this.firePattern();
      this.lastPatternTime = time;
    }

    this.healthBar.update(this.hp / this.maxHp);
  }

  protected abstract updateMovement(delta: number): void;
  protected abstract firePattern(): void;
}

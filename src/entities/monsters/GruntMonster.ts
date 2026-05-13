import { Monster } from './Monster';
import type { Player } from '../Player';
import type { ObjectPool } from '../../systems/ObjectPool';
import { MONSTER_BULLET_DAMAGE_BASE } from '../../config/Constants';

export class GruntMonster extends Monster {
  private bulletSpeed: number;
  private bulletCount: number;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    player: Player,
    bulletPool: ObjectPool,
    hpMultiplier = 1.0,
    cooldownMultiplier = 1.0,
  ) {
    const hp = Math.floor(30 * hpMultiplier);
    const speed = 60 + (hpMultiplier - 1) * 20;
    const patternCooldown = 1500 * cooldownMultiplier;
    super(scene, x, y, 'grunt', hp, speed, patternCooldown, player, bulletPool);
    this.bulletSpeed = 200 * (1 + (hpMultiplier - 1) * 0.5);
    this.bulletCount = hpMultiplier >= 2.0 ? 3 : 1;
  }

  protected updateMovement(_delta: number): void {
    const dx = this.player.x - this.x;
    const dy = this.player.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist > 150) {
      this.setVelocity(
        (dx / dist) * this.speed,
        (dy / dist) * this.speed,
      );
    } else if (dist < 100) {
      this.setVelocity(
        (-dx / dist) * this.speed * 0.5,
        (-dy / dist) * this.speed * 0.5,
      );
    } else {
      const perpX = -dy / dist;
      const perpY = dx / dist;
      const strafeDir = Math.sin(this.scene.time.now * 0.002) > 0 ? 1 : -1;
      this.setVelocity(perpX * this.speed * 0.4 * strafeDir, perpY * this.speed * 0.4 * strafeDir);
    }
  }

  protected firePattern(): void {
    if (!this.player.isAlive()) return;

    const baseAngle = Math.atan2(this.player.y - this.y, this.player.x - this.x);
    const spread = 0.1;
    const totalSpread = (this.bulletCount - 1) * spread;
    const startAngle = baseAngle - totalSpread / 2;

    for (let i = 0; i < this.bulletCount; i++) {
      const angle = startAngle + i * spread;
      this.fireBullet(this.x, this.y, angle, this.bulletSpeed, MONSTER_BULLET_DAMAGE_BASE);
    }
  }
}

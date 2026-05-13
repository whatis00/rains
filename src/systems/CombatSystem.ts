import type Phaser from 'phaser';
import type { Projectile } from '../entities/Projectile';
import type { Player } from '../entities/Player';
import type { Monster } from '../entities/monsters/Monster';
import { CONTACT_DAMAGE } from '../config/Constants';

type ArcadeCollisionPair = [
  Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Physics.Arcade.Body | Phaser.Physics.Arcade.StaticBody | Phaser.Tilemaps.Tile,
  Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Physics.Arcade.Body | Phaser.Physics.Arcade.StaticBody | Phaser.Tilemaps.Tile,
];

export class CombatSystem {
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  onBulletHitMonster = (bulletObj: ArcadeCollisionPair[0], monsterObj: ArcadeCollisionPair[1]): void => {
    const bullet = bulletObj as unknown as Projectile;
    const monster = monsterObj as unknown as Monster;

    if (bullet.ownerTag !== 'player') return;
    if (!monster.isAlive()) return;

    monster.takeDamage(bullet.damage);
    bullet.kill();

    this.spawnDamageNumber(monster.x, monster.y - 16, bullet.damage);
  };

  onBulletHitPlayer = (playerObj: ArcadeCollisionPair[0], bulletObj: ArcadeCollisionPair[1]): void => {
    const player = playerObj as unknown as Player;
    const bullet = bulletObj as unknown as Projectile;

    if (bullet.ownerTag !== 'monster') return;
    if (player.isInvincible()) return;

    player.takeDamage(bullet.damage);

    if (bullet.isDebuff && !player.debuffed) {
      player.setDebuffed(true);
      this.scene.events.emit('player-debuffed');
    }

    bullet.kill();

    this.spawnDamageNumber(player.x, player.y - 24, bullet.damage);
  };

  onPlayerMonsterContact = (playerObj: ArcadeCollisionPair[0], monsterObj: ArcadeCollisionPair[1]): void => {
    const player = playerObj as unknown as Player;
    const monster = monsterObj as unknown as Monster;

    if (player.isInvincible()) return;
    if (!monster.isAlive()) return;

    player.takeDamage(CONTACT_DAMAGE);

    // Knockback
    const angle = Math.atan2(player.y - monster.y, player.x - monster.x);
    player.setVelocity(Math.cos(angle) * 250, Math.sin(angle) * 250);
    this.scene.time.delayedCall(150, () => {
      player.setVelocity(0, 0);
    });

    this.spawnDamageNumber(player.x, player.y - 24, CONTACT_DAMAGE);
  };

  private spawnDamageNumber(x: number, y: number, amount: number): void {
    const color = amount >= 20 ? '#ff4444' : '#ffaa44';
    const text = this.scene.add.text(x + (Math.random() - 0.5) * 30, y, `-${amount}`, {
      fontSize: '14px',
      color,
      fontFamily: 'monospace',
      fontStyle: 'bold',
    });
    text.setOrigin(0.5);
    text.setDepth(20);

    this.scene.tweens.add({
      targets: text,
      y: y - 30,
      alpha: 0,
      duration: 600,
      ease: 'power2',
      onComplete: () => text.destroy(),
    });
  }
}

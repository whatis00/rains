import { Physics } from 'phaser';
import { Projectile } from '../entities/Projectile';

export class ObjectPool {
  private group: Physics.Arcade.Group;

  constructor(
    scene: Phaser.Scene,
    textureKey: string,
    maxSize: number,
  ) {
    this.group = scene.physics.add.group({
      classType: Projectile,
      maxSize,
      active: false,
      visible: false,
      runChildUpdate: true,
    });

    // Pre-populate
    for (let i = 0; i < maxSize; i++) {
      const bullet = new Projectile(scene, -100, -100, textureKey);
      this.group.add(bullet, true);
      bullet.setActive(false).setVisible(false);
    }
  }

  get(): Projectile | null {
    const bullet = this.group.getFirstDead(false) as Projectile | null;
    return bullet;
  }

  getGroup(): Physics.Arcade.Group {
    return this.group;
  }

  countActive(): number {
    return this.group.countActive(true);
  }
}

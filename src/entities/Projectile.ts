import { Physics } from 'phaser';

export class Projectile extends Physics.Arcade.Sprite {
  ownerTag: 'player' | 'monster' = 'player';
  damage = 10;
  isDebuff = false;
  lifespan = 0;
  private defaultTexture = '';

  constructor(scene: Phaser.Scene, x: number, y: number, texture: string) {
    super(scene, x, y, texture);
    this.defaultTexture = texture;
  }

  fire(
    x: number,
    y: number,
    angle: number,
    speed: number,
    ownerTag: 'player' | 'monster',
    damage = 10,
    isDebuff = false,
  ): void {
    this.body!.reset(x, y);
    this.setActive(true);
    this.setVisible(true);
    this.ownerTag = ownerTag;
    this.damage = damage;
    this.lifespan = 3000;
    this.isDebuff = isDebuff;

    if (isDebuff) {
      this.setTexture('bullet-debuff');
    } else if (this.texture.key !== this.defaultTexture) {
      this.setTexture(this.defaultTexture);
    }

    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed;
    this.setVelocity(vx, vy);
    this.setRotation(angle);
  }

  preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);

    this.lifespan -= delta;
    if (this.lifespan <= 0) {
      this.kill();
      return;
    }

    // Deactivate if out of bounds
    const margin = 50;
    if (
      this.x < -margin ||
      this.x > 800 + margin ||
      this.y < -margin ||
      this.y > 600 + margin
    ) {
      this.kill();
    }
  }

  kill(): void {
    this.setActive(false);
    this.setVisible(false);
    this.setVelocity(0, 0);
    this.body!.reset(-100, -100);
    if (this.isDebuff) {
      this.isDebuff = false;
      this.setTexture(this.defaultTexture);
    }
  }
}

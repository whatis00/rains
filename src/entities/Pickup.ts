import Phaser from 'phaser';
import {
  HEALTH_PICKUP_AMOUNT,
  PICKUP_DROP_CHANCE,
  POWERUP_DROP_CHANCE,
} from '../config/Constants';
import type { Player } from './Player';

export type PickupType = 'health' | 'powerup';

export class Pickup extends Phaser.Physics.Arcade.Sprite {
  pickupType: PickupType;
  private lifespan = 8000;

  constructor(scene: Phaser.Scene, x: number, y: number, type: PickupType) {
    super(scene, x, y, type === 'health' ? 'health-pickup' : 'bullet-player');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.pickupType = type;
    this.setDepth(3);

    // Visual distinction for powerup
    if (type === 'powerup') {
      this.setTint(0xffdd00);
      this.setScale(1.5);
    }

    // Float animation
    scene.tweens.add({
      targets: this,
      y: y - 8,
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inout',
    });
  }

  preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    this.lifespan -= delta;
    if (this.lifespan <= 0) {
      this.destroy();
    }
  }

  apply(player: Player): void {
    if (this.pickupType === 'health') {
      player.heal(HEALTH_PICKUP_AMOUNT);
    } else if (this.pickupType === 'powerup') {
      if (player.debuffed) {
        player.clearDebuff();
      } else {
        player.setWeaponLevel(3);
      }
    }
    this.destroy();
  }

  static tryDrop(scene: Phaser.Scene, x: number, y: number, group?: Phaser.Physics.Arcade.Group): void {
    const roll = Math.random();

    let pickup: Pickup | null = null;
    if (roll < POWERUP_DROP_CHANCE) {
      pickup = new Pickup(scene, x, y, 'powerup');
    } else if (roll < PICKUP_DROP_CHANCE + POWERUP_DROP_CHANCE) {
      pickup = new Pickup(scene, x, y, 'health');
    }

    if (pickup && group) {
      group.add(pickup);
    }
  }
}

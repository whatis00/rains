import Phaser from 'phaser';

export class HealthBar {
  private graphics: Phaser.GameObjects.Graphics;
  private parent: Phaser.GameObjects.Sprite;
  private barWidth: number;
  private offsetY: number;

  constructor(
    scene: Phaser.Scene,
    parent: Phaser.GameObjects.Sprite,
    width = 30,
    offsetY = -16,
  ) {
    this.parent = parent;
    this.barWidth = width;
    this.offsetY = offsetY;
    this.graphics = scene.add.graphics();
    this.graphics.setDepth(10);
  }

  update(percent: number): void {
    this.graphics.clear();
    const x = this.parent.x - this.barWidth / 2;
    const y = this.parent.y + this.offsetY;
    const h = 4;

    // Background
    this.graphics.fillStyle(0x333333, 0.8);
    this.graphics.fillRect(x, y, this.barWidth, h);

    // Foreground
    const color = percent > 0.6 ? 0x00ff00 : percent > 0.3 ? 0xffff00 : 0xff0000;
    this.graphics.fillStyle(color, 1);
    this.graphics.fillRect(x, y, Math.max(0, this.barWidth * percent), h);
  }

  destroy(): void {
    this.graphics.destroy();
  }
}

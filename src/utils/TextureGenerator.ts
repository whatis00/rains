import type { Scene } from 'phaser';

export function generateAllTextures(scene: Scene): void {
  generatePlayerTexture(scene);
  generateGruntTexture(scene);
  generateSpiralTexture(scene);
  generateBurstTexture(scene);
  generateBossTexture(scene);
  generatePlayerBullet(scene);
  generateMonsterBullet(scene);
  generateDebuffBullet(scene);
  generateHealthPickup(scene);
  generateParticle(scene);
  generateGridBackground(scene);
}

function generatePlayerTexture(scene: Scene): void {
  const g = scene.make.graphics(undefined, false);
  // Body
  g.fillStyle(0x4488ff);
  g.fillRect(4, 0, 8, 8);     // head
  g.fillRect(2, 8, 12, 10);   // torso
  g.fillRect(2, 18, 4, 6);    // left leg
  g.fillRect(10, 18, 4, 6);   // right leg
  // Eyes
  g.fillStyle(0xffffff);
  g.fillRect(5, 2, 2, 2);
  g.fillRect(9, 2, 2, 2);
  g.fillStyle(0x000000);
  g.fillRect(6, 3, 1, 1);
  g.fillRect(10, 3, 1, 1);
  g.generateTexture('player', 16, 24);
  g.destroy();
}

function generateGruntTexture(scene: Scene): void {
  const g = scene.make.graphics(undefined, false);
  g.fillStyle(0xcc3333);
  g.fillRect(0, 4, 16, 12);   // body
  g.fillStyle(0xff6666);
  g.fillRect(2, 0, 4, 4);     // left eye stalk
  g.fillRect(10, 0, 4, 4);    // right eye stalk
  g.fillStyle(0xffffff);
  g.fillRect(3, 0, 2, 2);     // left eye
  g.fillRect(11, 0, 2, 2);    // right eye
  g.generateTexture('grunt', 16, 16);
  g.destroy();
}

function generateSpiralTexture(scene: Scene): void {
  const g = scene.make.graphics(undefined, false);
  g.fillStyle(0x9933cc);
  g.fillRect(2, 2, 16, 16);   // main body
  g.fillStyle(0xcc66ff);
  g.fillRect(0, 0, 6, 6);     // top-left eye
  g.fillRect(14, 0, 6, 6);    // top-right eye
  g.fillRect(0, 14, 6, 6);    // bottom-left eye
  g.fillRect(14, 14, 6, 6);   // bottom-right eye
  g.fillStyle(0xffffff);
  g.fillRect(1, 1, 3, 3);
  g.fillRect(15, 1, 3, 3);
  g.fillRect(1, 15, 3, 3);
  g.fillRect(15, 15, 3, 3);
  g.generateTexture('spiral', 20, 20);
  g.destroy();
}

function generateBurstTexture(scene: Scene): void {
  const g = scene.make.graphics(undefined, false);
  g.fillStyle(0xccaa00);
  g.fillRect(3, 3, 12, 12);   // core
  g.fillStyle(0xffdd44);
  g.fillRect(0, 0, 6, 6);     // top-left
  g.fillRect(12, 0, 6, 6);    // top-right
  g.fillRect(0, 12, 6, 6);    // bottom-left
  g.fillRect(12, 12, 6, 6);   // bottom-right
  g.fillStyle(0xffffff);
  g.fillRect(5, 5, 3, 3);
  g.fillRect(11, 5, 2, 2);
  g.generateTexture('burst', 18, 18);
  g.destroy();
}

function generateBossTexture(scene: Scene): void {
  const g = scene.make.graphics(undefined, false);
  // Body
  g.fillStyle(0x881111);
  g.fillRect(6, 0, 20, 24);
  // Spikes
  g.fillStyle(0xcc2222);
  g.fillRect(0, 4, 8, 6);
  g.fillRect(24, 4, 8, 6);
  g.fillRect(10, 20, 12, 12);
  // Eyes
  g.fillStyle(0xffff00);
  g.fillRect(8, 6, 5, 5);
  g.fillRect(19, 6, 5, 5);
  g.fillStyle(0x000000);
  g.fillRect(10, 8, 2, 2);
  g.fillRect(21, 8, 2, 2);
  // Mouth
  g.fillStyle(0x000000);
  g.fillRect(12, 14, 8, 3);
  g.generateTexture('boss', 32, 32);
  g.destroy();
}

function generatePlayerBullet(scene: Scene): void {
  const g = scene.make.graphics(undefined, false);
  g.fillStyle(0x00ffff);
  g.fillRect(0, 0, 6, 6);
  g.fillStyle(0x88ffff);
  g.fillRect(1, 1, 4, 4);
  g.generateTexture('bullet-player', 6, 6);
  g.destroy();
}

function generateMonsterBullet(scene: Scene): void {
  const g = scene.make.graphics(undefined, false);
  g.fillStyle(0xff8800);
  g.fillRect(0, 0, 6, 6);
  g.fillStyle(0xffaa44);
  g.fillRect(1, 1, 4, 4);
  g.generateTexture('bullet-monster', 6, 6);
  g.destroy();
}

function generateDebuffBullet(scene: Scene): void {
  const g = scene.make.graphics(undefined, false);
  g.fillStyle(0xcc44ff);
  g.fillRect(0, 0, 6, 6);
  g.fillStyle(0xee88ff);
  g.fillRect(1, 1, 4, 4);
  g.generateTexture('bullet-debuff', 6, 6);
  g.destroy();
}

function generateHealthPickup(scene: Scene): void {
  const g = scene.make.graphics(undefined, false);
  g.fillStyle(0x00cc44);
  g.fillRect(4, 0, 4, 12);   // vertical bar
  g.fillRect(0, 4, 12, 4);   // horizontal bar
  g.fillStyle(0x44ff88);
  g.fillRect(5, 1, 2, 10);
  g.fillRect(1, 5, 10, 2);
  g.generateTexture('health-pickup', 12, 12);
  g.destroy();
}

function generateParticle(scene: Scene): void {
  const g = scene.make.graphics(undefined, false);
  g.fillStyle(0xffffff);
  g.fillRect(0, 0, 4, 4);
  g.generateTexture('particle', 4, 4);
  g.destroy();
}

function generateGridBackground(scene: Scene): void {
  const g = scene.make.graphics(undefined, false);
  // Dark navy background
  g.fillStyle(0x1a1a2e);
  g.fillRect(0, 0, 64, 64);
  // Grid lines
  g.lineStyle(1, 0x222244);
  g.strokeRect(0, 0, 64, 64);
  g.generateTexture('background-tile', 64, 64);
  g.destroy();
}

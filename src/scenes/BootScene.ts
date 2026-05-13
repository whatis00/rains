import { Scene } from 'phaser';
import { generateAllTextures } from '../utils/TextureGenerator';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/Constants';

export class BootScene extends Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  create(): void {
    const text = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'Loading...', {
      fontSize: '24px', color: '#ffffff', fontFamily: 'monospace',
    });
    text.setOrigin(0.5);

    // Generate all procedural textures
    generateAllTextures(this);

    // Transition to menu
    this.time.delayedCall(300, () => {
      this.scene.start('MenuScene');
    });
  }
}

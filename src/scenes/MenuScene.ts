import { Scene } from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/Constants';

export class MenuScene extends Scene {
  private startText!: Phaser.GameObjects.Text;
  private blinkTimer = 0;

  constructor() {
    super({ key: 'MenuScene' });
  }

  init(): void {
    this.blinkTimer = 0;
  }

  create(): void {
    // Background
    this.cameras.main.setBackgroundColor('#0a0a1a');

    // Title
    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 80, 'DODGE & SHOOT', {
      fontSize: '48px',
      color: '#4488ff',
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    // Subtitle
    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 30, 'Pixel Edition', {
      fontSize: '18px',
      color: '#8899cc',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    // Controls info
    const controls = [
      'W A S D  -  Move',
      'I J K L  -  Shoot (4 directions)',
      'U O N M  -  Shoot (diagonals)',
    ];
    controls.forEach((line, i) => {
      this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 40 + i * 25, line, {
        fontSize: '14px',
        color: '#667788',
        fontFamily: 'monospace',
      }).setOrigin(0.5);
    });

    // Start prompt (blinking)
    this.startText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 150, 'Press ENTER to Start', {
      fontSize: '20px',
      color: '#ffffff',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    const kb = this.input.keyboard;
    if (!kb) return;

    const enterKey = kb.addKey('ENTER');
    enterKey.on('down', () => this.scene.start('GameScene'));

    // Fallback for robustness
    kb.on('keydown', (event: KeyboardEvent) => {
      if (event.key === 'Enter') {
        this.scene.start('GameScene');
      }
    });
  }

  update(_time: number, delta: number): void {
    this.blinkTimer += delta;
    if (Math.sin(this.blinkTimer * 0.004) > 0) {
      this.startText.setVisible(true);
    } else {
      this.startText.setVisible(false);
    }
  }
}

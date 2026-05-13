import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/Constants';
import type { GameStats } from '../config/Constants';

function formatTime(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export class GameOverScene extends Phaser.Scene {
  private stats: GameStats | null = null;

  constructor() {
    super({ key: 'GameOverScene' });
  }

  init(data: GameStats): void {
    this.stats = data ?? null;
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#0a0a1a');

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 100, 'GAME OVER', {
      fontSize: '48px', color: '#ff2222', fontFamily: 'monospace', fontStyle: 'bold',
    }).setOrigin(0.5);

    // Stats display
    if (this.stats) {
      const lines = [
        `Level: ${this.stats.level} / 8`,
        `Wave:  ${this.stats.wave} / ${this.stats.totalWaves}`,
        `Time:  ${formatTime(this.stats.timeMs)}`,
      ];
      lines.forEach((line, i) => {
        this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 30 + i * 28, line, {
          fontSize: '16px', color: '#ccddee', fontFamily: 'monospace',
        }).setOrigin(0.5);
      });
    }

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 70, 'Press R to Retry', {
      fontSize: '20px', color: '#ffffff', fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 110, 'Press ENTER or M for Menu', {
      fontSize: '16px', color: '#8899aa', fontFamily: 'monospace',
    }).setOrigin(0.5);

    const kb = this.input.keyboard;
    if (!kb) return;

    const rKey = kb.addKey('R');
    const enterKey = kb.addKey('ENTER');
    const mKey = kb.addKey('M');

    rKey.once('down', () => this.scene.start('GameScene'));
    enterKey.once('down', () => this.scene.start('MenuScene'));
    mKey.once('down', () => this.scene.start('MenuScene'));
  }
}

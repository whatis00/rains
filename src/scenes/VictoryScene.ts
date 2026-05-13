import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/Constants';
import type { GameStats } from '../config/Constants';

function formatTime(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export class VictoryScene extends Phaser.Scene {
  private stats: GameStats | null = null;

  constructor() {
    super({ key: 'VictoryScene' });
  }

  init(data: GameStats): void {
    this.stats = data ?? null;
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#0a0a1a');

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 120, 'VICTORY!', {
      fontSize: '52px', color: '#44ff44', fontFamily: 'monospace', fontStyle: 'bold',
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 60, 'All 8 levels cleared!', {
      fontSize: '20px', color: '#ffffff', fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 20, 'You are the champion!', {
      fontSize: '18px', color: '#ffcc44', fontFamily: 'monospace',
    }).setOrigin(0.5);

    // Stats display
    if (this.stats) {
      this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 25, `Total Time: ${formatTime(this.stats.timeMs)}`, {
        fontSize: '18px', color: '#44ff88', fontFamily: 'monospace',
      }).setOrigin(0.5);
    }

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 75, 'Press ENTER or M for Menu', {
      fontSize: '18px', color: '#8899aa', fontFamily: 'monospace',
    }).setOrigin(0.5);

    const kb = this.input.keyboard;
    if (!kb) return;

    // Key objects + 'down' events (most reliable Phaser pattern)
    const enterKey = kb.addKey('ENTER');
    const mKey = kb.addKey('M');

    enterKey.on('down', () => this.scene.start('MenuScene'));
    mKey.on('down', () => this.scene.start('MenuScene'));

    // Fallback: global keydown event
    kb.on('keydown', (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === 'm' || event.key === 'M') {
        this.scene.start('MenuScene');
      }
    });
  }
}

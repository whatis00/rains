import Phaser from 'phaser';
import { GAME_WIDTH } from '../config/Constants';

const BAR_X = 40;
const BAR_Y = 14;
const BAR_W = 200;
const BAR_H = 14;

export class HudScene extends Phaser.Scene {
  private hpBar!: Phaser.GameObjects.Graphics;
  private hpText!: Phaser.GameObjects.Text;
  private levelText!: Phaser.GameObjects.Text;
  private waveText!: Phaser.GameObjects.Text;
  private mechanicText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private debuffText!: Phaser.GameObjects.Text;
  private mechanicTimer = 0;
  private elapsed = 0;
  private running = true;
  private barBg!: Phaser.GameObjects.Rectangle;

  constructor() {
    super({ key: 'HudScene' });
  }

  init(): void {
    this.mechanicTimer = 0;
    this.elapsed = 0;
    this.running = true;
  }

  create(): void {
    // HP label
    this.add.text(BAR_X - 28, BAR_Y, 'HP', {
      fontSize: '14px', color: '#ffffff', fontFamily: 'monospace',
    }).setOrigin(0, 0.5).setDepth(100);

    // HP bar background
    this.barBg = this.add.rectangle(BAR_X, BAR_Y, BAR_W, BAR_H, 0x333333)
      .setOrigin(0, 0.5).setDepth(100);

    // HP bar foreground
    this.hpBar = this.add.graphics().setDepth(101);

    // HP text
    this.hpText = this.add.text(BAR_X + BAR_W + 12, BAR_Y, '100 / 100', {
      fontSize: '14px', color: '#ffffff', fontFamily: 'monospace',
    }).setOrigin(0, 0.5).setDepth(100);

    // Level text
    this.levelText = this.add.text(GAME_WIDTH / 2, 12, 'Level 1', {
      fontSize: '18px', color: '#ffcc44', fontFamily: 'monospace', fontStyle: 'bold',
    }).setOrigin(0.5, 0).setDepth(100);

    // Wave text
    this.waveText = this.add.text(GAME_WIDTH / 2, 34, 'Wave 1 / 3', {
      fontSize: '12px', color: '#8899aa', fontFamily: 'monospace',
    }).setOrigin(0.5, 0).setDepth(100);

    // Timer (top-right)
    this.timerText = this.add.text(GAME_WIDTH - 16, 12, '00:00', {
      fontSize: '16px', color: '#44ff88', fontFamily: 'monospace',
    }).setOrigin(1, 0).setDepth(100);

    // Mechanic intro text
    this.mechanicText = this.add.text(GAME_WIDTH / 2, 80, '', {
      fontSize: '16px', color: '#ffdd44', fontFamily: 'monospace', fontStyle: 'bold',
    }).setOrigin(0.5, 0).setDepth(100).setAlpha(0);

    // Debuff indicator
    this.debuffText = this.add.text(GAME_WIDTH / 2, 58, '', {
      fontSize: '14px', color: '#cc44ff', fontFamily: 'monospace', fontStyle: 'bold',
    }).setOrigin(0.5, 0).setDepth(100).setAlpha(0);

    // Listen for events from GameScene — off before on prevents listener leaks
    const gs = this.scene.get('GameScene');

    gs.events.off('player-hp-changed', this.updateHP, this);
    gs.events.off('level-update', this.updateLevel, this);
    gs.events.off('wave-update', this.updateWave, this);
    gs.events.off('mechanic-intro', this.showMechanic, this);
    gs.events.off('player-died', this.onPlayerDied, this);
    gs.events.off('victory', this.onVictory, this);
    gs.events.off('player-debuffed', this.showDebuff, this);

    gs.events.on('player-hp-changed', this.updateHP, this);
    gs.events.on('level-update', this.updateLevel, this);
    gs.events.on('wave-update', this.updateWave, this);
    gs.events.on('mechanic-intro', this.showMechanic, this);
    gs.events.on('player-died', this.onPlayerDied, this);
    gs.events.on('victory', this.onVictory, this);
    gs.events.on('player-debuffed', this.showDebuff, this);
  }

  update(_time: number, delta: number): void {
    if (this.mechanicTimer > 0) {
      this.mechanicTimer -= delta;
      if (this.mechanicTimer <= 0 && this.mechanicText?.active) this.mechanicText.setAlpha(0);
    }

    if (this.running && this.timerText?.active) {
      this.elapsed += delta;
      const totalSec = Math.floor(this.elapsed / 1000);
      const min = Math.floor(totalSec / 60);
      const sec = totalSec % 60;
      this.timerText.setText(`${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`);
    }
  }

  private onPlayerDied = (): void => {
    this.running = false;
  };

  private onVictory = (): void => {
    this.running = false;
  };

  private updateHP = (hp: number, maxHp: number): void => {
    if (!this.hpBar || !this.hpBar.active) return;
    this.hpBar.clear();
    const percent = Math.max(0, hp / maxHp);
    const color = percent > 0.6 ? 0x00ff44 : percent > 0.3 ? 0xffcc00 : 0xff2222;

    this.hpBar.fillStyle(color, 0.9);
    this.hpBar.fillRect(BAR_X, BAR_Y - BAR_H / 2, BAR_W * percent, BAR_H);

    this.hpBar.lineStyle(1, 0x555555, 0.5);
    this.hpBar.strokeRect(BAR_X, BAR_Y - BAR_H / 2, BAR_W, BAR_H);

    if (this.hpText?.active) this.hpText.setText(`${hp} / ${maxHp}`);
  };

  private updateLevel = (level: number, _mechanic?: string): void => {
    this.clearDebuffUI();
    if (!this.levelText || !this.levelText.active) return;
    this.levelText.setText(`Level ${level}`);
  };

  private updateWave = (current: number, total: number): void => {
    if (!this.waveText || !this.waveText.active) return;
    this.waveText.setText(`Wave ${current} / ${total}`);
  };

  private showMechanic = (text: string): void => {
    if (!this.mechanicText || !this.mechanicText.active) return;
    this.mechanicText.setText(text);
    this.mechanicText.setAlpha(1);
    this.mechanicTimer = 2500;
  };

  private clearDebuffUI = (): void => {
    if (this.debuffText?.active) this.debuffText.setAlpha(0);
  };

  private showDebuff = (): void => {
    if (!this.debuffText || !this.debuffText.active) return;
    this.debuffText.setText('WEAPON DOWN! Grab green pickup');
    this.debuffText.setAlpha(1);
  };
}

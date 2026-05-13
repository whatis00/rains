import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Monster } from '../entities/monsters/Monster';
import { GruntMonster } from '../entities/monsters/GruntMonster';
import { SpiralMonster } from '../entities/monsters/SpiralMonster';
import { BurstMonster } from '../entities/monsters/BurstMonster';
import { BossMonster } from '../entities/monsters/BossMonster';
import { ObjectPool } from './ObjectPool';
import {
  ALL_LEVELS,
  type LevelDefinition,
  type WaveDefinition,
} from '../data/LevelDefinitions';
import {
  monsterHpMultiplier,
  cooldownMultiplier,
} from '../data/DifficultyScaling';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  WAVE_BREATHER_MS,
  LEVEL_BREATHER_MS,
  DEBUFF_BULLET_CHANCE,
  DEBUFF_BULLET_MIN_LEVEL,
} from '../config/Constants';

type LevelState = 'idle' | 'spawning' | 'wave_active' | 'between_waves' | 'level_complete' | 'all_complete';

export class LevelManager {
  private scene: Phaser.Scene;
  private player: Player;
  private monsterBullets: ObjectPool;
  private monsterGroup: Phaser.Physics.Arcade.Group;

  currentLevelIndex = 0;
  currentWaveIndex = 0;
  levelState: LevelState = 'idle';
  private spawnQueue: Array<{ type: string; x: number; y: number }> = [];
  private spawnTimer = 0;
  private breathTimer = 0;

  constructor(
    scene: Phaser.Scene,
    player: Player,
    monsterBullets: ObjectPool,
    monsterGroup: Phaser.Physics.Arcade.Group,
  ) {
    this.scene = scene;
    this.player = player;
    this.monsterBullets = monsterBullets;
    this.monsterGroup = monsterGroup;
  }

  getCurrentLevel(): LevelDefinition {
    return ALL_LEVELS[this.currentLevelIndex];
  }

  start(): void {
    this.currentLevelIndex = 0;
    this.startLevel(0);
  }

  update(_time: number, delta: number): void {
    switch (this.levelState) {
      case 'spawning':
        this.spawnTimer -= delta;
        if (this.spawnTimer <= 0 && this.spawnQueue.length > 0) {
          const spawn = this.spawnQueue.shift()!;
          this.doSpawn(spawn.type, spawn.x, spawn.y);
          this.spawnTimer = this.getCurrentWave().spawnDelay;
        }
        if (this.spawnQueue.length === 0) {
          this.levelState = 'wave_active';
        }
        break;

      case 'between_waves':
        this.breathTimer -= delta;
        if (this.breathTimer <= 0) {
          this.startNextWave();
        }
        break;

      case 'wave_active':
        if (this.getActiveMonsterCount() === 0) {
          this.onWaveComplete();
        }
        break;

      case 'level_complete':
        this.breathTimer -= delta;
        if (this.breathTimer <= 0) {
          if (this.currentLevelIndex + 1 >= ALL_LEVELS.length) {
            this.levelState = 'all_complete';
            this.scene.events.emit('victory');
          } else {
            this.startLevel(this.currentLevelIndex + 1);
          }
        }
        break;
    }
  }

  onMonsterKilled(_monster: Monster): void {
    // Wave completion is checked in update
  }

  private startLevel(levelIndex: number): void {
    this.currentLevelIndex = levelIndex;
    this.currentWaveIndex = 0;
    this.player.resetToBase();

    const level = this.getCurrentLevel();
    this.scene.events.emit('level-update', level.levelNumber, level.introducesMechanic);

    // Show mechanic introduction
    if (level.introducesMechanic) {
      this.scene.events.emit('mechanic-intro', level.introducesMechanic);
    }

    this.startNextWave();
  }

  private startNextWave(): void {
    const level = this.getCurrentLevel();
    if (this.currentWaveIndex >= level.waves.length) {
      // All waves complete for this level
      this.levelState = 'level_complete';
      this.breathTimer = LEVEL_BREATHER_MS;
      this.scene.events.emit('level-complete', level.levelNumber);
      return;
    }

    const wave = level.waves[this.currentWaveIndex];
    this.scene.events.emit('wave-update', this.currentWaveIndex + 1, level.waves.length);

    // Build spawn queue
    this.spawnQueue = [];

    // Boss level special case
    if (level.levelNumber === 8) {
      this.spawnQueue.push({ type: 'boss', x: GAME_WIDTH / 2, y: 80 });
      for (let i = 0; i < 2; i++) {
        this.spawnQueue.push({
          type: 'grunt',
          x: Phaser.Math.Between(150, GAME_WIDTH - 150),
          y: Phaser.Math.Between(400, GAME_HEIGHT - 80),
        });
      }
    } else {
      const hpMult = monsterHpMultiplier(level.levelNumber);
      const cdMult = cooldownMultiplier(level.levelNumber);

      for (let i = 0; i < wave.gruntCount; i++) {
        this.spawnQueue.push({
          type: 'grunt',
          x: Phaser.Math.Between(100, GAME_WIDTH - 100),
          y: Phaser.Math.Between(60, GAME_HEIGHT / 3),
        });
      }
      for (let i = 0; i < wave.spiralCount; i++) {
        this.spawnQueue.push({
          type: 'spiral',
          x: Phaser.Math.Between(150, GAME_WIDTH - 150),
          y: Phaser.Math.Between(80, GAME_HEIGHT / 3),
        });
      }
      for (let i = 0; i < wave.burstCount; i++) {
        this.spawnQueue.push({
          type: 'burst',
          x: Phaser.Math.Between(100, GAME_WIDTH - 100),
          y: Phaser.Math.Between(60, GAME_HEIGHT / 3),
        });
      }
    }

    this.levelState = 'spawning';
    this.spawnTimer = 500;
  }

  private getCurrentWave(): WaveDefinition {
    return this.getCurrentLevel().waves[this.currentWaveIndex];
  }

  private onWaveComplete(): void {
    this.currentWaveIndex++;
    const level = this.getCurrentLevel();

    if (this.currentWaveIndex >= level.waves.length) {
      // Level complete triggered in startNextWave when we try to start next
    }

    this.levelState = 'between_waves';
    this.breathTimer = WAVE_BREATHER_MS;
  }

  private doSpawn(type: string, x: number, y: number): void {
    let monster: Monster | null = null;
    const levelNum = this.getCurrentLevel().levelNumber;
    const hpMult = monsterHpMultiplier(levelNum);
    const cdMult = cooldownMultiplier(levelNum);

    switch (type) {
      case 'grunt':
        monster = new GruntMonster(this.scene, x, y, this.player, this.monsterBullets, hpMult, cdMult);
        break;
      case 'spiral':
        monster = new SpiralMonster(this.scene, x, y, this.player, this.monsterBullets, hpMult, cdMult);
        break;
      case 'burst':
        monster = new BurstMonster(this.scene, x, y, this.player, this.monsterBullets, hpMult, cdMult);
        break;
      case 'boss':
        monster = new BossMonster(this.scene, GAME_WIDTH / 2, 80, this.player, this.monsterBullets);
        this.scene.cameras.main.shake(300, 0.01);
        break;
    }

    if (monster) {
      if (levelNum >= DEBUFF_BULLET_MIN_LEVEL) {
        monster.setDebuffChance(DEBUFF_BULLET_CHANCE);
      }
      this.monsterGroup.add(monster);
    }
  }

  private getActiveMonsterCount(): number {
    return this.monsterGroup.countActive(true);
  }
}

import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Monster } from '../entities/monsters/Monster';
import { ObjectPool } from '../systems/ObjectPool';
import { CombatSystem } from '../systems/CombatSystem';
import { LevelManager } from '../systems/LevelManager';
import { Pickup } from '../entities/Pickup';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  PLAYER_BULLET_POOL,
  MONSTER_BULLET_POOL,
  type GameStats,
} from '../config/Constants';

export class GameScene extends Phaser.Scene {
  player!: Player;
  playerBullets!: ObjectPool;
  monsterBullets!: ObjectPool;
  combatSystem!: CombatSystem;
  levelManager!: LevelManager;
  monsterGroup!: Phaser.Physics.Arcade.Group;
  pickupGroup!: Phaser.Physics.Arcade.Group;

  private pendingTransition: string | null = null;
  private elapsed = 0;

  constructor() {
    super({ key: 'GameScene' });
  }

  init(): void {
    this.pendingTransition = null;
    this.elapsed = 0;
  }

  create(): void {
    // Background
    this.add.tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'background-tile')
      .setOrigin(0, 0).setDepth(0);

    // Bullet pools
    this.playerBullets = new ObjectPool(this, 'bullet-player', PLAYER_BULLET_POOL);
    this.monsterBullets = new ObjectPool(this, 'bullet-monster', MONSTER_BULLET_POOL);

    // Player
    this.player = new Player(this, GAME_WIDTH / 2, GAME_HEIGHT - 100, this.playerBullets);

    // Monster group
    this.monsterGroup = this.physics.add.group({ runChildUpdate: false });

    // Pickup group
    this.pickupGroup = this.physics.add.group({ runChildUpdate: true });

    // Combat system
    this.combatSystem = new CombatSystem(this);

    // Collisions
    this.physics.add.overlap(
      this.playerBullets.getGroup(),
      this.monsterGroup,
      this.combatSystem.onBulletHitMonster as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      () => true, this,
    );

    this.physics.add.overlap(
      this.monsterBullets.getGroup(),
      this.player,
      this.combatSystem.onBulletHitPlayer as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      () => true, this,
    );

    this.physics.add.overlap(
      this.player,
      this.monsterGroup,
      this.combatSystem.onPlayerMonsterContact as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      () => true, this,
    );

    // Pickup collision
    this.physics.add.overlap(
      this.player,
      this.pickupGroup,
      this.onPickupCollected,
      () => true, this,
    );

    // Events — off before on prevents duplicates across scene restarts
    this.events.off('player-died', this.onPlayerDied, this);
    this.events.on('player-died', this.onPlayerDied, this);
    this.events.off('victory', this.onVictory, this);
    this.events.on('victory', this.onVictory, this);
    this.events.off('monster-killed', this.onMonsterKilled, this);
    this.events.on('monster-killed', this.onMonsterKilled, this);

    // Launch HUD before starting levels so it can receive mechanic-intro events
    this.scene.launch('HudScene');

    // Level manager
    this.levelManager = new LevelManager(this, this.player, this.monsterBullets, this.monsterGroup);
    this.levelManager.start();

    // Emit initial HP
    this.events.emit('player-hp-changed', this.player.hp, this.player.maxHp);
  }

  update(time: number, delta: number): void {
    if (this.pendingTransition) {
      const stats = this.collectStats();
      this.scene.stop('HudScene');
      this.scene.start(this.pendingTransition, stats);
      return;
    }

    if (!this.player.active || !this.player.isAlive()) return;

    if (this.player.isAlive()) {
      this.elapsed += delta;
    }

    this.player.update(time, delta);

    const monsters = this.monsterGroup.getChildren() as Monster[];
    for (const m of monsters) {
      if (m.active && m.isAlive()) {
        m.updateAI(time, delta);
      }
    }

    this.levelManager.update(time, delta);
  }

  private collectStats(): GameStats {
    const lm = this.levelManager;
    const level = lm.getCurrentLevel();
    return {
      level: lm.currentLevelIndex + 1,
      wave: Math.min(lm.currentWaveIndex + 1, level.waves.length),
      totalWaves: level.waves.length,
      timeMs: this.elapsed,
    };
  }

  private onPickupCollected = (
    _playerObj: unknown,
    pickupObj: unknown,
  ): void => {
    const pickup = (pickupObj as Phaser.Physics.Arcade.Sprite) as unknown as Pickup;
    if (pickup.active) {
      pickup.apply(this.player);
    }
  };

  private onMonsterKilled = (m: Monster): void => {
    Pickup.tryDrop(this, m.x, m.y, this.pickupGroup);
  };

  private onPlayerDied(): void {
    this.pendingTransition = 'GameOverScene';
  }

  private onVictory(): void {
    this.time.delayedCall(1000, () => {
      const stats = this.collectStats();
      this.scene.stop('HudScene');
      this.scene.start('VictoryScene', stats);
    });
  }
}

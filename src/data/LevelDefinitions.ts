export interface WaveDefinition {
  gruntCount: number;
  spiralCount: number;
  burstCount: number;
  spawnDelay: number;
}

export interface LevelDefinition {
  levelNumber: number;
  waves: WaveDefinition[];
  introducesMechanic?: string;
}

export const ALL_LEVELS: LevelDefinition[] = [
  // Level 1 - Introduction
  {
    levelNumber: 1,
    introducesMechanic: 'Dodge the red monsters!',
    waves: [
      { gruntCount: 2, spiralCount: 0, burstCount: 0, spawnDelay: 700 },
      { gruntCount: 3, spiralCount: 0, burstCount: 0, spawnDelay: 500 },
    ],
  },
  // Level 2
  {
    levelNumber: 2,
    waves: [
      { gruntCount: 3, spiralCount: 0, burstCount: 0, spawnDelay: 600 },
      { gruntCount: 5, spiralCount: 0, burstCount: 0, spawnDelay: 400 },
    ],
  },
  // Level 3 - Faster shooting
  {
    levelNumber: 3,
    introducesMechanic: 'They shoot faster now!',
    waves: [
      { gruntCount: 5, spiralCount: 0, burstCount: 0, spawnDelay: 500 },
      { gruntCount: 6, spiralCount: 0, burstCount: 0, spawnDelay: 350 },
    ],
  },
  // Level 4
  {
    levelNumber: 4,
    waves: [
      { gruntCount: 7, spiralCount: 0, burstCount: 0, spawnDelay: 400 },
      { gruntCount: 8, spiralCount: 0, burstCount: 0, spawnDelay: 280 },
    ],
  },
  // Level 5 - Spiral enemies introduced
  {
    levelNumber: 5,
    introducesMechanic: 'New enemy: Spiral shooters!',
    waves: [
      { gruntCount: 4, spiralCount: 2, burstCount: 0, spawnDelay: 500 },
      { gruntCount: 5, spiralCount: 3, burstCount: 0, spawnDelay: 350 },
    ],
  },
  // Level 6
  {
    levelNumber: 6,
    waves: [
      { gruntCount: 5, spiralCount: 3, burstCount: 0, spawnDelay: 400 },
      { gruntCount: 6, spiralCount: 4, burstCount: 0, spawnDelay: 280 },
    ],
  },
  // Level 7 - Burst enemies + debuff bullets
  {
    levelNumber: 7,
    introducesMechanic: 'New enemy: Burst teleporters! Beware purple bullets!',
    waves: [
      { gruntCount: 6, spiralCount: 3, burstCount: 3, spawnDelay: 400 },
      { gruntCount: 8, spiralCount: 4, burstCount: 4, spawnDelay: 250 },
    ],
  },
  // Level 8 - Boss
  {
    levelNumber: 8,
    introducesMechanic: 'BOSS FIGHT!',
    waves: [
      { gruntCount: 0, spiralCount: 0, burstCount: 0, spawnDelay: 0 },
    ],
  },
];

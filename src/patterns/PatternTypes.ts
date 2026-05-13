export interface PatternParams {
  speed: number;
  count: number;
  spread: number;
  rotationStep: number;
  debuffChance?: number;
}

export type PatternType = 'aimed' | 'circular' | 'spiral' | 'cone';

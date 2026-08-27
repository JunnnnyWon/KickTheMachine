export type RoundState =
  | 'BOOT'
  | 'MENU'
  | 'ROUND_INTRO'
  | 'READY'
  | 'CHARGING'
  | 'KICK_RESOLVE'
  | 'RUN_ACTIVE'
  | 'PAUSED'
  | 'ROUND_SETTLE'
  | 'RESULT';

export type EndReason = 'SUCCESS' | 'SHUTTER' | 'TIMEOUT' | 'INTERNAL_ERROR';
export type Rarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';
export type KickRating = 'WEAK' | 'GOOD' | 'PERFECT' | 'STRONG' | 'OVERCHARGE';
export type InputSource = 'keyboard' | 'mouse' | 'touch';
export type SlotBand = 'ground' | 'low' | 'high' | 'premium';
export type ObstacleId = 'can' | 'puddle' | 'box' | 'sign' | 'cart';
export type ObstacleSeverity = 'MINOR' | 'MAJOR';
export type UpgradeId = 'kick' | 'shoes' | 'luck' | 'bag';
export type ShiftLevel = 1 | 2 | 3 | 4 | 5;
export type UpgradeLevel = 0 | 1 | 2 | 3 | 4;
export type ShutterStage = 'SAFE' | 'CAUTION' | 'DANGER' | 'CRITICAL' | 'CAPTURE';
export type PlayerAnimState =
  'IDLE' | 'CHARGE' | 'KICK' | 'RUN' | 'JUMP' | 'STUMBLE' | 'SUCCESS' | 'CAPTURED';

export type SnackId =
  | 'gum_pack'
  | 'cola_can'
  | 'chips_bag'
  | 'choco_bar'
  | 'cookie_box'
  | 'energy_can'
  | 'donut_box'
  | 'icecream_cup'
  | 'golden_chips'
  | 'mystery_snack'
  | 'diamond_soda'
  | 'jackpot_crate';

export type PatternId =
  | 'P00_CLEAR'
  | 'P01_SINGLE_CAN'
  | 'P02_SINGLE_BOX'
  | 'P03_PUDDLE_ARC'
  | 'P04_SIGN_REWARD'
  | 'P05_CART_JUMP'
  | 'P06_DOUBLE_CAN'
  | 'P07_BOX_PUDDLE'
  | 'P08_HIGH_VALUE_ARC'
  | 'P09_PUDDLE_CART'
  | 'P10_GOLDEN_GATE'
  | 'P11_LOW_CART'
  | 'P12_OVERHEAD_SIGN'
  | 'P13_OVERHEAD_BOX';

export interface UpgradeLevels {
  kick: UpgradeLevel;
  shoes: UpgradeLevel;
  luck: UpgradeLevel;
  bag: UpgradeLevel;
}

export interface RoundSnapshot {
  roundIndex: number;
  seed: number;
  shift: ShiftLevel;
  upgrades: Readonly<UpgradeLevels>;
  tutorialEnabled: boolean;
}

export interface CollectedSnackRecord {
  instanceId: string;
  snackId: SnackId;
  rarity: Rarity;
  weight: number;
  awardedValue: number;
  collectedAtMs: number;
}

export interface RoundResult {
  reason: EndReason;
  success: boolean;
  seed: number;
  shift: number;
  kickRating: KickRating;
  runTimeMs: number;
  potentialValue: number;
  escapeMultiplier: number;
  coinsEarned: number;
  totalWeight: number;
  collectedCount: number;
  rarityCounts: Record<Rarity, number>;
  obstacleHits: number;
  bagFullCount: number;
  shutterGapAtEnd: number;
}

export interface SnackDefinition {
  id: SnackId;
  displayName: string;
  rarity: Rarity;
  baseValue: number;
  weight: number;
  allowedSlots: readonly SlotBand[];
}

export interface ObstacleDefinition {
  id: ObstacleId;
  displayName: string;
  sensorWidth: number;
  sensorHeight: number;
  severity: ObstacleSeverity;
  stumbleMs: number;
  stumbleMultiplier: number;
  dropCount: number;
}

export interface PatternObstacleSpec {
  id: ObstacleId;
  d: number;
  overhead?: boolean;
}

export interface PatternSnackSlot {
  band: SlotBand;
  d: number;
}

export interface PatternDefinition {
  id: PatternId;
  difficulty: 0 | 1 | 2 | 3;
  minShift: ShiftLevel;
  shift5Only: boolean;
  firstSegmentAllowed: boolean;
  obstacles: readonly PatternObstacleSpec[];
  snacks: readonly PatternSnackSlot[];
}

export interface ShiftDefinition {
  shift: ShiftLevel;
  startSpeed: number;
  acceleration: number;
  maxSpeed: number;
  minDifficulty: 0 | 1 | 2 | 3;
  maxDifficulty: 0 | 1 | 2 | 3;
  targetObstacles: number;
  fallback: readonly PatternId[];
}

export interface RarityWeights {
  COMMON: number;
  RARE: number;
  EPIC: number;
  LEGENDARY: number;
}

export interface UpgradeDefinition {
  id: UpgradeId;
  displayName: string;
  costs: readonly [number, number, number, number];
}

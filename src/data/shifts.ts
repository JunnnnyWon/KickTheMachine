import type { ShiftDefinition } from '../types/game.ts';

export const SHIFTS = [
  {
    shift: 1,
    startSpeed: 190,
    acceleration: 4.0,
    maxSpeed: 265,
    minDifficulty: 0,
    maxDifficulty: 1,
    targetObstacles: 4,
    fallback: [
      'P00_CLEAR',
      'P01_SINGLE_CAN',
      'P02_SINGLE_BOX',
      'P03_PUDDLE_ARC',
      'P00_CLEAR',
      'P01_SINGLE_CAN',
      'P02_SINGLE_BOX',
    ],
  },
  {
    shift: 2,
    startSpeed: 205,
    acceleration: 4.5,
    maxSpeed: 280,
    minDifficulty: 0,
    maxDifficulty: 2,
    targetObstacles: 5,
    fallback: [
      'P01_SINGLE_CAN',
      'P04_SIGN_REWARD',
      'P00_CLEAR',
      'P03_PUDDLE_ARC',
      'P05_CART_JUMP',
      'P01_SINGLE_CAN',
      'P02_SINGLE_BOX',
    ],
  },
  {
    shift: 3,
    startSpeed: 215,
    acceleration: 5.0,
    maxSpeed: 295,
    minDifficulty: 0,
    maxDifficulty: 2,
    targetObstacles: 6,
    fallback: [
      'P01_SINGLE_CAN',
      'P05_CART_JUMP',
      'P03_PUDDLE_ARC',
      'P06_DOUBLE_CAN',
      'P00_CLEAR',
      'P04_SIGN_REWARD',
      'P02_SINGLE_BOX',
    ],
  },
  {
    shift: 4,
    startSpeed: 225,
    acceleration: 5.5,
    maxSpeed: 310,
    minDifficulty: 0,
    maxDifficulty: 3,
    targetObstacles: 7,
    fallback: [
      'P02_SINGLE_BOX',
      'P07_BOX_PUDDLE',
      'P00_CLEAR',
      'P05_CART_JUMP',
      'P09_PUDDLE_CART',
      'P01_SINGLE_CAN',
      'P04_SIGN_REWARD',
    ],
  },
  {
    shift: 5,
    startSpeed: 235,
    acceleration: 6.5,
    maxSpeed: 325,
    minDifficulty: 0,
    maxDifficulty: 3,
    targetObstacles: 8,
    fallback: [
      'P01_SINGLE_CAN',
      'P07_BOX_PUDDLE',
      'P10_GOLDEN_GATE',
      'P03_PUDDLE_ARC',
      'P09_PUDDLE_CART',
      'P08_HIGH_VALUE_ARC',
      'P05_CART_JUMP',
    ],
  },
] as const satisfies readonly ShiftDefinition[];

export function getShift(level: 1 | 2 | 3 | 4 | 5): ShiftDefinition {
  const found = SHIFTS.find((item) => item.shift === level);
  if (!found) {
    throw new Error(`Unknown shift ${level}`);
  }
  return found;
}

export function shiftFromWins(totalWins: number): 1 | 2 | 3 | 4 | 5 {
  const next = Math.min(5, 1 + Math.max(0, Math.floor(totalWins)));
  if (next <= 1) return 1;
  if (next === 2) return 2;
  if (next === 3) return 3;
  if (next === 4) return 4;
  return 5;
}

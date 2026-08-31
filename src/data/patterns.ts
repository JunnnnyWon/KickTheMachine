import type { PatternDefinition, PatternId } from '../types/game.ts';
import { indexById } from '../utils/collections.ts';

export const PATTERNS = [
  {
    id: 'P00_CLEAR',
    difficulty: 0,
    minShift: 1,
    shift5Only: false,
    firstSegmentAllowed: true,
    obstacles: [],
    snacks: [
      { band: 'ground', d: 120 },
      { band: 'low', d: 250 },
    ],
  },
  {
    id: 'P01_SINGLE_CAN',
    difficulty: 1,
    minShift: 1,
    shift5Only: false,
    firstSegmentAllowed: true,
    obstacles: [{ id: 'can', d: 230 }],
    snacks: [
      { band: 'ground', d: 110 },
      { band: 'high', d: 230 },
      { band: 'ground', d: 340 },
    ],
  },
  {
    id: 'P02_SINGLE_BOX',
    difficulty: 1,
    minShift: 1,
    shift5Only: false,
    firstSegmentAllowed: true,
    obstacles: [{ id: 'box', d: 240 }],
    snacks: [
      { band: 'low', d: 170 },
      { band: 'high', d: 240 },
      { band: 'low', d: 310 },
    ],
  },
  {
    id: 'P03_PUDDLE_ARC',
    difficulty: 1,
    minShift: 1,
    shift5Only: false,
    firstSegmentAllowed: true,
    obstacles: [{ id: 'puddle', d: 190 }],
    snacks: [
      { band: 'low', d: 135 },
      { band: 'high', d: 195 },
      { band: 'low', d: 255 },
    ],
  },
  {
    id: 'P04_SIGN_REWARD',
    difficulty: 2,
    minShift: 2,
    shift5Only: false,
    firstSegmentAllowed: false,
    obstacles: [{ id: 'sign', d: 245 }],
    snacks: [
      { band: 'ground', d: 130 },
      { band: 'premium', d: 245 },
      { band: 'ground', d: 340 },
    ],
  },
  {
    id: 'P05_CART_JUMP',
    difficulty: 2,
    minShift: 2,
    shift5Only: false,
    firstSegmentAllowed: false,
    obstacles: [{ id: 'cart', d: 235 }],
    snacks: [
      { band: 'low', d: 165 },
      { band: 'premium', d: 235 },
      { band: 'ground', d: 335 },
    ],
  },
  {
    id: 'P06_DOUBLE_CAN',
    difficulty: 2,
    minShift: 2,
    shift5Only: false,
    firstSegmentAllowed: false,
    obstacles: [
      { id: 'can', d: 150 },
      { id: 'can', d: 330 },
    ],
    snacks: [
      { band: 'high', d: 150 },
      { band: 'ground', d: 240 },
      { band: 'high', d: 330 },
    ],
  },
  {
    id: 'P07_BOX_PUDDLE',
    difficulty: 3,
    minShift: 4,
    shift5Only: false,
    firstSegmentAllowed: false,
    obstacles: [
      { id: 'box', d: 110 },
      { id: 'puddle', d: 360 },
    ],
    snacks: [
      { band: 'high', d: 110 },
      { band: 'ground', d: 235 },
      { band: 'high', d: 360 },
    ],
  },
  {
    id: 'P08_HIGH_VALUE_ARC',
    difficulty: 2,
    minShift: 2,
    shift5Only: false,
    firstSegmentAllowed: false,
    obstacles: [],
    snacks: [
      { band: 'ground', d: 130 },
      { band: 'ground', d: 220 },
      { band: 'ground', d: 310 },
      { band: 'premium', d: 220 },
    ],
  },
  {
    id: 'P09_PUDDLE_CART',
    difficulty: 3,
    minShift: 4,
    shift5Only: false,
    firstSegmentAllowed: false,
    obstacles: [
      { id: 'puddle', d: 135 },
      { id: 'cart', d: 365 },
    ],
    snacks: [
      { band: 'high', d: 135 },
      { band: 'ground', d: 250 },
      { band: 'high', d: 365 },
    ],
  },
  {
    id: 'P10_GOLDEN_GATE',
    difficulty: 3,
    minShift: 5,
    shift5Only: true,
    firstSegmentAllowed: false,
    obstacles: [{ id: 'sign', d: 190 }],
    snacks: [
      { band: 'premium', d: 190 },
      { band: 'ground', d: 320 },
    ],
  },
  {
    id: 'P11_LOW_CART',
    difficulty: 1,
    minShift: 1,
    shift5Only: false,
    firstSegmentAllowed: false,
    obstacles: [{ id: 'cart', d: 250, overhead: true }],
    snacks: [
      { band: 'low', d: 150 },
      { band: 'ground', d: 250 },
      { band: 'high', d: 350 },
    ],
  },
  {
    id: 'P12_OVERHEAD_SIGN',
    difficulty: 1,
    minShift: 1,
    shift5Only: false,
    firstSegmentAllowed: false,
    obstacles: [{ id: 'sign', d: 230, overhead: true }],
    snacks: [
      { band: 'low', d: 140 },
      { band: 'ground', d: 230 },
      { band: 'high', d: 340 },
    ],
  },
  {
    id: 'P13_OVERHEAD_BOX',
    difficulty: 2,
    minShift: 2,
    shift5Only: false,
    firstSegmentAllowed: false,
    obstacles: [{ id: 'box', d: 255, overhead: true }],
    snacks: [
      { band: 'low', d: 150 },
      { band: 'premium', d: 255 },
      { band: 'ground', d: 350 },
    ],
  },
] as const satisfies readonly PatternDefinition[];

export const PATTERN_BY_ID: Record<PatternId, PatternDefinition> = indexById(PATTERNS);

export const FIRST_SEGMENT_PATTERN_IDS: readonly PatternId[] = PATTERNS.filter(
  (pattern) => pattern.firstSegmentAllowed,
).map((pattern) => pattern.id);

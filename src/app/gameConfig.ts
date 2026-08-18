import { LOGICAL_HEIGHT, LOGICAL_WIDTH } from '../data/constants.ts';

export const GAME_SCALE = {
  mode: 'FIT',
  autoCenter: 'CENTER_BOTH',
  width: LOGICAL_WIDTH,
  height: LOGICAL_HEIGHT,
} as const;

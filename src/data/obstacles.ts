import type { ObstacleDefinition } from '../types/game.ts';
import { indexById } from '../utils/collections.ts';

export const OBSTACLES = [
  {
    id: 'can',
    displayName: 'Can',
    sensorWidth: 48,
    sensorHeight: 30,
    severity: 'MINOR',
    stumbleMs: 220,
    stumbleMultiplier: 0.75,
    dropCount: 0,
  },
  {
    id: 'puddle',
    displayName: 'Puddle',
    sensorWidth: 110,
    sensorHeight: 18,
    severity: 'MINOR',
    stumbleMs: 350,
    stumbleMultiplier: 0.65,
    dropCount: 0,
  },
  {
    id: 'box',
    displayName: 'Box',
    sensorWidth: 82,
    sensorHeight: 72,
    severity: 'MAJOR',
    stumbleMs: 450,
    stumbleMultiplier: 0.5,
    dropCount: 1,
  },
  {
    id: 'sign',
    displayName: 'Wet Floor Sign',
    sensorWidth: 64,
    sensorHeight: 96,
    severity: 'MAJOR',
    stumbleMs: 500,
    stumbleMultiplier: 0.45,
    dropCount: 1,
  },
  {
    id: 'cart',
    displayName: 'Shopping Cart',
    sensorWidth: 108,
    sensorHeight: 92,
    severity: 'MAJOR',
    stumbleMs: 650,
    stumbleMultiplier: 0.35,
    dropCount: 2,
  },
] as const satisfies readonly ObstacleDefinition[];

export const OBSTACLE_BY_ID = indexById(OBSTACLES);

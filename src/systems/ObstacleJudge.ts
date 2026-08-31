import { GROUND_Y } from '../data/constants.ts';
import type { ObstacleId } from '../types/game.ts';

/**
 * The runtime uses a single, deterministic crossing sample for obstacles.
 * Arcade overlap is intentionally not part of this contract: overlap can
 * report a hit anywhere inside a wide sprite and makes a jump appear to be
 * ignored.  The player crosses each obstacle's centre from right to left,
 * so we interpolate the foot position at that exact crossing.
 */
export interface ObstacleCrossingInput {
  previousX: number;
  currentX: number;
  obstacleX: number;
  previousFootY: number;
  currentFootY: number;
  obstacleId: ObstacleId;
  sensorHeight: number;
  tolerancePx?: number;
  overhead?: boolean;
  sliding?: boolean;
  dashing?: boolean;
}

export interface ObstacleCrossingResult {
  crossed: boolean;
  outcome: 'PENDING' | 'AVOIDED' | 'HIT';
  crossingRatio: number | null;
  footY: number | null;
  clearance: number | null;
  airborne: boolean;
}

export function judgeObstacleCrossing(input: ObstacleCrossingInput): ObstacleCrossingResult {
  // A player can only meet a stationary obstacle while moving from the right
  // side to the left side.  Equality on the previous sample is accepted so a
  // frame that starts exactly on the centre cannot miss the judgement.
  const crossed = input.previousX >= input.obstacleX && input.currentX < input.obstacleX;
  if (!crossed) {
    return {
      crossed: false,
      outcome: 'PENDING',
      crossingRatio: null,
      footY: null,
      clearance: null,
      airborne: false,
    };
  }

  const distance = input.previousX - input.currentX;
  const ratio = distance <= 0 ? 0 : (input.previousX - input.obstacleX) / distance;
  const t = Math.min(1, Math.max(0, ratio));
  const footY = input.previousFootY + (input.currentFootY - input.previousFootY) * t;
  const clearance = GROUND_Y - footY;
  const airborne = clearance > 0;
  const tolerance = input.tolerancePx ?? 2;
  let avoided: boolean;
  if (input.dashing) {
    avoided = true;
  } else if (input.overhead) {
    // Overhead hazards sit above the crouch body.  Standing or jumping into
    // them is a hit; holding crouch at the centre line is the authored pass.
    avoided = input.sliding === true;
  } else if (input.obstacleId === 'puddle') {
    avoided = airborne;
  } else {
    avoided = clearance + tolerance >= input.sensorHeight;
  }

  return {
    crossed: true,
    outcome: avoided ? 'AVOIDED' : 'HIT',
    crossingRatio: t,
    footY,
    clearance,
    airborne,
  };
}

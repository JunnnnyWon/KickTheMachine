import {
  GRAVITY_Y,
  GROUND_Y,
  JUMP_VELOCITY,
  PLAYER_START_X,
  RUN_INPUT_LOCK_MS,
} from '../data/constants.ts';
import { OBSTACLE_BY_ID } from '../data/obstacles.ts';
import type { ObstacleId } from '../types/game.ts';

export interface PlayabilityObstacle {
  obstacleId: ObstacleId;
  worldX: number;
  overhead?: boolean;
}

export interface ClearanceWindow {
  obstacleId: ObstacleId;
  crossingMs: number;
  startAfterJumpMs: number;
  endAfterJumpMs: number;
  widthMs: number;
}

export interface PlayabilityResult {
  speed: number;
  feasible: boolean;
  windows: ClearanceWindow[];
  jumpStartsMs: number[];
  reason?: string;
}

/** The runtime's fixed-step reference used by the deterministic route check. */
export const DISCRETE_FRAME_MS = 1000 / 60;

const EPSILON_MS = 0.01;
const FLIGHT_MS = (-2 * JUMP_VELOCITY * 1000) / GRAVITY_Y;
const FRAME_SECONDS = DISCRETE_FRAME_MS / 1000;
const FLIGHT_FRAMES = Math.ceil(FLIGHT_MS / DISCRETE_FRAME_MS);

function clearanceWindow(obstacleId: ObstacleId): [number, number] {
  if (obstacleId === 'puddle') return [EPSILON_MS, FLIGHT_MS - EPSILON_MS];
  const sensorHeight = OBSTACLE_BY_ID[obstacleId]?.sensorHeight ?? 0;
  const required = Math.max(0, sensorHeight - 2);
  // Solve 0.5*g*t^2 - v*t + required <= 0.
  const discriminant = JUMP_VELOCITY ** 2 - 2 * GRAVITY_Y * required;
  if (discriminant < 0) return [Infinity, -Infinity];
  const root = Math.sqrt(discriminant);
  const lo = ((-JUMP_VELOCITY - root) / GRAVITY_Y) * 1000;
  const hi = ((-JUMP_VELOCITY + root) / GRAVITY_Y) * 1000;
  return [lo, hi];
}

interface CrossingFrame {
  frame: number;
  ratio: number;
}

/**
 * Find the exact fixed-step frame in which the player crosses an obstacle's
 * centre line.  The ratio mirrors `judgeObstacleCrossing`, so the route check
 * exercises the same interpolated foot clearance as the game scene.
 */
function crossingFrame(worldX: number, speed: number): CrossingFrame {
  const perFrame = speed * FRAME_SECONDS;
  const distance = PLAYER_START_X - worldX;
  const raw = distance / perFrame;
  const frame = Math.max(1, Math.floor(raw) + 1);
  return { frame, ratio: Math.min(1, Math.max(0, raw - (frame - 1))) };
}

/**
 * Solve the authored route using the same discrete jump arc as the runtime.
 *
 * This intentionally does not use probability or a continuous “best effort”
 * approximation.  It enumerates every legal 60 Hz jump-start frame after the
 * 150 ms input lock, calculates the resulting centre-line clearance mask, and
 * searches for a sequence whose jumps are separated by a full landing arc.
 */
export function discreteJumpRoute(
  obstacles: readonly PlayabilityObstacle[],
  speed: number,
): number[] | null {
  if (!Number.isFinite(speed) || speed <= 0) return null;
  const jumpObstacles = obstacles.filter((obstacle) => !obstacle.overhead);
  if (jumpObstacles.length === 0) return [];

  // The player encounters higher world X first while running left.
  const ordered = [...jumpObstacles].sort((a, b) => b.worldX - a.worldX);
  const crossings = ordered.map((obstacle) => crossingFrame(obstacle.worldX, speed));
  const lastCrossing = Math.max(...crossings.map((item) => item.frame));
  const maxFrame = lastCrossing + 2;

  // Simulate one jump at frame zero once.  Every candidate jump is the same
  // translated arc until it lands; this keeps the search exact and cheap.
  const foot = new Float64Array(maxFrame + 1);
  const velocity = new Float64Array(maxFrame + 1);
  foot[0] = GROUND_Y;
  velocity[0] = JUMP_VELOCITY;
  for (let age = 1; age <= maxFrame; age += 1) {
    let nextVelocity = velocity[age - 1]! + GRAVITY_Y * FRAME_SECONDS;
    let nextFoot = foot[age - 1]! + nextVelocity * FRAME_SECONDS;
    if (nextFoot >= GROUND_Y) {
      nextFoot = GROUND_Y;
      nextVelocity = 0;
    }
    foot[age] = nextFoot;
    velocity[age] = nextVelocity;
  }

  const fullMask = (1 << ordered.length) - 1;
  const coverage = new Uint32Array(maxFrame + 1);
  const startsByObstacle: number[][] = ordered.map(() => []);
  const firstLegalStart = Math.ceil(RUN_INPUT_LOCK_MS / DISCRETE_FRAME_MS);

  for (let start = firstLegalStart; start <= lastCrossing; start += 1) {
    let mask = 0;
    for (let index = 0; index < ordered.length; index += 1) {
      const crossing = crossings[index];
      if (!crossing) continue;
      const age = crossing.frame - start;
      if (age < 1 || age > maxFrame) continue;
      const footAtCrossing = foot[age - 1]! + (foot[age]! - foot[age - 1]!) * crossing.ratio;
      const clearance = GROUND_Y - footAtCrossing;
      const obstacleId = ordered[index]!.obstacleId;
      const sensorHeight = OBSTACLE_BY_ID[obstacleId]?.sensorHeight ?? 0;
      const avoided = obstacleId === 'puddle' ? clearance > 0 : clearance + 2 >= sensorHeight;
      if (avoided) mask |= 1 << index;
    }
    coverage[start] = mask;
    for (let index = 0; index < ordered.length; index += 1) {
      if (mask & (1 << index)) startsByObstacle[index]!.push(start);
    }
  }

  const memo = new Set<string>();
  const search = (mask: number, lastStart: number): number[] | null => {
    if (mask === fullMask) return [];
    const memoKey = `${mask}:${lastStart}`;
    if (memo.has(memoKey)) return null;
    memo.add(memoKey);

    let firstMissing = 0;
    while (mask & (1 << firstMissing)) firstMissing += 1;
    for (const start of startsByObstacle[firstMissing] ?? []) {
      if (start < lastStart + FLIGHT_FRAMES) continue;
      const next = search(mask | coverage[start]!, start);
      if (next) return [start, ...next];
    }
    return null;
  };

  return search(0, -FLIGHT_FRAMES);
}

/**
 * Deterministic route analysis for the authored jump constants.  Candidate
 * jump starts are derived from each obstacle's exact clearance interval; no
 * probability or random avoidance assumption is involved.
 */
export function analyzePlayability(
  obstacles: readonly PlayabilityObstacle[],
  speed: number,
): PlayabilityResult {
  if (!Number.isFinite(speed) || speed <= 0) {
    return { speed, feasible: false, windows: [], jumpStartsMs: [], reason: 'invalid speed' };
  }
  const jumpObstacles = obstacles.filter((obstacle) => !obstacle.overhead);
  const windows = jumpObstacles
    .map((obstacle) => {
      const [startAfterJumpMs, endAfterJumpMs] = clearanceWindow(obstacle.obstacleId);
      return {
        obstacleId: obstacle.obstacleId,
        crossingMs: ((PLAYER_START_X - obstacle.worldX) / speed) * 1000,
        startAfterJumpMs,
        endAfterJumpMs,
        widthMs: Math.max(0, endAfterJumpMs - startAfterJumpMs),
      };
    })
    .sort((a, b) => a.crossingMs - b.crossingMs);
  if (windows.some((window) => !Number.isFinite(window.startAfterJumpMs))) {
    return {
      speed,
      feasible: false,
      windows,
      jumpStartsMs: [],
      reason: 'clearance exceeds jump arc',
    };
  }
  const discreteFrames = discreteJumpRoute(jumpObstacles, speed);
  const jumpStartsMs = discreteFrames?.map((frame) => frame * DISCRETE_FRAME_MS) ?? [];
  return {
    speed,
    feasible: discreteFrames !== null,
    windows,
    jumpStartsMs,
    ...(discreteFrames !== null
      ? {}
      : { reason: 'no legal sequence of discrete grounded jumps covers every crossing' }),
  };
}

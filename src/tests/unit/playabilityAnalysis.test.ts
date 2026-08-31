import { describe, expect, it } from 'vitest';
import {
  analyzePlayability,
  DISCRETE_FRAME_MS,
  discreteJumpRoute,
} from '../../systems/PlayabilityAnalysis.ts';
import { PATTERNS } from '../../data/patterns.ts';
import { generateLayout } from '../../systems/PatternSpawner.ts';
import goldenSeeds from '../../../tests/fixtures/golden-seeds.json';

describe('deterministic playability analysis', () => {
  it('gives every authored single obstacle a non-trivial jump window', () => {
    for (const obstacleId of ['can', 'puddle', 'box', 'sign', 'cart'] as const) {
      const result = analyzePlayability([{ obstacleId, worldX: 2500 }], 330);
      expect(result.feasible, obstacleId).toBe(true);
      expect(result.windows[0]?.widthMs ?? 0, obstacleId).toBeGreaterThanOrEqual(250);
    }
  });

  it('finds a buffered two-jump route through the current P09 spacing at 330px/s', () => {
    const result = analyzePlayability(
      [
        { obstacleId: 'puddle', worldX: 3000 },
        { obstacleId: 'cart', worldX: 2770 },
      ],
      330,
    );
    expect(result.feasible).toBe(true);
    expect(result.jumpStartsMs.length).toBe(2);
    expect(result.jumpStartsMs[0]).toBeGreaterThanOrEqual(150);
    for (const start of result.jumpStartsMs) {
      expect(start / DISCRETE_FRAME_MS).toBeCloseTo(Math.round(start / DISCRETE_FRAME_MS), 8);
    }
  });

  it('rejects an invalid speed instead of inventing a route', () => {
    expect(discreteJumpRoute([{ obstacleId: 'cart', worldX: 2500 }], 0)).toBeNull();
  });

  it('keeps every authored pattern feasible at 180/260/330px/s', () => {
    for (const pattern of PATTERNS) {
      const obstacles = pattern.obstacles.map((obstacle) => ({
        obstacleId: obstacle.id,
        worldX: 3300 - obstacle.d,
        overhead: 'overhead' in obstacle && obstacle.overhead === true,
      }));
      for (const speed of [180, 260, 330]) {
        const result = analyzePlayability(obstacles, speed);
        expect(result.feasible, `${pattern.id} @ ${speed}`).toBe(true);
      }
    }
  });

  it('keeps all golden seeds feasible without probabilistic avoidance', () => {
    for (const fixture of goldenSeeds) {
      const layout = generateLayout({
        seed: fixture.seed,
        shift: fixture.shift as 1 | 2 | 3 | 4 | 5,
        luck: 0,
        count: 8,
        firstRound: false,
        perfect: false,
      });
      for (const speed of [180, 260, 330]) {
        const result = analyzePlayability(
          layout.obstacles.map((obstacle) => ({
            obstacleId: obstacle.obstacleId as 'can' | 'puddle' | 'box' | 'sign' | 'cart',
            worldX: obstacle.worldX,
            overhead: obstacle.overhead,
          })),
          speed,
        );
        expect(result.feasible, `${fixture.id} @ ${speed}`).toBe(true);
      }
    }
  });
});

import { describe, expect, it } from 'vitest';
import { SeededRng } from '../../core/SeededRng.ts';
import {
  generateLayout,
  layoutConstraintsOk,
  selectPatterns,
} from '../../systems/PatternSpawner.ts';
import type { ShiftLevel } from '../../types/game.ts';
import { PATTERN_BY_ID } from '../../data/patterns.ts';
import { GROUND_Y, OVERHEAD_OBSTACLE_CLEARANCE } from '../../data/constants.ts';

describe('UT-016 pattern selector', () => {
  it('satisfies constraints for 50 seeds × 5 shifts', () => {
    for (let shift = 1; shift <= 5; shift += 1) {
      for (let seed = 1; seed <= 50; seed += 1) {
        const rng = new SeededRng(seed * 17 + shift);
        const selected = selectPatterns(rng, shift as ShiftLevel);
        const layout = {
          patterns: selected.patterns,
          snacks: [],
          obstacles: [],
          usedFallback: selected.usedFallback,
        };
        expect(layoutConstraintsOk(layout, shift as ShiftLevel)).toBe(true);
      }
    }
  });

  it('reproduces the same pattern and snack layout for the same seed', () => {
    const a = generateLayout({
      seed: 4242,
      shift: 3,
      luck: 2,
      count: 10,
      firstRound: false,
      perfect: true,
    });
    const b = generateLayout({
      seed: 4242,
      shift: 3,
      luck: 2,
      count: 10,
      firstRound: false,
      perfect: true,
    });
    expect(a.patterns).toEqual(b.patterns);
    expect(a.snacks.map((snack) => [snack.snackId, snack.worldX, snack.worldY])).toEqual(
      b.snacks.map((snack) => [snack.snackId, snack.worldX, snack.worldY]),
    );
  });

  it('includes a crouch obstacle in every selected round', () => {
    for (let round = 1; round <= 5; round += 1) {
      const layout = generateLayout({
        seed: 9000 + round,
        shift: round as ShiftLevel,
        round: round as ShiftLevel,
        luck: 0,
        count: 10,
        firstRound: false,
        perfect: false,
      });
      expect(layout.obstacles.some((obstacle) => obstacle.overhead)).toBe(true);
      expect(
        layout.obstacles.filter((obstacle) => obstacle.overhead).every((obstacle) => obstacle.worldY < 610),
      ).toBe(true);
      expect(GROUND_Y - OVERHEAD_OBSTACLE_CLEARANCE).toBeGreaterThan(
        GROUND_Y - 93,
      );
      expect(GROUND_Y - OVERHEAD_OBSTACLE_CLEARANCE).toBeLessThan(
        GROUND_Y - 52,
      );
    }
  });

  it('spreads obstacles across the route as rounds get harder', () => {
    for (let round = 1; round <= 5; round += 1) {
      const layout = generateLayout({
        seed: 12000 + round,
        shift: round as ShiftLevel,
        round: round as ShiftLevel,
        luck: 0,
        count: 10,
        firstRound: false,
        perfect: false,
      });
      const coveredSegments = layout.patterns.filter(
        (id, index) => index < 6 && PATTERN_BY_ID[id].obstacles.length > 0,
      ).length;
      expect(coveredSegments).toBeGreaterThanOrEqual(Math.min(6, round + 3));
    }
  });
});

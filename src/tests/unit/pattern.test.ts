import { describe, expect, it } from 'vitest';
import { SeededRng } from '../../core/SeededRng.ts';
import {
  generateLayout,
  layoutConstraintsOk,
  selectPatterns,
} from '../../systems/PatternSpawner.ts';
import type { ShiftLevel } from '../../types/game.ts';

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
});

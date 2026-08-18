import { describe, expect, it } from 'vitest';
import { assertStartupInvariants } from '../../core/invariant.ts';
import { SeededRng } from '../../core/SeededRng.ts';
import { SEGMENT_LENGTH } from '../../data/constants.ts';
import { OBSTACLES } from '../../data/obstacles.ts';
import { PATTERN_BY_ID, PATTERNS } from '../../data/patterns.ts';
import { LUCK_WEIGHTS, SNACKS } from '../../data/snacks.ts';
import { SHIFTS } from '../../data/shifts.ts';
import { UPGRADES } from '../../data/upgrades.ts';
import { hasUniqueIds, sum } from '../../utils/collections.ts';
import { hash32 } from '../../utils/hash.ts';

describe('startup invariants', () => {
  it('passes for the authoritative data tables', () => {
    expect(() => assertStartupInvariants()).not.toThrow();
  });

  it('keeps snack, obstacle, pattern, and upgrade IDs unique', () => {
    expect(hasUniqueIds(SNACKS)).toBe(true);
    expect(hasUniqueIds(OBSTACLES)).toBe(true);
    expect(hasUniqueIds(PATTERNS)).toBe(true);
    expect(hasUniqueIds(UPGRADES)).toBe(true);
  });

  it('keeps rarity weights summing to 100 at every luck level', () => {
    for (const weights of LUCK_WEIGHTS) {
      expect(sum([weights.COMMON, weights.RARE, weights.EPIC, weights.LEGENDARY])).toBe(100);
    }
  });

  it('keeps snack values and pattern distances in range', () => {
    for (const snack of SNACKS) {
      expect(snack.baseValue).toBeGreaterThan(0);
      expect(Number.isInteger(snack.baseValue)).toBe(true);
      expect(snack.weight).toBeGreaterThan(0);
      expect(Number.isFinite(snack.weight)).toBe(true);
    }
    for (const pattern of PATTERNS) {
      for (const obstacle of pattern.obstacles) {
        expect(obstacle.d).toBeGreaterThanOrEqual(0);
        expect(obstacle.d).toBeLessThanOrEqual(SEGMENT_LENGTH);
      }
      for (const snack of pattern.snacks) {
        expect(snack.d).toBeGreaterThanOrEqual(0);
        expect(snack.d).toBeLessThanOrEqual(SEGMENT_LENGTH);
      }
    }
    for (const upgrade of UPGRADES) {
      expect(upgrade.costs).toHaveLength(4);
    }
    for (const shift of SHIFTS) {
      expect(shift.startSpeed).toBeLessThanOrEqual(shift.maxSpeed);
      expect(shift.acceleration).toBeGreaterThan(0);
    }
  });

  it('uses only catalog pattern IDs in shift fallbacks', () => {
    for (const shift of SHIFTS) {
      for (const patternId of shift.fallback) {
        expect(PATTERN_BY_ID[patternId]).toBeDefined();
      }
    }
  });
});

describe('hash32 and SeededRng', () => {
  it('hashes the same string to the same 32-bit value', () => {
    expect(hash32('abc:1:2')).toBe(hash32('abc:1:2'));
    expect(hash32('abc:1:2')).not.toBe(hash32('abc:1:3'));
  });

  it('reproduces the same stream for the same seed', () => {
    const a = new SeededRng(12345);
    const b = new SeededRng(12345);
    const seqA = Array.from({ length: 32 }, () => a.next());
    const seqB = Array.from({ length: 32 }, () => b.next());
    expect(seqA).toEqual(seqB);
  });

  it('does not collapse 100 seeds into one stream', () => {
    const firstValues = new Set<number>();
    for (let seed = 1; seed <= 100; seed += 1) {
      firstValues.add(new SeededRng(seed).next());
    }
    expect(firstValues.size).toBeGreaterThan(90);
  });
});

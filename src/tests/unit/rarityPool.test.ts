import { describe, expect, it } from 'vitest';
import { generateLayout } from '../../systems/PatternSpawner.ts';
import { LUCK_WEIGHTS } from '../../data/snacks.ts';
import { sum } from '../../utils/collections.ts';
import { Pool } from '../../utils/pool.ts';

describe('UT-005 rarity weights and shift gates', () => {
  it('keeps luck tables at 100 and shift 1 free of epic/legendary', () => {
    for (const weights of LUCK_WEIGHTS) {
      expect(sum([weights.COMMON, weights.RARE, weights.EPIC, weights.LEGENDARY])).toBe(100);
    }
    for (let seed = 1; seed <= 20; seed += 1) {
      const layout = generateLayout({
        seed,
        shift: 1,
        luck: 4,
        count: 12,
        firstRound: false,
        perfect: false,
      });
      expect(
        layout.snacks.some((snack) => snack.rarity === 'EPIC' || snack.rarity === 'LEGENDARY'),
      ).toBe(false);
    }
  });
});

describe('UT-006 perfect guarantee', () => {
  it('guarantees rare on shift 1-2 and epic on shift 3-5', () => {
    const low = generateLayout({
      seed: 9,
      shift: 1,
      luck: 0,
      count: 8,
      firstRound: false,
      perfect: true,
    });
    expect(low.snacks.some((snack) => snack.rarity === 'RARE' || snack.rarity === 'EPIC')).toBe(
      true,
    );
    const high = generateLayout({
      seed: 11,
      shift: 4,
      luck: 2,
      count: 8,
      firstRound: false,
      perfect: true,
    });
    expect(
      high.snacks.some((snack) => snack.rarity === 'EPIC' || snack.rarity === 'LEGENDARY'),
    ).toBe(true);
  });
});

describe('object pools', () => {
  it('stays bounded', () => {
    let created = 0;
    const pool = new Pool(
      () => {
        created += 1;
        return { n: created };
      },
      24,
      () => undefined,
      () => undefined,
    );
    const items = Array.from({ length: 24 }, () => pool.acquire());
    expect(pool.activeCount).toBe(24);
    expect(pool.totalCount).toBeLessThanOrEqual(24);
    for (const item of items) pool.release(item);
    pool.releaseAll();
    expect(pool.activeCount).toBe(0);
  });
});

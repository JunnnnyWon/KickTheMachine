import { describe, expect, it } from 'vitest';
import { ScoreWeightSystem } from '../../systems/ScoreWeightSystem.ts';
import { CollisionResolver } from '../../systems/CollisionResolver.ts';
import { ShutterSystem } from '../../systems/ShutterSystem.ts';
import {
  settleRound,
  UpgradeSystem,
  recommendUpgrade,
  shiftFromWins,
} from '../../systems/UpgradeSystem.ts';
import { computeRunSpeed } from '../../systems/speed.ts';
import { COMBO_WINDOW_MS } from '../../data/constants.ts';

describe('UT-009 combo and bag', () => {
  it('is idempotent and rejects over-capacity snacks', () => {
    const scores = new ScoreWeightSystem();
    scores.reset(0);
    const first = scores.collect({ instanceId: 'a', snackId: 'gum_pack', nowMs: 0 });
    const again = scores.collect({ instanceId: 'a', snackId: 'gum_pack', nowMs: 10 });
    expect(first.result).toBe('collected');
    expect(again.result).toBe('ignored');
    expect(scores.records).toHaveLength(1);
    for (let i = 0; i < 40; i += 1) {
      scores.collect({ instanceId: `j${i}`, snackId: 'jackpot_crate', nowMs: 20 + i });
    }
    expect(scores.totalWeight()).toBeLessThanOrEqual(9);
    expect(scores.bagRejects).toBeGreaterThan(0);
  });

  it('resets combo after 900ms and on hits', () => {
    const scores = new ScoreWeightSystem();
    scores.reset(0);
    scores.collect({ instanceId: '1', snackId: 'gum_pack', nowMs: 0 });
    scores.collect({ instanceId: '2', snackId: 'cola_can', nowMs: 100 });
    expect(scores.comboStreak).toBe(2);
    scores.tickCombo(100 + COMBO_WINDOW_MS + 1);
    expect(scores.comboStreak).toBe(0);
    scores.collect({ instanceId: '3', snackId: 'chips_bag', nowMs: 2000 });
    scores.collect({ instanceId: '4', snackId: 'choco_bar', nowMs: 2100 });
    scores.resetCombo();
    expect(scores.comboStreak).toBe(0);
  });
});

describe('UT-010 collision', () => {
  it('applies a trigger once and subtracts stored value and weight', () => {
    const scores = new ScoreWeightSystem();
    scores.reset(4);
    scores.collect({ instanceId: 's1', snackId: 'gum_pack', nowMs: 0 });
    const second = scores.collect({ instanceId: 's2', snackId: 'cola_can', nowMs: 10 });
    const beforeWeight = scores.totalWeight();
    const beforeValue = scores.potentialValue();
    const hits = new CollisionResolver();
    const first = hits.resolve({
      instanceId: 'box1',
      obstacleId: 'box',
      nowMs: 20,
      airborne: false,
      scores,
    });
    const again = hits.resolve({
      instanceId: 'box1',
      obstacleId: 'box',
      nowMs: 21,
      airborne: false,
      scores,
    });
    expect(again).toBeNull();
    expect(first?.dropped[0]?.awardedValue).toBe(second.record?.awardedValue);
    expect(scores.totalWeight()).toBeCloseTo(beforeWeight - (second.record?.weight ?? 0));
    expect(scores.potentialValue()).toBe(beforeValue - (second.record?.awardedValue ?? 0));
    expect(
      computeRunSpeed({
        shoesLevel: 0,
        bagLevel: 0,
        totalWeight: 0,
        stumbleMultiplier: hits.stumbleMultiplier(20),
      }),
    ).toBeGreaterThanOrEqual(180);
  });

  it('ignores puddles while airborne', () => {
    const scores = new ScoreWeightSystem();
    scores.reset(0);
    const hits = new CollisionResolver();
    expect(
      hits.resolve({
        instanceId: 'p',
        obstacleId: 'puddle',
        nowMs: 0,
        airborne: true,
        scores,
      }),
    ).toBeNull();
  });
});

describe('UT-011 shutter ending', () => {
  it('prefers SUCCESS when exit and shutter fire together and freezes while paused', () => {
    const shutter = new ShutterSystem();
    shutter.reset(400, 1);
    expect(shutter.ending(180, 180)).toBe('SUCCESS');
    shutter.reset(250, 1);
    shutter.advance(1000, true);
    const moving = shutter.positionX;
    shutter.setPaused(true);
    shutter.advance(1000, true);
    expect(shutter.positionX).toBe(moving);
  });
});

describe('UT-010/012 settlement and upgrades', () => {
  it('pays first-win bonus once and blocks duplicate purchases', () => {
    const win = settleRound({
      reason: 'SUCCESS',
      seed: 1,
      shift: 1,
      kickRating: 'PERFECT',
      runTimeMs: 12000,
      potentialValue: 40,
      totalWeight: 2,
      collectedCount: 3,
      rarityCounts: { COMMON: 3, RARE: 0, EPIC: 0, LEGENDARY: 0 },
      obstacleHits: 0,
      bagFullCount: 0,
      shutterGapAtEnd: 400,
      hasWonOnce: false,
    });
    expect(win.coinsEarned).toBe(Math.floor(40 * 1.15) + 10 + 25);
    const fail = settleRound({
      reason: 'SHUTTER',
      seed: 1,
      shift: 1,
      kickRating: 'WEAK',
      runTimeMs: 8000,
      potentialValue: 50,
      totalWeight: 2,
      collectedCount: 2,
      rarityCounts: { COMMON: 2, RARE: 0, EPIC: 0, LEGENDARY: 0 },
      obstacleHits: 1,
      bagFullCount: 0,
      shutterGapAtEnd: 50,
      hasWonOnce: false,
    });
    expect(fail.coinsEarned).toBe(Math.floor(50 * 0.2));
    const upgrades = new UpgradeSystem();
    const first = upgrades.buy('kick', 40, { kick: 0, shoes: 0, luck: 0, bag: 0 });
    expect(first?.levels.kick).toBe(1);
    expect(upgrades.buy('shoes', 400, { kick: 1, shoes: 0, luck: 0, bag: 0 })).toBeNull();
    expect(
      recommendUpgrade({
        reason: 'SHUTTER',
        bagFullCount: 0,
        kickRating: 'WEAK',
        rarityCounts: { COMMON: 1, RARE: 0, EPIC: 0, LEGENDARY: 0 },
        levels: { kick: 0, shoes: 0, luck: 0, bag: 0 },
        coins: 45,
      }),
    ).toBe('shoes');
  });

  it('computes shift from wins 0-10 as 1-5', () => {
    expect(shiftFromWins(0)).toBe(1);
    expect(shiftFromWins(1)).toBe(2);
    expect(shiftFromWins(4)).toBe(5);
    expect(shiftFromWins(10)).toBe(5);
  });
});

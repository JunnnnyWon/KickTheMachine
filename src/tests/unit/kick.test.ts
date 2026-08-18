import { describe, expect, it } from 'vitest';
import { CHARGE_AUTO_RELEASE_MS, CHARGE_FULL_MS, RUN_INPUT_LOCK_MS } from '../../data/constants.ts';
import { InputRouter, isJumpLocked } from '../../systems/InputSystem.ts';
import { KickSystem, ratingAt, resolveKick, spawnCountFor } from '../../systems/KickSystem.ts';

describe('UT-003 charge boundaries', () => {
  it('classifies the specified edges', () => {
    expect(ratingAt(0.25 * CHARGE_FULL_MS)).toBe('WEAK');
    expect(ratingAt(0.249 * CHARGE_FULL_MS)).toBe('WEAK');
    expect(ratingAt(0.55 * CHARGE_FULL_MS)).toBe('GOOD');
    expect(ratingAt(0.85 * CHARGE_FULL_MS)).toBe('PERFECT');
    expect(ratingAt(0.95 * CHARGE_FULL_MS)).toBe('PERFECT');
    expect(ratingAt(CHARGE_FULL_MS)).toBe('STRONG');
    expect(ratingAt(CHARGE_AUTO_RELEASE_MS)).toBe('OVERCHARGE');
  });
});

describe('UT-004 spawn count', () => {
  it('stays in 6-14 for every charge and kick level', () => {
    const ratings = ['WEAK', 'GOOD', 'PERFECT', 'STRONG', 'OVERCHARGE'] as const;
    for (let kick = 0; kick <= 4; kick += 1) {
      for (let n = 0; n <= 20; n += 1) {
        const elapsed = (n / 20) * CHARGE_AUTO_RELEASE_MS;
        const resolved = resolveKick(elapsed, kick);
        expect(resolved.count).toBeGreaterThanOrEqual(6);
        expect(resolved.count).toBeLessThanOrEqual(14);
        for (const rating of ratings) {
          expect(spawnCountFor(n / 20, rating, kick)).toBeGreaterThanOrEqual(6);
          expect(spawnCountFor(n / 20, rating, kick)).toBeLessThanOrEqual(14);
        }
      }
    }
  });
});

describe('KickSystem once-per-round', () => {
  it('resolves exactly once even with extra releases', () => {
    const kick = new KickSystem();
    expect(kick.start(0)).toBe(true);
    const first = kick.release(1100, 0);
    expect(first?.rating).toBe('PERFECT');
    expect(kick.release(910, 0)).toBeNull();
    expect(kick.start(920)).toBe(false);
    expect(kick.autoReleaseIfNeeded(2000, 0)).toBeNull();
  });

  it('auto-releases at 1550ms as overcharge', () => {
    const kick = new KickSystem();
    kick.start(0);
    expect(kick.autoReleaseIfNeeded(1549, 0)).toBeNull();
    const result = kick.autoReleaseIfNeeded(1550, 0);
    expect(result?.rating).toBe('OVERCHARGE');
    expect(result?.effectiveCharge).toBe(0.7);
  });
});

describe('input lock after kick', () => {
  it('does not treat a charge release as a jump', () => {
    const input = new InputRouter();
    expect(input.down('keyboard', 0, 'key', { repeat: true })).toBeNull();
    expect(input.down('keyboard', 0, 'key')).not.toBeNull();
    expect(input.down('touch', 1, 7)).toBeNull();
    expect(input.up('keyboard', 800, 'key')).not.toBeNull();
    expect(isJumpLocked(800, null, RUN_INPUT_LOCK_MS)).toBe(true);
    expect(isJumpLocked(850, 850, RUN_INPUT_LOCK_MS)).toBe(true);
    expect(isJumpLocked(1000, 850, RUN_INPUT_LOCK_MS)).toBe(false);
  });

  it('turns pointercancel into primaryUp', () => {
    const input = new InputRouter();
    input.down('touch', 0, 1);
    expect(input.cancel(10)?.source).toBe('touch');
    expect(input.isHeld).toBe(false);
  });
});

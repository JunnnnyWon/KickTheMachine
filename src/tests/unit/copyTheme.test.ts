import { describe, expect, it } from 'vitest';
import { COPY } from '../../config/copy.ts';
import { THEME, THEME_ASSETS } from '../../config/theme.ts';
import { applyOnboardingLayout, onboardingRunIndex } from '../../systems/Onboarding.ts';
import { generateLayout } from '../../systems/PatternSpawner.ts';
import { ScoreWeightSystem } from '../../systems/ScoreWeightSystem.ts';
import { ShutterSystem } from '../../systems/ShutterSystem.ts';
import { resolveKick } from '../../systems/KickSystem.ts';

describe('KTM-020 copy and theme', () => {
  it('keeps appendix B strings in the copy module', () => {
    expect(COPY.tagline).toBe('HOLD. KICK. GRAB. RUN.');
    expect(COPY.hold).toBe('HOLD TO CHARGE');
    expect(COPY.shutterWarn).toBe('WARNING');
    expect(COPY.resetConfirm).toBe('RESET ALL PROGRESS?');
    expect(THEME.copy).toBe(COPY);
  });

  it('maps each theme asset key once', () => {
    const values = Object.values(THEME_ASSETS);
    expect(new Set(values).size).toBe(values.length);
    expect(THEME.assets['player-atlas']).toContain('player-atlas-clean.png');
  });
});

describe('KTM-026 onboarding', () => {
  it('keeps the complete obstacle layout during onboarding', () => {
    const layout = generateLayout({
      seed: 99,
      shift: 1,
      luck: 0,
      count: 8,
      firstRound: true,
      perfect: false,
    });
    expect(
      applyOnboardingLayout({ ...layout, obstacles: [...layout.obstacles] }, 0).obstacles.length,
    ).toBe(layout.obstacles.length);
    expect(
      applyOnboardingLayout({ ...layout, obstacles: [...layout.obstacles] }, 1).obstacles.length,
    ).toBe(layout.obstacles.length);
    expect(onboardingRunIndex(3)).toBeNull();
  });

  it('guarantees a rare snack on run 2 when the layout is all common', () => {
    const layout = generateLayout({
      seed: 12,
      shift: 1,
      luck: 0,
      count: 8,
      firstRound: false,
      perfect: false,
    });
    for (const snack of layout.snacks) snack.rarity = 'COMMON';
    applyOnboardingLayout(layout, 2);
    expect(layout.snacks.some((snack) => snack.rarity !== 'COMMON')).toBe(true);
  });

  it('disables bag-full rejects on run 0', () => {
    const scores = new ScoreWeightSystem();
    scores.reset(0, true);
    for (let i = 0; i < 40; i += 1) {
      scores.collect({ instanceId: `j${i}`, snackId: 'jackpot_crate', nowMs: i });
    }
    expect(scores.bagRejects).toBe(0);
    expect(scores.records.length).toBe(40);
  });
});

describe('KTM-024 shutter warn hysteresis', () => {
  it('holds a lower band for 250ms', () => {
    const shutter = new ShutterSystem();
    shutter.reset(1000, 1);
    expect(shutter.displayWarn(200, 0)).toBe('SAFE');
    expect(shutter.displayWarn(500, 10)).toBe('NOTICE');
    expect(shutter.displayWarn(200, 100)).toBe('NOTICE');
    expect(shutter.displayWarn(200, 270)).toBe('SAFE');
  });
});

describe('KTM-032 golden seeds', () => {
  it('resolves a kick and layout for each locked seed', () => {
    const seeds = [
      [1, 1, 900],
      [7, 1, 900],
      [11, 1, 900],
      [17, 1, 900],
      [23, 2, 900],
      [29, 2, 900],
      [31, 2, 900],
      [37, 2, 900],
      [41, 3, 900],
      [43, 3, 900],
      [47, 3, 900],
      [53, 3, 900],
      [59, 4, 900],
      [61, 4, 900],
      [67, 4, 900],
      [71, 4, 900],
      [73, 5, 900],
      [79, 5, 900],
      [83, 5, 900],
      [89, 5, 900],
      [97, 1, 700],
      [101, 2, 700],
      [103, 3, 1080],
      [107, 4, 1080],
      [109, 5, 900],
    ] as const;
    expect(seeds).toHaveLength(25);
    for (const [seed, shift, chargeMs] of seeds) {
      const kick = resolveKick(chargeMs, 0);
      const layout = generateLayout({
        seed,
        shift,
        luck: 0,
        count: kick.count,
        firstRound: false,
        perfect: kick.rating === 'PERFECT',
      });
      expect(layout.snacks.length).toBeGreaterThan(0);
    }
  });
});

import type { RoundLayout } from './PatternSpawner.ts';
import { SNACKS_BY_RARITY } from '../data/snacks.ts';

export function onboardingRunIndex(lifetimeRuns: number): 0 | 1 | 2 | null {
  if (lifetimeRuns === 0) return 0;
  if (lifetimeRuns === 1) return 1;
  if (lifetimeRuns === 2) return 2;
  return null;
}

export function applyOnboardingLayout(layout: RoundLayout, run: 0 | 1 | 2): RoundLayout {
  if (run === 0) {
    layout.obstacles = layout.obstacles.slice(0, 1);
  }
  if (run === 1) {
    layout.obstacles = layout.obstacles.slice(0, 2);
    layout.snacks = layout.snacks.map((snack, index) =>
      index < 4 ? { ...snack, band: 'ground' as const } : snack,
    );
  }
  if (run === 2) {
    const hasRare = layout.snacks.some((snack) => snack.rarity !== 'COMMON');
    const rare = SNACKS_BY_RARITY.RARE[0];
    const target = layout.snacks[0];
    if (!hasRare && rare && target) {
      target.snackId = rare.id;
      target.rarity = 'RARE';
      target.weight = rare.weight;
      target.baseValue = rare.baseValue;
    }
  }
  return layout;
}

export function shutterSpeedScale(run: 0 | 1 | 2 | null): number {
  return run === 0 ? 0.88 : 1;
}

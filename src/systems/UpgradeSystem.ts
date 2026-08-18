import type {
  EndReason,
  KickRating,
  Rarity,
  RoundResult,
  UpgradeId,
  UpgradeLevel,
  UpgradeLevels,
} from '../types/game.ts';
import {
  ESCAPE_MULTIPLIERS,
  FAILURE_PAYOUT_RATIO,
  FIRST_WIN_BONUS,
  KICK_BONUS_PERFECT,
} from '../data/constants.ts';
import { UPGRADE_MAX_LEVEL, upgradeCost } from '../data/upgrades.ts';
import { shiftFromWins } from '../data/shifts.ts';

export function escapeMultiplier(gap: number): number {
  for (const row of ESCAPE_MULTIPLIERS) {
    if (gap >= row.minGap) return row.multiplier;
  }
  return 1;
}

export function settleRound(input: {
  reason: EndReason;
  seed: number;
  shift: number;
  kickRating: KickRating;
  runTimeMs: number;
  potentialValue: number;
  totalWeight: number;
  collectedCount: number;
  rarityCounts: Record<Rarity, number>;
  obstacleHits: number;
  bagFullCount: number;
  shutterGapAtEnd: number;
  hasWonOnce: boolean;
}): RoundResult {
  const success = input.reason === 'SUCCESS';
  const multiplier = success ? escapeMultiplier(input.shutterGapAtEnd) : FAILURE_PAYOUT_RATIO;
  const kickBonus = input.kickRating === 'PERFECT' ? KICK_BONUS_PERFECT : 0;
  const firstWinBonus = !input.hasWonOnce && success ? FIRST_WIN_BONUS : 0;
  const coinsEarned = success
    ? Math.floor(input.potentialValue * multiplier) + kickBonus + firstWinBonus
    : Math.floor(input.potentialValue * FAILURE_PAYOUT_RATIO);
  return {
    reason: input.reason,
    success,
    seed: input.seed,
    shift: input.shift,
    kickRating: input.kickRating,
    runTimeMs: input.runTimeMs,
    potentialValue: input.potentialValue,
    escapeMultiplier: success ? multiplier : FAILURE_PAYOUT_RATIO,
    coinsEarned: Math.max(0, Math.floor(coinsEarned)),
    totalWeight: input.totalWeight,
    collectedCount: input.collectedCount,
    rarityCounts: input.rarityCounts,
    obstacleHits: input.obstacleHits,
    bagFullCount: input.bagFullCount,
    shutterGapAtEnd: input.shutterGapAtEnd,
  };
}

export function recommendUpgrade(input: {
  reason: EndReason;
  bagFullCount: number;
  kickRating: KickRating;
  rarityCounts: Record<Rarity, number>;
  levels: UpgradeLevels;
  coins: number;
}): UpgradeId | null {
  const affordable = (id: UpgradeId): boolean => {
    const level = input.levels[id];
    if (level >= UPGRADE_MAX_LEVEL) return false;
    const cost = upgradeCost(id, level);
    return cost !== null && input.coins >= cost;
  };
  const order: UpgradeId[] = [];
  if (input.reason === 'SHUTTER' && input.levels.shoes < UPGRADE_MAX_LEVEL) order.push('shoes');
  if (input.bagFullCount >= 1 && input.levels.bag < UPGRADE_MAX_LEVEL) order.push('bag');
  if (input.kickRating !== 'PERFECT' && input.levels.kick < UPGRADE_MAX_LEVEL) order.push('kick');
  const rarePlus = input.rarityCounts.RARE + input.rarityCounts.EPIC + input.rarityCounts.LEGENDARY;
  if (rarePlus === 0 && input.levels.luck < UPGRADE_MAX_LEVEL) order.push('luck');
  for (const id of order) {
    if (affordable(id)) return id;
  }
  let cheapest: { id: UpgradeId; cost: number } | null = null;
  for (const id of ['kick', 'shoes', 'luck', 'bag'] as const) {
    if (!affordable(id)) continue;
    const cost = upgradeCost(id, input.levels[id]) ?? 9999;
    if (!cheapest || cost < cheapest.cost) cheapest = { id, cost };
  }
  return cheapest?.id ?? null;
}

export class UpgradeSystem {
  private purchased = false;

  reset(): void {
    this.purchased = false;
  }

  get locked(): boolean {
    return this.purchased;
  }

  cost(id: UpgradeId, level: UpgradeLevel): number | null {
    return upgradeCost(id, level);
  }

  buy(
    id: UpgradeId,
    coins: number,
    levels: UpgradeLevels,
  ): { coins: number; levels: UpgradeLevels; cost: number } | null {
    if (this.purchased) return null;
    const level = levels[id];
    const cost = this.cost(id, level);
    if (cost === null || coins < cost) return null;
    this.purchased = true;
    const next = { ...levels };
    const raised = (level + 1) as UpgradeLevel;
    next[id] = raised > 4 ? 4 : raised;
    return { coins: coins - cost, levels: next, cost };
  }
}

export { shiftFromWins };

import type { CollectedSnackRecord, Rarity, SnackId } from '../types/game.ts';
import { COMBO_MULTIPLIERS, COMBO_WINDOW_MS } from '../data/constants.ts';
import { bagCapacity } from './speed.ts';
import { SNACK_BY_ID } from '../data/snacks.ts';

export function comboMultiplier(streak: number): number {
  if (streak <= 1) return COMBO_MULTIPLIERS[0];
  if (streak === 2) return COMBO_MULTIPLIERS[1];
  if (streak === 3) return COMBO_MULTIPLIERS[2];
  if (streak === 4) return COMBO_MULTIPLIERS[3];
  return COMBO_MULTIPLIERS[4];
}

export type CollectResult = 'collected' | 'bag-full' | 'ignored';

export class ScoreWeightSystem {
  private collected: CollectedSnackRecord[] = [];
  private combo = 0;
  private lastCollectMs = Number.NEGATIVE_INFINITY;
  private bagFullCount = 0;
  private bagFullLockUntil = 0;
  private seen = new Set<string>();
  private bagLevel = 0;
  private bagFullDisabled = false;

  reset(bagLevel: number, bagFullDisabled = false): void {
    this.collected = [];
    this.combo = 0;
    this.lastCollectMs = Number.NEGATIVE_INFINITY;
    this.bagFullCount = 0;
    this.bagFullLockUntil = 0;
    this.seen.clear();
    this.bagLevel = bagLevel;
    this.bagFullDisabled = bagFullDisabled;
  }

  get records(): readonly CollectedSnackRecord[] {
    return this.collected;
  }

  get comboStreak(): number {
    return this.combo;
  }

  get bagRejects(): number {
    return this.bagFullCount;
  }

  totalWeight(): number {
    return this.collected.reduce((sum, item) => sum + item.weight, 0);
  }

  potentialValue(): number {
    return this.collected.reduce((sum, item) => sum + item.awardedValue, 0);
  }

  rarityCounts(): Record<Rarity, number> {
    const counts: Record<Rarity, number> = { COMMON: 0, RARE: 0, EPIC: 0, LEGENDARY: 0 };
    for (const item of this.collected) counts[item.rarity] += 1;
    return counts;
  }

  tickCombo(nowMs: number): void {
    if (this.combo > 0 && nowMs - this.lastCollectMs > COMBO_WINDOW_MS) {
      this.combo = 0;
    }
  }

  resetCombo(): void {
    this.combo = 0;
  }

  collect(input: { instanceId: string; snackId: SnackId; nowMs: number }): {
    result: CollectResult;
    record?: CollectedSnackRecord;
  } {
    if (this.seen.has(input.instanceId)) return { result: 'ignored' };
    this.tickCombo(input.nowMs);
    const def = SNACK_BY_ID[input.snackId];
    if (!this.bagFullDisabled && this.totalWeight() + def.weight > bagCapacity(this.bagLevel)) {
      if (input.nowMs < this.bagFullLockUntil) return { result: 'ignored' };
      this.bagFullCount += 1;
      this.bagFullLockUntil = input.nowMs + 800;
      return { result: 'bag-full' };
    }
    this.seen.add(input.instanceId);
    this.combo += 1;
    this.lastCollectMs = input.nowMs;
    const record: CollectedSnackRecord = {
      instanceId: input.instanceId,
      snackId: def.id,
      rarity: def.rarity,
      weight: def.weight,
      awardedValue: Math.round(def.baseValue * comboMultiplier(this.combo)),
      collectedAtMs: input.nowMs,
    };
    this.collected.push(record);
    return { result: 'collected', record };
  }

  dropLast(count: number): CollectedSnackRecord[] {
    const dropped: CollectedSnackRecord[] = [];
    for (let i = 0; i < count; i += 1) {
      const item = this.collected.pop();
      if (!item) break;
      this.seen.delete(item.instanceId);
      dropped.push(item);
    }
    return dropped;
  }
}

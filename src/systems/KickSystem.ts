import type { KickRating } from '../types/game.ts';
import {
  CHARGE_AUTO_RELEASE_MS,
  CHARGE_FULL_MS,
  GOOD_MIN,
  OVERCHARGE_EFFECTIVE,
  PERFECT_MIN,
  SPAWN_COUNT_MAX,
  SPAWN_COUNT_MIN,
  STRONG_MIN,
  WEAK_CLAMP_EFFECTIVE,
  WEAK_CLAMP_MAX,
} from '../data/constants.ts';
import { clamp } from '../utils/math.ts';

export interface KickResolve {
  rating: KickRating;
  effectiveCharge: number;
  normalized: number;
  count: number;
  elapsedMs: number;
}

export function chargeNormalized(elapsedMs: number): number {
  return clamp(elapsedMs / CHARGE_FULL_MS, 0, 1);
}

export function ratingAt(elapsedMs: number): KickRating {
  if (elapsedMs >= CHARGE_AUTO_RELEASE_MS) return 'OVERCHARGE';
  const n = chargeNormalized(elapsedMs);
  if (n < WEAK_CLAMP_MAX) return 'WEAK';
  if (n < GOOD_MIN) return 'WEAK';
  if (n < PERFECT_MIN) return 'GOOD';
  if (n < STRONG_MIN) return 'PERFECT';
  if (n <= 1) return 'STRONG';
  return 'OVERCHARGE';
}

export function effectiveChargeAt(elapsedMs: number): number {
  if (elapsedMs >= CHARGE_AUTO_RELEASE_MS) return OVERCHARGE_EFFECTIVE;
  const n = chargeNormalized(elapsedMs);
  if (n < WEAK_CLAMP_MAX) return WEAK_CLAMP_EFFECTIVE;
  return n;
}

export function spawnCountFor(
  effectiveCharge: number,
  rating: KickRating,
  kickLevel: number,
): number {
  let count = 6 + Math.round(effectiveCharge * 4) + kickLevel;
  if (rating === 'PERFECT') count += 2;
  if (rating === 'OVERCHARGE') count -= 1;
  return clamp(count, SPAWN_COUNT_MIN, SPAWN_COUNT_MAX);
}

export function resolveKick(elapsedMs: number, kickLevel: number): KickResolve {
  const rating = ratingAt(elapsedMs);
  const effectiveCharge = effectiveChargeAt(elapsedMs);
  return {
    rating,
    effectiveCharge,
    normalized: chargeNormalized(elapsedMs),
    count: spawnCountFor(effectiveCharge, rating, kickLevel),
    elapsedMs,
  };
}

export class KickSystem {
  private charging = false;
  private startedAtMs = 0;
  private resolved: KickResolve | null = null;

  get isCharging(): boolean {
    return this.charging;
  }

  get result(): KickResolve | null {
    return this.resolved;
  }

  reset(): void {
    this.charging = false;
    this.startedAtMs = 0;
    this.resolved = null;
  }

  start(atMs: number): boolean {
    if (this.resolved || this.charging) return false;
    this.charging = true;
    this.startedAtMs = atMs;
    return true;
  }

  elapsed(atMs: number): number {
    if (!this.charging) return 0;
    return Math.max(0, atMs - this.startedAtMs);
  }

  preview(atMs: number): { normalized: number; ratingPreview: KickRating } {
    const elapsedMs = this.elapsed(atMs);
    return { normalized: chargeNormalized(elapsedMs), ratingPreview: ratingAt(elapsedMs) };
  }

  release(atMs: number, kickLevel: number): KickResolve | null {
    if (!this.charging || this.resolved) return null;
    return this.finish(this.elapsed(atMs), kickLevel);
  }

  autoReleaseIfNeeded(atMs: number, kickLevel: number): KickResolve | null {
    if (!this.charging || this.resolved) return null;
    if (this.elapsed(atMs) < CHARGE_AUTO_RELEASE_MS) return null;
    return this.finish(CHARGE_AUTO_RELEASE_MS, kickLevel);
  }

  cancel(): void {
    this.charging = false;
    this.startedAtMs = 0;
  }

  private finish(elapsedMs: number, kickLevel: number): KickResolve {
    this.charging = false;
    this.resolved = resolveKick(elapsedMs, kickLevel);
    return this.resolved;
  }
}

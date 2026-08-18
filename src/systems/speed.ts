import {
  BAG_BASE_CAPACITY,
  BAG_CAPACITY_PER_LEVEL,
  BAG_PENALTY_BASE,
  BAG_PENALTY_PER_LEVEL,
  BASE_RUN_SPEED,
  LOAD_RATIO_EXPONENT,
  RUN_SPEED_MAX,
  RUN_SPEED_MIN,
  SHOES_SPEED_PER_LEVEL,
} from '../data/constants.ts';
import { clamp } from '../utils/math.ts';

export function bagCapacity(bagLevel: number): number {
  return BAG_BASE_CAPACITY + BAG_CAPACITY_PER_LEVEL * bagLevel;
}

export function bagPenaltyCoefficient(bagLevel: number): number {
  return BAG_PENALTY_BASE - BAG_PENALTY_PER_LEVEL * bagLevel;
}

export function computeRunSpeed(input: {
  shoesLevel: number;
  bagLevel: number;
  totalWeight: number;
  stumbleMultiplier: number;
}): number {
  const baseSpeed = BASE_RUN_SPEED + SHOES_SPEED_PER_LEVEL * input.shoesLevel;
  const capacity = bagCapacity(input.bagLevel);
  const loadRatio = clamp(capacity <= 0 ? 1 : input.totalWeight / capacity, 0, 1);
  const weightMultiplier =
    1 - bagPenaltyCoefficient(input.bagLevel) * loadRatio ** LOAD_RATIO_EXPONENT;
  return clamp(
    baseSpeed * weightMultiplier * input.stumbleMultiplier,
    RUN_SPEED_MIN,
    RUN_SPEED_MAX,
  );
}

export class SpeedCache {
  private speed = BASE_RUN_SPEED;
  private shoesLevel = 0;
  private bagLevel = 0;
  private totalWeight = 0;
  private stumbleMultiplier = 1;

  get value(): number {
    return this.speed;
  }

  setLoad(totalWeight: number): number {
    if (totalWeight === this.totalWeight) return this.speed;
    this.totalWeight = totalWeight;
    return this.recompute();
  }

  setUpgrades(shoesLevel: number, bagLevel: number): number {
    if (shoesLevel === this.shoesLevel && bagLevel === this.bagLevel) return this.speed;
    this.shoesLevel = shoesLevel;
    this.bagLevel = bagLevel;
    return this.recompute();
  }

  setStumble(multiplier: number): number {
    if (multiplier === this.stumbleMultiplier) return this.speed;
    this.stumbleMultiplier = multiplier;
    return this.recompute();
  }

  reset(shoesLevel: number, bagLevel: number): number {
    this.shoesLevel = shoesLevel;
    this.bagLevel = bagLevel;
    this.totalWeight = 0;
    this.stumbleMultiplier = 1;
    return this.recompute();
  }

  private recompute(): number {
    this.speed = computeRunSpeed({
      shoesLevel: this.shoesLevel,
      bagLevel: this.bagLevel,
      totalWeight: this.totalWeight,
      stumbleMultiplier: this.stumbleMultiplier,
    });
    return this.speed;
  }
}

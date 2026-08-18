import { SEGMENT_COUNT, SEGMENT_LENGTH, SEGMENT_RIGHT_X } from '../data/constants.ts';
import { OBSTACLES } from '../data/obstacles.ts';
import { PATTERN_BY_ID, PATTERNS } from '../data/patterns.ts';
import { LUCK_WEIGHTS, SNACKS } from '../data/snacks.ts';
import { TEXTURE_KEYS, UI_STRINGS } from '../data/strings.ts';
import { SHIFTS } from '../data/shifts.ts';
import { UPGRADES } from '../data/upgrades.ts';
import { hasUniqueIds, sum } from '../utils/collections.ts';
import { isFiniteNumber } from '../utils/math.ts';

export function assertStartupInvariants(): void {
  const errors: string[] = [];

  if (!hasUniqueIds(SNACKS)) errors.push('duplicate snack IDs');
  if (!hasUniqueIds(OBSTACLES)) errors.push('duplicate obstacle IDs');
  if (!hasUniqueIds(PATTERNS)) errors.push('duplicate pattern IDs');
  if (!hasUniqueIds(UPGRADES)) errors.push('duplicate upgrade IDs');

  for (const snack of SNACKS) {
    if (!Number.isInteger(snack.baseValue) || snack.baseValue <= 0) {
      errors.push(`snack ${snack.id} baseValue must be a positive integer`);
    }
    if (!isFiniteNumber(snack.weight) || snack.weight <= 0) {
      errors.push(`snack ${snack.id} weight must be a finite number > 0`);
    }
  }

  for (const [luck, weights] of LUCK_WEIGHTS.entries()) {
    const total = sum([weights.COMMON, weights.RARE, weights.EPIC, weights.LEGENDARY]);
    if (total !== 100) {
      errors.push(`luck ${luck} rarity weights sum to ${total}, expected 100`);
    }
  }

  for (const upgrade of UPGRADES) {
    if (upgrade.costs.length !== 4) {
      errors.push(`upgrade ${upgrade.id} costs length must be 4`);
    }
    for (const cost of upgrade.costs) {
      if (!Number.isInteger(cost) || cost <= 0) {
        errors.push(`upgrade ${upgrade.id} has a non-positive cost`);
      }
    }
  }

  for (const shift of SHIFTS) {
    if (shift.startSpeed > shift.maxSpeed) {
      errors.push(`shift ${shift.shift} startSpeed exceeds maxSpeed`);
    }
    if (!(shift.acceleration > 0)) {
      errors.push(`shift ${shift.shift} acceleration must be positive`);
    }
    if (shift.fallback.length !== SEGMENT_COUNT) {
      errors.push(`shift ${shift.shift} fallback must have ${SEGMENT_COUNT} patterns`);
    }
    for (const patternId of shift.fallback) {
      if (!(patternId in PATTERN_BY_ID)) {
        errors.push(`shift ${shift.shift} fallback uses unknown pattern ${patternId}`);
      }
    }
  }

  if (SEGMENT_RIGHT_X.length !== SEGMENT_COUNT) {
    errors.push('segment right-edge table length mismatch');
  }

  for (const pattern of PATTERNS) {
    for (const obstacle of pattern.obstacles) {
      if (obstacle.d < 0 || obstacle.d > SEGMENT_LENGTH) {
        errors.push(`pattern ${pattern.id} obstacle d ${obstacle.d} out of 0-${SEGMENT_LENGTH}`);
      }
    }
    for (const snack of pattern.snacks) {
      if (snack.d < 0 || snack.d > SEGMENT_LENGTH) {
        errors.push(`pattern ${pattern.id} snack d ${snack.d} out of 0-${SEGMENT_LENGTH}`);
      }
    }
  }

  for (const key of Object.keys(UI_STRINGS)) {
    if (key.length === 0) errors.push('empty UI string key');
  }
  for (const key of Object.values(TEXTURE_KEYS)) {
    if (key.length === 0) errors.push('empty texture key');
  }

  if (errors.length > 0) {
    throw new Error(`Startup invariant failure:\n- ${errors.join('\n- ')}`);
  }
}

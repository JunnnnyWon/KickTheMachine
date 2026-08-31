import type {
  PatternId,
  Rarity,
  ShiftLevel,
  SlotBand,
  SnackId,
  UpgradeLevel,
} from '../types/game.ts';
import {
  CLEAR_EXTRA_SLOT_SPACING,
  EXIT_X,
  GROUND_Y,
  OVERHEAD_OBSTACLE_CLEARANCE,
  PATTERN_RETRY_LIMIT,
  PLAYER_START_X,
  SEGMENT_COUNT,
  SEGMENT_RIGHT_X,
  SLOT_CENTER_Y,
  SNACK_MIN_SPACING,
} from '../data/constants.ts';
import { PATTERN_BY_ID, PATTERNS } from '../data/patterns.ts';
import { getShift } from '../data/shifts.ts';
import { LUCK_WEIGHTS, RARITY_ORDER, SNACKS, SNACKS_BY_RARITY } from '../data/snacks.ts';
import { SeededRng } from '../core/SeededRng.ts';
import { OBSTACLE_BY_ID } from '../data/obstacles.ts';

export interface PlacedSnack {
  instanceId: string;
  snackId: SnackId;
  rarity: Rarity;
  worldX: number;
  worldY: number;
  band: SlotBand;
  weight: number;
  baseValue: number;
}

export interface PlacedObstacle {
  instanceId: string;
  obstacleId: keyof typeof OBSTACLE_BY_ID;
  worldX: number;
  worldY: number;
  overhead: boolean;
}

export interface RoundLayout {
  patterns: PatternId[];
  snacks: PlacedSnack[];
  obstacles: PlacedObstacle[];
  usedFallback: boolean;
}

const BAND_RANK: Record<SlotBand, number> = {
  premium: 0,
  high: 1,
  low: 2,
  ground: 3,
};

export function allowedPatterns(shift: ShiftLevel): PatternId[] {
  const def = getShift(shift);
  return PATTERNS.filter((pattern) => {
    if (pattern.minShift > shift) return false;
    if (pattern.shift5Only && shift !== 5) return false;
    return pattern.difficulty >= def.minDifficulty && pattern.difficulty <= def.maxDifficulty;
  }).map((pattern) => pattern.id);
}

function obstacleCount(ids: readonly PatternId[]): number {
  return ids.reduce((sum, id) => sum + PATTERN_BY_ID[id].obstacles.length, 0);
}

function canFollow(prev: PatternId, next: PatternId): boolean {
  if (prev === next) return false;
  if (PATTERN_BY_ID[prev].difficulty === 3 && PATTERN_BY_ID[next].difficulty === 3) return false;
  return true;
}

function includeCrouchPattern(patterns: PatternId[], allowed: readonly PatternId[]): boolean {
  if (patterns.some((id) => id === 'P11_LOW_CART')) return true;
  if (!allowed.includes('P11_LOW_CART')) return false;
  for (let i = 1; i < patterns.length; i += 1) {
    const prev = patterns[i - 1];
    const current = patterns[i];
    const next = patterns[i + 1];
    if (
      prev &&
      current &&
      PATTERN_BY_ID[current].obstacles.length === 1 &&
      canFollow(prev, 'P11_LOW_CART') &&
      (next === undefined || canFollow('P11_LOW_CART', next))
    ) {
      patterns[i] = 'P11_LOW_CART';
      return true;
    }
  }
  return false;
}

function spreadObstaclePatterns(patterns: PatternId[], shift: ShiftLevel): boolean {
  const requiredSegments = Math.min(6, shift + 3);
  const obstacleSegments = (): number =>
    patterns.reduce(
      (count, id, index) =>
        index < SEGMENT_COUNT - 1 && PATTERN_BY_ID[id].obstacles.length > 0 ? count + 1 : count,
      0,
    );
  const follows = (candidate: PatternId, index: number): boolean => {
    const prev = patterns[index - 1];
    const next = patterns[index + 1];
    return (
      (prev === undefined || canFollow(prev, candidate)) &&
      (next === undefined || canFollow(candidate, next))
    );
  };

  while (obstacleSegments() < requiredSegments) {
    const clearIndex = patterns.findIndex(
      (id, index) => index < SEGMENT_COUNT - 1 && PATTERN_BY_ID[id].obstacles.length === 0,
    );
    if (clearIndex < 1) return false;
    const sourceIndex = patterns.findIndex(
      (id, index) =>
        index > clearIndex && index < SEGMENT_COUNT - 1 && PATTERN_BY_ID[id].obstacles.length > 0,
    );
    if (sourceIndex < 0) return false;
    const clear = patterns[clearIndex];
    const source = patterns[sourceIndex];
    if (!clear || !source) return false;
    patterns[clearIndex] = source;
    patterns[sourceIndex] = clear;
    if (
      !follows(patterns[clearIndex]!, clearIndex) ||
      !follows(patterns[sourceIndex]!, sourceIndex)
    ) {
      patterns[clearIndex] = clear;
      patterns[sourceIndex] = source;
      return false;
    }
  }
  return true;
}

function trySelect(rng: SeededRng, shift: ShiftLevel): PatternId[] | null {
  const allowed = allowedPatterns(shift);
  const firstPool = allowed.filter((id) => PATTERN_BY_ID[id].firstSegmentAllowed);
  if (firstPool.length === 0) return null;
  const result: PatternId[] = [rng.pick(firstPool)];
  for (let i = 1; i < SEGMENT_COUNT; i += 1) {
    const prev = result[i - 1];
    if (prev === undefined) return null;
    const candidates = rng.shuffle(allowed).filter((id) => canFollow(prev, id));
    const pick = candidates[0];
    if (pick === undefined) return null;
    result.push(pick);
  }
  if (!result.some((id) => PATTERN_BY_ID[id].difficulty <= 1)) return null;
  if (!includeCrouchPattern(result, allowed)) return null;
  if (!spreadObstaclePatterns(result, shift)) return null;
  const target = getShift(shift).targetObstacles;
  if (Math.abs(obstacleCount(result) - target) > 1) return null;
  return result;
}

export function selectPatterns(
  rng: SeededRng,
  shift: ShiftLevel,
): { patterns: PatternId[]; usedFallback: boolean } {
  for (let attempt = 0; attempt < PATTERN_RETRY_LIMIT; attempt += 1) {
    const selected = trySelect(rng, shift);
    if (selected) return { patterns: selected, usedFallback: false };
  }
  return { patterns: repairFallback([...getShift(shift).fallback], shift), usedFallback: true };
}

function repairFallback(patterns: PatternId[], shift: ShiftLevel): PatternId[] {
  const allowed = allowedPatterns(shift);
  for (let i = 1; i < patterns.length; i += 1) {
    const prev = patterns[i - 1];
    const cur = patterns[i];
    if (prev === undefined || cur === undefined) continue;
    if (canFollow(prev, cur)) continue;
    const replacement = allowed.find((id) => {
      const next = patterns[i + 1];
      return canFollow(prev, id) && (next === undefined || canFollow(id, next));
    });
    if (replacement) patterns[i] = replacement;
  }
  includeCrouchPattern(patterns, allowed);
  spreadObstaclePatterns(patterns, shift);
  return patterns;
}

function gatedWeights(luck: UpgradeLevel, remainingCaps: Record<Rarity, number>): number[] {
  const base = LUCK_WEIGHTS[luck] ?? LUCK_WEIGHTS[0];
  if (!base) return [100, 0, 0, 0];
  const values = {
    COMMON: base.COMMON,
    RARE: base.RARE,
    EPIC: base.EPIC,
    LEGENDARY: base.LEGENDARY,
  };
  for (let i = RARITY_ORDER.length - 1; i >= 0; i -= 1) {
    const rarity = RARITY_ORDER[i];
    if (rarity === undefined) continue;
    if (remainingCaps[rarity] > 0) continue;
    const lower = RARITY_ORDER[i - 1];
    if (lower) values[lower] += values[rarity];
    values[rarity] = 0;
  }
  return RARITY_ORDER.map((rarity) => values[rarity]);
}

function rarityCaps(shift: ShiftLevel, luck: UpgradeLevel): Record<Rarity, number> {
  if (shift === 1) return { COMMON: 99, RARE: 2, EPIC: 0, LEGENDARY: 0 };
  if (shift === 2) return { COMMON: 99, RARE: 99, EPIC: 1, LEGENDARY: 0 };
  if (shift === 3) return { COMMON: 99, RARE: 99, EPIC: 2, LEGENDARY: 0 };
  if (shift === 5 && luck === 4) return { COMMON: 99, RARE: 99, EPIC: 99, LEGENDARY: 2 };
  return { COMMON: 99, RARE: 99, EPIC: 99, LEGENDARY: 1 };
}

function rollRarity(rng: SeededRng, luck: UpgradeLevel, remaining: Record<Rarity, number>): Rarity {
  const weights = gatedWeights(luck, remaining);
  const index = rng.nextWeightedIndex(weights);
  return RARITY_ORDER[index] ?? 'COMMON';
}

function pickSnack(rng: SeededRng, rarity: Rarity, band: SlotBand): SnackId {
  const pool = SNACKS_BY_RARITY[rarity];
  const fitting = pool.filter((snack) => snack.allowedSlots.includes(band));
  return rng.pick(fitting.length > 0 ? fitting : pool).id;
}

interface RawSlot {
  band: SlotBand;
  worldX: number;
  worldY: number;
  segmentIndex: number;
}

function collectSlots(patterns: readonly PatternId[]): RawSlot[] {
  const slots: RawSlot[] = [];
  for (let i = 0; i < patterns.length; i += 1) {
    const id = patterns[i];
    if (id === undefined) continue;
    const right = SEGMENT_RIGHT_X[i];
    if (right === undefined) continue;
    for (const snack of PATTERN_BY_ID[id].snacks) {
      slots.push({
        band: snack.band,
        worldX: right - snack.d,
        worldY: SLOT_CENTER_Y[snack.band],
        segmentIndex: i,
      });
    }
  }
  return slots.sort((a, b) => BAND_RANK[a.band] - BAND_RANK[b.band] || b.worldX - a.worldX);
}

function extraGroundSlots(patterns: readonly PatternId[], needed: number): RawSlot[] {
  const extras: RawSlot[] = [];
  for (let i = 0; i < patterns.length && extras.length < needed; i += 1) {
    const id = patterns[i];
    if (id === undefined || PATTERN_BY_ID[id].id !== 'P00_CLEAR') continue;
    const right = SEGMENT_RIGHT_X[i];
    if (right === undefined) continue;
    for (let d = 80; d <= 360 && extras.length < needed; d += CLEAR_EXTRA_SLOT_SPACING) {
      extras.push({
        band: 'ground',
        worldX: right - d,
        worldY: SLOT_CENTER_Y.ground,
        segmentIndex: i,
      });
    }
  }
  let cursor = PLAYER_START_X - 120;
  while (extras.length < needed && cursor > EXIT_X + 80) {
    extras.push({
      band: 'ground',
      worldX: cursor,
      worldY: SLOT_CENTER_Y.ground,
      segmentIndex: 0,
    });
    cursor -= CLEAR_EXTRA_SLOT_SPACING;
  }
  return extras;
}

function applyPerfectGuarantee(rarities: Rarity[], shift: ShiftLevel): void {
  const required: Rarity = shift <= 2 ? 'RARE' : 'EPIC';
  if (rarities.some((rarity) => rarityRank(rarity) >= rarityRank(required))) return;
  let lowest = 0;
  for (let i = 1; i < rarities.length; i += 1) {
    const current = rarities[i];
    const best = rarities[lowest];
    if (current && best && rarityRank(current) < rarityRank(best)) lowest = i;
  }
  rarities[lowest] = required;
}

function rarityRank(rarity: Rarity): number {
  return RARITY_ORDER.indexOf(rarity);
}

function ensureFirstRoundRare(snacks: PlacedSnack[], slots: RawSlot[]): void {
  const early = snacks.filter((snack) => snack.worldX >= 2460);
  if (early.some((snack) => snack.rarity !== 'COMMON')) return;
  const target =
    snacks.find((snack) => snack.rarity === 'COMMON' && snack.worldX >= 2460) ?? snacks[0];
  const rare = SNACKS_BY_RARITY.RARE[0];
  const slot = slots.find((item) => item.worldX === target?.worldX);
  if (!target || !rare) return;
  target.snackId = rare.id;
  target.rarity = 'RARE';
  target.weight = rare.weight;
  target.baseValue = rare.baseValue;
  if (slot) {
    target.band = slot.band;
    target.worldY = slot.worldY;
  }
}

export function generateLayout(input: {
  seed: number;
  shift: ShiftLevel;
  luck: UpgradeLevel;
  count: number;
  firstRound: boolean;
  perfect: boolean;
  round?: ShiftLevel;
}): RoundLayout {
  const rng = new SeededRng(input.seed);
  const layoutShift = Math.max(input.shift, input.round ?? input.shift) as ShiftLevel;
  const selected = selectPatterns(rng, layoutShift);
  const remaining = rarityCaps(layoutShift, input.luck);
  const rarities: Rarity[] = [];
  for (let i = 0; i < input.count; i += 1) {
    const rarity = rollRarity(rng, input.luck, remaining);
    remaining[rarity] -= 1;
    rarities.push(rarity);
  }
  if (input.perfect) applyPerfectGuarantee(rarities, input.shift);

  let slots = collectSlots(selected.patterns);
  if (slots.length < input.count) {
    slots = [...slots, ...extraGroundSlots(selected.patterns, input.count - slots.length)];
  }
  if (slots.length > input.count) {
    const drop = slots.length - input.count;
    const commonSlots = slots.filter((slot) => slot.band === 'ground' || slot.band === 'low');
    const removable = (commonSlots.length >= drop ? commonSlots : slots).slice(-drop);
    slots = slots.filter((slot) => !removable.includes(slot));
  }

  const snacks: PlacedSnack[] = [];
  for (let i = 0; i < rarities.length; i += 1) {
    const rarity = rarities[i] ?? 'COMMON';
    const slot = slots[i] ?? extraGroundSlots(selected.patterns, 1)[0];
    if (!slot) continue;
    const snackId = pickSnack(rng, rarity, slot.band);
    const def = SNACKS.find((snack) => snack.id === snackId);
    if (!def) continue;
    snacks.push({
      instanceId: `s${input.seed}-${i}`,
      snackId,
      rarity: def.rarity,
      worldX: slot.worldX,
      worldY: slot.worldY,
      band: slot.band,
      weight: def.weight,
      baseValue: def.baseValue,
    });
  }

  spaceSnacks(snacks);
  if (input.firstRound) ensureFirstRoundRare(snacks, slots);

  const obstacles: PlacedObstacle[] = [];
  for (let i = 0; i < selected.patterns.length; i += 1) {
    const id = selected.patterns[i];
    const right = SEGMENT_RIGHT_X[i];
    if (id === undefined || right === undefined) continue;
    const lastSegment = i === selected.patterns.length - 1;
    for (const [j, obstacle] of PATTERN_BY_ID[id].obstacles.entries()) {
      if (lastSegment && obstacle.d >= 200) continue;
      const def = OBSTACLE_BY_ID[obstacle.id];
      if (!def) continue;
      obstacles.push({
        instanceId: `o${input.seed}-${i}-${j}`,
        obstacleId: obstacle.id,
        worldX: right - obstacle.d,
        worldY:
          GROUND_Y - (obstacle.overhead ? OVERHEAD_OBSTACLE_CLEARANCE : 0) - def.sensorHeight / 2,
        overhead: obstacle.overhead === true,
      });
    }
  }

  return {
    patterns: selected.patterns,
    snacks,
    obstacles,
    usedFallback: selected.usedFallback,
  };
}

function spaceSnacks(snacks: PlacedSnack[]): void {
  snacks.sort((a, b) => b.worldX - a.worldX);
  for (let i = 1; i < snacks.length; i += 1) {
    const prev = snacks[i - 1];
    const cur = snacks[i];
    if (!prev || !cur) continue;
    if (Math.abs(prev.worldX - cur.worldX) < SNACK_MIN_SPACING) {
      cur.worldX = Math.min(cur.worldX, prev.worldX - SNACK_MIN_SPACING);
    }
    cur.worldX = Math.min(PLAYER_START_X - 1, Math.max(EXIT_X + 1, cur.worldX));
  }
}

export function layoutConstraintsOk(layout: RoundLayout, shift: ShiftLevel): boolean {
  const first = layout.patterns[0];
  if (!first || !PATTERN_BY_ID[first].firstSegmentAllowed) return false;
  for (let i = 1; i < layout.patterns.length; i += 1) {
    const prev = layout.patterns[i - 1];
    const cur = layout.patterns[i];
    if (!prev || !cur || !canFollow(prev, cur)) return false;
  }
  if (!layout.patterns.some((id) => PATTERN_BY_ID[id].difficulty <= 1)) return false;
  const target = getShift(shift).targetObstacles;
  if (Math.abs(obstacleCount(layout.patterns) - target) > 1) return false;
  for (const snack of layout.snacks) {
    if (snack.worldX <= EXIT_X || snack.worldX >= PLAYER_START_X) return false;
  }
  return true;
}

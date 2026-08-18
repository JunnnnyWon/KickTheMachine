import type { CollectedSnackRecord, ObstacleId } from '../types/game.ts';
import { HIT_INVULNERABILITY_MS } from '../data/constants.ts';
import { OBSTACLE_BY_ID } from '../data/obstacles.ts';
import type { ScoreWeightSystem } from './ScoreWeightSystem.ts';

export interface StumbleState {
  untilMs: number;
  multiplier: number;
}

export interface HitResult {
  obstacleId: ObstacleId;
  severity: 'MINOR' | 'MAJOR';
  dropped: CollectedSnackRecord[];
  stumble: StumbleState;
}

export class CollisionResolver {
  private invulnUntil = 0;
  private triggered = new Set<string>();
  private stumble: StumbleState = { untilMs: 0, multiplier: 1 };
  private hits = 0;

  reset(): void {
    this.invulnUntil = 0;
    this.triggered.clear();
    this.stumble = { untilMs: 0, multiplier: 1 };
    this.hits = 0;
  }

  get hitCount(): number {
    return this.hits;
  }

  stumbleMultiplier(nowMs: number): number {
    return nowMs < this.stumble.untilMs ? this.stumble.multiplier : 1;
  }

  resolve(input: {
    instanceId: string;
    obstacleId: ObstacleId;
    nowMs: number;
    airborne: boolean;
    scores: ScoreWeightSystem;
  }): HitResult | null {
    if (this.triggered.has(input.instanceId)) return null;
    if (input.nowMs < this.invulnUntil) return null;
    const def = OBSTACLE_BY_ID[input.obstacleId];
    if (!def) return null;
    if (input.obstacleId === 'puddle' && input.airborne) return null;
    this.triggered.add(input.instanceId);
    this.hits += 1;
    this.invulnUntil = input.nowMs + HIT_INVULNERABILITY_MS;
    input.scores.resetCombo();
    const dropped = def.dropCount > 0 ? input.scores.dropLast(def.dropCount) : [];
    const next: StumbleState = {
      untilMs: input.nowMs + def.stumbleMs,
      multiplier: def.stumbleMultiplier,
    };
    if (
      next.multiplier < this.stumbleMultiplier(input.nowMs) ||
      input.nowMs >= this.stumble.untilMs
    ) {
      this.stumble = next;
    }
    return {
      obstacleId: def.id,
      severity: def.severity,
      dropped,
      stumble: this.stumble,
    };
  }
}

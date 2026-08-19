import type { EndReason, ShiftLevel, ShutterStage } from '../types/game.ts';
import { RUN_TIMEOUT_MS, SHUTTER_CAPTURE_GAP } from '../data/constants.ts';
import { getShift } from '../data/shifts.ts';
import { pickEndReason } from '../core/RoundStateMachine.ts';

export type WarnBand = 'SAFE' | 'NOTICE' | 'WARNING' | 'DANGER';

export function warnBandFromGap(gap: number): WarnBand {
  if (gap <= 199) return 'DANGER';
  if (gap <= 359) return 'WARNING';
  if (gap <= 600) return 'NOTICE';
  return 'SAFE';
}

export function shutterSpeed(shift: ShiftLevel, elapsedSec: number): number {
  const def = getShift(shift);
  return Math.min(def.startSpeed + def.acceleration * elapsedSec, def.maxSpeed);
}

export function shutterStage(gap: number): ShutterStage {
  if (gap <= SHUTTER_CAPTURE_GAP) return 'CAPTURE';
  if (gap <= 199) return 'CRITICAL';
  if (gap <= 359) return 'DANGER';
  if (gap <= 600) return 'CAUTION';
  return 'SAFE';
}

export class ShutterSystem {
  private elapsedMs = 0;
  private paused = false;
  private x = 0;
  private shift: ShiftLevel = 1;
  private speedScale = 1;
  private currentWarn: WarnBand = 'SAFE';
  private warnSince = 0;

  reset(startX: number, shift: ShiftLevel, speedScale = 1): void {
    this.elapsedMs = 0;
    this.paused = false;
    this.x = startX;
    this.shift = shift;
    this.speedScale = speedScale;
    this.currentWarn = 'SAFE';
    this.warnSince = 0;
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
  }

  advance(deltaMs: number, running: boolean): void {
    if (this.paused || !running) return;
    this.elapsedMs += deltaMs;
    const speed = shutterSpeed(this.shift, this.elapsedMs / 1000) * this.speedScale;
    this.x -= speed * (deltaMs / 1000);
  }

  get positionX(): number {
    return this.x;
  }

  get elapsed(): number {
    return this.elapsedMs;
  }

  gap(playerX: number): number {
    return this.x - playerX;
  }

  stage(playerX: number): ShutterStage {
    return shutterStage(this.gap(playerX));
  }

  ending(playerX: number, exitX: number): EndReason | null {
    const reasons: EndReason[] = [];
    if (playerX <= exitX) reasons.push('SUCCESS');
    if (this.gap(playerX) <= SHUTTER_CAPTURE_GAP) reasons.push('SHUTTER');
    if (this.elapsedMs >= RUN_TIMEOUT_MS) reasons.push('TIMEOUT');
    if (reasons.length === 0) return null;
    return pickEndReason(reasons);
  }

  displayWarn(playerX: number, nowMs: number): WarnBand {
    const next = warnBandFromGap(this.gap(playerX));
    const rank: Record<WarnBand, number> = { SAFE: 0, NOTICE: 1, WARNING: 2, DANGER: 3 };
    if (rank[next] > rank[this.currentWarn]) {
      this.currentWarn = next;
      this.warnSince = nowMs;
      return this.currentWarn;
    }
    if (rank[next] < rank[this.currentWarn] && nowMs - this.warnSince >= 250) {
      this.currentWarn = next;
      this.warnSince = nowMs;
    }
    return this.currentWarn;
  }
}

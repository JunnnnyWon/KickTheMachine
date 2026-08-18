import type { RoundState } from '../types/game.ts';
import { UI_STRINGS } from '../data/strings.ts';

export class TutorialSystem {
  private collectCount = 0;
  private chargeStartedAt: number | null = null;
  private runStartedAt: number | null = null;
  private weightHintUntil = 0;
  completed: boolean;

  constructor(completed: boolean) {
    this.completed = completed;
  }

  reset(completed: boolean): void {
    this.completed = completed;
    this.collectCount = 0;
    this.chargeStartedAt = null;
    this.runStartedAt = null;
    this.weightHintUntil = 0;
  }

  onCharge(nowMs: number): void {
    this.chargeStartedAt = nowMs;
  }

  onRun(nowMs: number): void {
    this.runStartedAt = nowMs;
  }

  isRunFresh(nowMs: number): boolean {
    return this.runStartedAt !== null && nowMs - this.runStartedAt < 400;
  }

  onCollect(nowMs: number): void {
    this.collectCount += 1;
    if (this.collectCount === 3) this.weightHintUntil = nowMs + 1800;
  }

  onResult(): boolean {
    if (this.completed) return false;
    this.completed = true;
    return true;
  }

  text(state: RoundState, nowMs: number, inputUnlocked: boolean): string | null {
    if (this.completed) return null;
    if (state === 'READY') return UI_STRINGS.hold;
    if (
      state === 'CHARGING' &&
      this.chargeStartedAt !== null &&
      nowMs - this.chargeStartedAt >= 300
    ) {
      return UI_STRINGS.releaseInGreen;
    }
    if (state === 'RUN_ACTIVE' && inputUnlocked) {
      if (nowMs < this.weightHintUntil) return UI_STRINGS.moreSnacks;
      if (this.collectCount === 0) return UI_STRINGS.tapToJump;
    }
    return null;
  }
}

import type { RoundState } from '../types/game.ts';
import { COPY } from '../config/copy.ts';

export class TutorialSystem {
  private collectCount = 0;
  private runStartedAt: number | null = null;
  private shown = new Set<string>();
  private current: { text: string; until: number } | null = null;
  completed: boolean;

  constructor(completed: boolean) {
    this.completed = completed;
  }

  reset(completed: boolean): void {
    this.completed = completed;
    this.collectCount = 0;
    this.runStartedAt = null;
    this.shown.clear();
    this.current = null;
  }

  onCharge(_nowMs: number): void {}

  onRun(nowMs: number): void {
    this.runStartedAt = nowMs;
  }

  isRunFresh(nowMs: number): boolean {
    return this.runStartedAt !== null && nowMs - this.runStartedAt < 400;
  }

  onCollect(nowMs: number): void {
    this.collectCount += 1;
    if (this.collectCount === 3) this.pulse(COPY.weightHint, nowMs);
  }

  onWarning(nowMs: number): void {
    this.pulse(COPY.greedHint, nowMs);
  }

  onResult(): boolean {
    if (this.completed) return false;
    this.completed = true;
    return true;
  }

  text(state: RoundState, nowMs: number, inputUnlocked: boolean, rating?: string): string | null {
    if (this.current && nowMs >= this.current.until) this.current = null;
    if (state === 'READY') this.pulse(COPY.hold, nowMs);
    if (state === 'CHARGING' && rating === 'PERFECT') this.pulse(COPY.release, nowMs);
    if (state === 'RUN_ACTIVE' && inputUnlocked && this.collectCount === 0) {
      this.pulse(COPY.jump, nowMs);
    }
    return this.current?.text ?? null;
  }

  private pulse(text: string, nowMs: number): void {
    if (this.shown.has(text)) return;
    this.shown.add(text);
    this.current = { text, until: nowMs + 1800 };
  }
}

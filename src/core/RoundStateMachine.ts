import type { EndReason, RoundState } from '../types/game.ts';
import type { GameEventMap } from '../types/events.ts';
import { TypedEventBus } from './TypedEventBus.ts';

export const ALLOWED_TRANSITIONS: Record<RoundState, readonly RoundState[]> = {
  BOOT: ['MENU'],
  MENU: ['ROUND_INTRO'],
  ROUND_INTRO: ['READY'],
  READY: ['CHARGING', 'PAUSED'],
  CHARGING: ['KICK_RESOLVE', 'PAUSED'],
  KICK_RESOLVE: ['RUN_ACTIVE', 'PAUSED'],
  RUN_ACTIVE: ['ROUND_SETTLE', 'PAUSED'],
  PAUSED: ['READY', 'KICK_RESOLVE', 'RUN_ACTIVE'],
  ROUND_SETTLE: ['RESULT'],
  RESULT: ['ROUND_INTRO'],
};

export const END_REASON_PRIORITY: readonly EndReason[] = [
  'SUCCESS',
  'SHUTTER',
  'TIMEOUT',
  'INTERNAL_ERROR',
];

export function pickEndReason(candidates: readonly EndReason[]): EndReason {
  for (const reason of END_REASON_PRIORITY) {
    if (candidates.includes(reason)) return reason;
  }
  return 'INTERNAL_ERROR';
}

export class RoundStateMachine {
  private state: RoundState;
  private resumeState: RoundState | null = null;
  private ended = false;
  private endReason: EndReason | null = null;
  private readonly bus: TypedEventBus<GameEventMap>;
  private readonly invalid: 'throw' | 'ignore';

  constructor(
    bus: TypedEventBus<GameEventMap>,
    initial: RoundState = 'MENU',
    invalid: 'throw' | 'ignore' = 'throw',
  ) {
    this.bus = bus;
    this.invalid = invalid;
    this.state = initial;
  }

  getState(): RoundState {
    return this.state;
  }

  isEnded(): boolean {
    return this.ended;
  }

  getEndReason(): EndReason | null {
    return this.endReason;
  }

  canTransition(to: RoundState): boolean {
    return ALLOWED_TRANSITIONS[this.state].includes(to);
  }

  transition(to: RoundState): boolean {
    if (!this.canTransition(to)) {
      if (this.invalid === 'throw') {
        throw new Error(`Invalid round transition ${this.state} -> ${to}`);
      }
      return false;
    }
    const from = this.state;
    this.state = to;
    this.bus.emit('ROUND_STATE_CHANGED', { from, to });
    return true;
  }

  pause(): boolean {
    if (this.state === 'PAUSED') return false;
    if (!this.canTransition('PAUSED')) return false;
    this.resumeState = this.state === 'CHARGING' ? 'READY' : this.state;
    return this.transition('PAUSED');
  }

  resume(): boolean {
    if (this.state !== 'PAUSED' || this.resumeState === null) return false;
    const to = this.resumeState;
    this.resumeState = null;
    return this.transition(to);
  }

  endRound(reason: EndReason): boolean {
    if (this.ended) return false;
    if (this.state === 'PAUSED') {
      this.resumeState = 'RUN_ACTIVE';
      if (!this.resume()) return false;
    }
    if (this.state !== 'RUN_ACTIVE') return false;
    this.ended = true;
    this.endReason = reason;
    return this.transition('ROUND_SETTLE');
  }

  enterResult(): boolean {
    if (this.state !== 'ROUND_SETTLE') return false;
    return this.transition('RESULT');
  }

  resetRound(): void {
    this.ended = false;
    this.endReason = null;
    this.resumeState = null;
    if (this.state === 'RESULT') {
      this.transition('ROUND_INTRO');
    }
  }
}

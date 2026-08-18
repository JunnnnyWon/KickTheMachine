import { describe, expect, it } from 'vitest';
import {
  ALLOWED_TRANSITIONS,
  pickEndReason,
  RoundStateMachine,
} from '../../core/RoundStateMachine.ts';
import { TypedEventBus } from '../../core/TypedEventBus.ts';
import type { GameEventMap } from '../../types/events.ts';
import type { RoundState } from '../../types/game.ts';

const ALL_STATES = Object.keys(ALLOWED_TRANSITIONS) as RoundState[];

function machine(): RoundStateMachine {
  return new RoundStateMachine(new TypedEventBus<GameEventMap>(), 'BOOT', 'throw');
}

describe('UT-014 RoundStateMachine', () => {
  it('allows every listed transition and rejects the rest', () => {
    for (const from of ALL_STATES) {
      const allowed = ALLOWED_TRANSITIONS[from];
      for (const to of ALL_STATES) {
        const sm = new RoundStateMachine(new TypedEventBus<GameEventMap>(), from, 'ignore');
        const ok = sm.transition(to);
        if (allowed.includes(to)) {
          expect(ok).toBe(true);
          expect(sm.getState()).toBe(to);
        } else {
          expect(ok).toBe(false);
          expect(sm.getState()).toBe(from);
        }
      }
    }
  });

  it('throws on invalid transitions in strict mode', () => {
    const sm = machine();
    expect(() => sm.transition('READY')).toThrow(/Invalid round transition/);
  });

  it('maps CHARGING pause back to READY', () => {
    const sm = new RoundStateMachine(new TypedEventBus<GameEventMap>(), 'READY');
    sm.transition('CHARGING');
    expect(sm.pause()).toBe(true);
    expect(sm.getState()).toBe('PAUSED');
    expect(sm.resume()).toBe(true);
    expect(sm.getState()).toBe('READY');
  });

  it('resumes RUN_ACTIVE to the same state', () => {
    const sm = new RoundStateMachine(new TypedEventBus<GameEventMap>(), 'KICK_RESOLVE');
    sm.transition('RUN_ACTIVE');
    sm.pause();
    sm.resume();
    expect(sm.getState()).toBe('RUN_ACTIVE');
  });
});

describe('UT-015 endRound', () => {
  it('confirms only the first call even if many reasons fire', () => {
    const sm = new RoundStateMachine(new TypedEventBus<GameEventMap>(), 'RUN_ACTIVE');
    expect(sm.endRound('SHUTTER')).toBe(true);
    expect(sm.endRound('SUCCESS')).toBe(false);
    expect(sm.endRound('TIMEOUT')).toBe(false);
    expect(sm.getEndReason()).toBe('SHUTTER');
    expect(sm.getState()).toBe('ROUND_SETTLE');
  });

  it('picks SUCCESS over SHUTTER over TIMEOUT in one frame', () => {
    expect(pickEndReason(['TIMEOUT', 'SHUTTER', 'SUCCESS'])).toBe('SUCCESS');
    expect(pickEndReason(['TIMEOUT', 'SHUTTER'])).toBe('SHUTTER');
    expect(pickEndReason(['TIMEOUT'])).toBe('TIMEOUT');
  });
});

describe('listener stability across resets', () => {
  it('does not grow listeners across ten round resets', () => {
    const bus = new TypedEventBus<GameEventMap>();
    const sm = new RoundStateMachine(bus, 'MENU');
    const unsub = bus.on('ROUND_STATE_CHANGED', () => undefined);
    const before = bus.listenerCount();
    sm.transition('ROUND_INTRO');
    for (let i = 0; i < 10; i += 1) {
      sm.transition('READY');
      sm.transition('CHARGING');
      sm.transition('KICK_RESOLVE');
      sm.transition('RUN_ACTIVE');
      sm.endRound('SUCCESS');
      sm.enterResult();
      sm.resetRound();
    }
    expect(bus.listenerCount()).toBe(before);
    unsub();
    expect(bus.listenerCount()).toBe(0);
  });
});

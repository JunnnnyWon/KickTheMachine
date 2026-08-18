import { describe, expect, it } from 'vitest';
import { GameSession } from '../../app/GameSession.ts';
import { SAVE_CORRUPT_KEY, SAVE_KEY } from '../../data/constants.ts';
import {
  MemoryStore,
  SaveSystem,
  createDefaultSave,
  type KeyValueStore,
} from '../../systems/SaveSystem.ts';

class ThrowingStore implements KeyValueStore {
  getItem(): string | null {
    throw new Error('blocked');
  }
  setItem(): void {
    throw new Error('blocked');
  }
  removeItem(): void {
    throw new Error('blocked');
  }
}

describe('SaveSystem', () => {
  it('loads defaults when storage is empty and persists them', () => {
    const store = new MemoryStore();
    const saves = new SaveSystem(store, () => 'abcd1234');
    const snapshot = saves.getSnapshot();
    expect(snapshot.version).toBe(1);
    expect(snapshot.installId).toBe('abcd1234');
    expect(snapshot.coins).toBe(0);
    expect(store.getItem(SAVE_KEY)).toContain('abcd1234');
  });

  it('round-trips a normal save', () => {
    const store = new MemoryStore();
    const first = new SaveSystem(store, () => 'abcd1234');
    first.write((draft) => {
      draft.coins = 40;
      draft.upgrades.kick = 1;
    });
    const second = new SaveSystem(store, () => 'ffff0000');
    expect(second.getSnapshot().coins).toBe(40);
    expect(second.getSnapshot().upgrades.kick).toBe(1);
    expect(second.getSnapshot().installId).toBe('abcd1234');
  });

  it('fills missing fields and clamps invalid numbers', () => {
    const store = new MemoryStore();
    store.setItem(
      SAVE_KEY,
      JSON.stringify({
        version: 1,
        installId: 'not-hex',
        coins: -9.7,
        upgrades: { kick: 99, extra: 1 },
        stats: { runs: 2.8, wins: -1 },
      }),
    );
    const saves = new SaveSystem(store, () => 'deadbeef');
    const snapshot = saves.getSnapshot();
    expect(snapshot.installId).toBe('deadbeef');
    expect(snapshot.coins).toBe(0);
    expect(snapshot.upgrades.kick).toBe(4);
    expect(snapshot.upgrades.shoes).toBe(0);
    expect(snapshot.stats.runs).toBe(2);
    expect(snapshot.stats.wins).toBe(0);
    expect(snapshot.settings.soundEnabled).toBe(true);
  });

  it('backs up corrupt JSON and recovers defaults', () => {
    const store = new MemoryStore();
    store.setItem(SAVE_KEY, '{not-json');
    const saves = new SaveSystem(store, () => 'cafecafe');
    expect(store.getItem(SAVE_CORRUPT_KEY)).toBe('{not-json');
    expect(saves.getSnapshot().installId).toBe('cafecafe');
    expect(saves.getSnapshot().coins).toBe(0);
  });

  it('keeps playing in memory when storage is blocked', () => {
    const saves = new SaveSystem(new ThrowingStore(), () => '01234567');
    expect(saves.isMemoryFallback()).toBe(true);
    expect(saves.consumeStorageToast()).toBe(true);
    saves.write((draft) => {
      draft.coins = 12;
    });
    expect(saves.getSnapshot().coins).toBe(12);
    expect(saves.consumeStorageToast()).toBe(false);
  });

  it('requires two-step confirmation before reset', () => {
    const store = new MemoryStore();
    const saves = new SaveSystem(store, () => 'aaaa0001');
    saves.write((draft) => {
      draft.coins = 80;
    });
    expect(saves.confirmReset()).toBeNull();
    expect(saves.getSnapshot().coins).toBe(80);
    saves.requestReset();
    const reset = saves.confirmReset();
    expect(reset?.coins).toBe(0);
    expect(saves.getSnapshot().coins).toBe(0);
  });
});

describe('GameSession', () => {
  it('freezes a round snapshot from save progress and optional seed query', () => {
    const saves = new SaveSystem(new MemoryStore(), () => 'abcd1234');
    saves.write((draft) => {
      draft.stats.wins = 1;
      draft.upgrades.shoes = 2;
    });
    const session = new GameSession(saves, '?seed=12345');
    const snapshot = session.beginRound();
    expect(snapshot.seed).toBe(12345);
    expect(snapshot.shift).toBe(2);
    expect(snapshot.upgrades.shoes).toBe(2);
    expect(Object.isFrozen(snapshot)).toBe(true);
    expect(Object.isFrozen(snapshot.upgrades)).toBe(true);
  });

  it('does not mutate previous snapshots after later save writes', () => {
    const saves = new SaveSystem(new MemoryStore(), () => 'abcd1234');
    const session = new GameSession(saves);
    const snapshot = session.beginRound();
    const before = snapshot.upgrades.kick;
    saves.write((draft) => {
      draft.upgrades.kick = 3;
    });
    expect(snapshot.upgrades.kick).toBe(before);
  });
});

describe('default save', () => {
  it('contains no PII fields', () => {
    const save = createDefaultSave('abcd1234');
    expect(JSON.stringify(save)).not.toMatch(/email|name|phone|address/i);
  });
});

import type { UpgradeLevel, UpgradeLevels } from '../types/game.ts';
import type { SaveDataV1, SaveSettings, SaveStats } from '../types/save.ts';
import { INSTALL_ID_PATTERN, SAVE_CORRUPT_KEY, SAVE_KEY } from '../data/constants.ts';
import { DEFAULT_UPGRADES } from '../data/upgrades.ts';
import { clamp, isFiniteNumber } from '../utils/math.ts';
import { toHex8 } from '../utils/hash.ts';

export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export class MemoryStore implements KeyValueStore {
  private readonly data = new Map<string, string>();

  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }

  removeItem(key: string): void {
    this.data.delete(key);
  }
}

export interface SaveWriteStatus {
  persisted: boolean;
  memoryFallback: boolean;
  toastStorageBlocked: boolean;
}

export function createInstallId(bytes: Uint8Array = randomBytes(4)): string {
  let hash = 0;
  for (const byte of bytes) {
    hash = (hash * 33 + byte) >>> 0;
  }
  return toHex8(hash);
}

function randomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytes;
}

export function createDefaultSave(installId: string = createInstallId()): SaveDataV1 {
  return {
    version: 1,
    installId,
    coins: 0,
    upgrades: { ...DEFAULT_UPGRADES },
    stats: {
      runs: 0,
      wins: 0,
      failures: 0,
      bestScore: 0,
      bestCoins: 0,
      totalCollected: 0,
      totalPlayMs: 0,
      hasWonOnce: false,
      lastSeed: null,
    },
    settings: { soundEnabled: true, reducedMotion: false },
    tutorial: { completed: false },
  };
}

function toUpgradeLevel(value: unknown): UpgradeLevel {
  const n = clampInt(value, 0, 4, 0);
  if (n <= 0) return 0;
  if (n === 1) return 1;
  if (n === 2) return 2;
  if (n === 3) return 3;
  return 4;
}

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  if (!isFiniteNumber(value)) return fallback;
  return clamp(Math.trunc(value), min, max);
}

function sanitizeUpgrades(raw: unknown): UpgradeLevels {
  const source = raw !== null && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  return {
    kick: toUpgradeLevel(source['kick']),
    shoes: toUpgradeLevel(source['shoes']),
    luck: toUpgradeLevel(source['luck']),
    bag: toUpgradeLevel(source['bag']),
  };
}

function sanitizeStats(raw: unknown): SaveStats {
  const source = raw !== null && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const lastSeedRaw = source['lastSeed'];
  return {
    runs: clampInt(source['runs'], 0, Number.MAX_SAFE_INTEGER, 0),
    wins: clampInt(source['wins'], 0, Number.MAX_SAFE_INTEGER, 0),
    failures: clampInt(source['failures'], 0, Number.MAX_SAFE_INTEGER, 0),
    bestScore: clampInt(source['bestScore'], 0, Number.MAX_SAFE_INTEGER, 0),
    bestCoins: clampInt(source['bestCoins'], 0, Number.MAX_SAFE_INTEGER, 0),
    totalCollected: clampInt(source['totalCollected'], 0, Number.MAX_SAFE_INTEGER, 0),
    totalPlayMs: clampInt(source['totalPlayMs'], 0, Number.MAX_SAFE_INTEGER, 0),
    hasWonOnce: source['hasWonOnce'] === true,
    lastSeed:
      lastSeedRaw === null || lastSeedRaw === undefined
        ? null
        : clampInt(lastSeedRaw, 0, 0xffffffff, 0),
  };
}

function sanitizeSettings(raw: unknown): SaveSettings {
  const source = raw !== null && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  return {
    soundEnabled: source['soundEnabled'] !== false,
    reducedMotion: source['reducedMotion'] === true,
  };
}

export function sanitizeSave(raw: unknown, fallbackInstallId: string): SaveDataV1 {
  const source = raw !== null && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const installRaw = source['installId'];
  const installId =
    typeof installRaw === 'string' && INSTALL_ID_PATTERN.test(installRaw)
      ? installRaw
      : fallbackInstallId;
  return {
    version: 1,
    installId,
    coins: clampInt(source['coins'], 0, Number.MAX_SAFE_INTEGER, 0),
    upgrades: sanitizeUpgrades(source['upgrades']),
    stats: sanitizeStats(source['stats']),
    settings: sanitizeSettings(source['settings']),
    tutorial: {
      completed: source['tutorial'] === undefined ? false : readTutorial(source['tutorial']),
    },
  };
}

function readTutorial(raw: unknown): boolean {
  if (raw !== null && typeof raw === 'object' && 'completed' in raw) {
    return (raw as { completed: unknown }).completed === true;
  }
  return false;
}

export function browserStore(): KeyValueStore {
  return window.localStorage;
}

export class SaveSystem {
  private data: SaveDataV1;
  private memoryFallback = false;
  private toastStorageBlocked = false;
  private resetArmed = false;
  private readonly memory = new MemoryStore();

  constructor(
    private readonly store: KeyValueStore,
    private readonly createId: () => string = createInstallId,
  ) {
    this.data = this.readInitial();
  }

  getSnapshot(): SaveDataV1 {
    return structuredClone(this.data);
  }

  isMemoryFallback(): boolean {
    return this.memoryFallback;
  }

  consumeStorageToast(): boolean {
    if (!this.toastStorageBlocked) return false;
    this.toastStorageBlocked = false;
    return true;
  }

  write(mutator: (draft: SaveDataV1) => void): SaveWriteStatus {
    mutator(this.data);
    return this.persist();
  }

  replace(next: SaveDataV1): SaveWriteStatus {
    this.data = sanitizeSave(next, this.data.installId);
    return this.persist();
  }

  requestReset(): void {
    this.resetArmed = true;
  }

  cancelReset(): void {
    this.resetArmed = false;
  }

  isResetArmed(): boolean {
    return this.resetArmed;
  }

  confirmReset(): SaveDataV1 | null {
    if (!this.resetArmed) return null;
    this.resetArmed = false;
    this.data = createDefaultSave(this.createId());
    this.persist();
    return this.getSnapshot();
  }

  private readInitial(): SaveDataV1 {
    const read = this.tryGet(SAVE_KEY);
    if (!read.ok) {
      this.enableMemoryFallback();
      return createDefaultSave(this.createId());
    }
    if (read.value === null) {
      const fresh = createDefaultSave(this.createId());
      this.data = fresh;
      this.persist();
      return this.data;
    }
    try {
      const parsed: unknown = JSON.parse(read.value);
      return sanitizeSave(parsed, this.createId());
    } catch {
      this.trySet(SAVE_CORRUPT_KEY, read.value);
      const recovered = createDefaultSave(this.createId());
      this.data = recovered;
      this.persist();
      return recovered;
    }
  }

  private persist(): SaveWriteStatus {
    const payload = JSON.stringify(this.data);
    if (this.memoryFallback) {
      this.memory.setItem(SAVE_KEY, payload);
      return { persisted: false, memoryFallback: true, toastStorageBlocked: false };
    }
    if (!this.trySet(SAVE_KEY, payload)) {
      this.enableMemoryFallback();
      this.memory.setItem(SAVE_KEY, payload);
      return { persisted: false, memoryFallback: true, toastStorageBlocked: true };
    }
    return { persisted: true, memoryFallback: false, toastStorageBlocked: false };
  }

  private enableMemoryFallback(): void {
    this.memoryFallback = true;
    this.toastStorageBlocked = true;
  }

  private tryGet(key: string): { ok: true; value: string | null } | { ok: false } {
    try {
      return { ok: true, value: this.store.getItem(key) };
    } catch {
      return { ok: false };
    }
  }

  private trySet(key: string, value: string): boolean {
    try {
      this.store.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }
}

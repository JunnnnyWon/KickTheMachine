import type { RoundSnapshot, RoundResult, UpgradeLevels } from '../types/game.ts';
import type { SaveDataV1, SaveSettings } from '../types/save.ts';
import { shiftFromWins } from '../data/shifts.ts';
import { hash32 } from '../utils/hash.ts';
import { SaveSystem } from '../systems/SaveSystem.ts';

export function readForcedSeed(search: string): number | undefined {
  const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
  const raw = params.get('seed');
  if (raw === null || raw === '') return undefined;
  const value = Number(raw);
  if (!Number.isFinite(value)) return undefined;
  return value >>> 0;
}

export class GameSession {
  private snapshot: RoundSnapshot | null = null;
  private forcedSeed: number | undefined;

  constructor(
    private readonly saves: SaveSystem,
    search = '',
  ) {
    this.forcedSeed = readForcedSeed(search);
  }

  getSave(): SaveDataV1 {
    return this.saves.getSnapshot();
  }

  isMemoryFallback(): boolean {
    return this.saves.isMemoryFallback();
  }

  consumeStorageToast(): boolean {
    return this.saves.consumeStorageToast();
  }

  getSettings(): SaveSettings {
    return this.getSave().settings;
  }

  setSettings(settings: Partial<SaveSettings>): SaveSettings {
    this.saves.write((draft) => {
      draft.settings = { ...draft.settings, ...settings };
    });
    return this.getSettings();
  }

  getSnapshot(): RoundSnapshot | null {
    return this.snapshot;
  }

  beginRound(overrideSeed?: number): RoundSnapshot {
    const save = this.getSave();
    const shift = shiftFromWins(save.stats.wins);
    const roundIndex = save.stats.runs;
    const seed =
      overrideSeed ?? this.forcedSeed ?? hash32(`${save.installId}:${roundIndex}:${shift}`);
    const upgrades: UpgradeLevels = { ...save.upgrades };
    const next: RoundSnapshot = Object.freeze({
      roundIndex,
      seed,
      shift,
      upgrades: Object.freeze(upgrades),
      tutorialEnabled: !save.tutorial.completed,
    });
    this.snapshot = next;
    return next;
  }

  applyResult(result: RoundResult): SaveDataV1 {
    this.saves.write((draft) => {
      draft.coins += result.coinsEarned;
      draft.stats.runs += 1;
      if (result.success) {
        draft.stats.wins += 1;
        draft.stats.hasWonOnce = true;
        if (result.coinsEarned > draft.stats.bestScore) {
          draft.stats.bestScore = result.coinsEarned;
        }
      } else {
        draft.stats.failures += 1;
      }
      if (result.coinsEarned > draft.stats.bestCoins) {
        draft.stats.bestCoins = result.coinsEarned;
      }
      draft.stats.totalCollected += result.collectedCount;
      draft.stats.totalPlayMs += result.runTimeMs;
      draft.stats.lastSeed = result.seed;
    });
    return this.getSave();
  }

  markTutorialComplete(): void {
    this.saves.write((draft) => {
      draft.tutorial.completed = true;
    });
  }

  grantCoins(amount: number): void {
    this.saves.write((draft) => {
      draft.coins += Math.max(0, Math.floor(amount));
    });
  }

  applyPurchase(coins: number, upgrades: UpgradeLevels): void {
    this.saves.write((draft) => {
      draft.coins = coins;
      draft.upgrades = { ...upgrades };
    });
  }

  setForcedSeed(seed: number | undefined): void {
    this.forcedSeed = seed;
  }

  requestReset(): void {
    this.saves.requestReset();
  }

  isResetArmed(): boolean {
    return this.saves.isResetArmed();
  }

  cancelReset(): void {
    this.saves.cancelReset();
  }

  confirmReset(): SaveDataV1 | null {
    const next = this.saves.confirmReset();
    if (next) this.snapshot = null;
    return next;
  }
}

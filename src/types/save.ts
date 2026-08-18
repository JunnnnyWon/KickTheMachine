import type { UpgradeLevels } from './game.ts';

export interface SaveStats {
  runs: number;
  wins: number;
  failures: number;
  bestScore: number;
  bestCoins: number;
  totalCollected: number;
  totalPlayMs: number;
  hasWonOnce: boolean;
  lastSeed: number | null;
}

export interface SaveSettings {
  soundEnabled: boolean;
  reducedMotion: boolean;
}

export interface SaveTutorial {
  completed: boolean;
}

export interface SaveDataV1 {
  version: 1;
  installId: string;
  coins: number;
  upgrades: UpgradeLevels;
  stats: SaveStats;
  settings: SaveSettings;
  tutorial: SaveTutorial;
}

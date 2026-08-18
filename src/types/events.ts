import type { CollectedSnackRecord } from './game.ts';
import type {
  KickRating,
  ObstacleId,
  ObstacleSeverity,
  RoundResult,
  RoundState,
  SnackId,
  UpgradeId,
  UpgradeLevel,
} from './game.ts';
import type { SaveSettings } from './save.ts';

export interface GameEventMap {
  ROUND_STATE_CHANGED: { from: RoundState; to: RoundState };
  CHARGE_UPDATED: { normalized: number; ratingPreview: KickRating };
  KICK_RESOLVED: { rating: KickRating; count: number; seed: number };
  RUN_STARTED: { atMs: number };
  SNACK_COLLECTED: {
    record: CollectedSnackRecord;
    totalWeight: number;
    potentialValue: number;
  };
  BAG_FULL: { snackId: SnackId; count: number };
  PLAYER_HIT: {
    obstacleId: ObstacleId;
    severity: ObstacleSeverity;
    dropped: readonly CollectedSnackRecord[];
  };
  SHUTTER_PROXIMITY: { gap: number; stage: string };
  ROUND_ENDED: RoundResult;
  UPGRADE_PURCHASED: { id: UpgradeId; from: UpgradeLevel; to: UpgradeLevel; cost: number };
  SETTINGS_CHANGED: SaveSettings;
  PAUSE_REQUESTED: undefined;
  MUTE_REQUESTED: undefined;
}

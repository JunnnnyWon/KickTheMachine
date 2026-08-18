import type { UpgradeDefinition, UpgradeId, UpgradeLevel } from '../types/game.ts';
import { indexById } from '../utils/collections.ts';

export const UPGRADES = [
  {
    id: 'kick',
    displayName: 'Kick Power',
    costs: [40, 90, 190, 380],
  },
  {
    id: 'shoes',
    displayName: 'Shoes',
    costs: [45, 100, 210, 420],
  },
  {
    id: 'luck',
    displayName: 'Luck',
    costs: [55, 120, 250, 500],
  },
  {
    id: 'bag',
    displayName: 'Bag',
    costs: [40, 95, 200, 400],
  },
] as const satisfies readonly UpgradeDefinition[];

export const UPGRADE_BY_ID: Record<UpgradeId, UpgradeDefinition> = indexById(UPGRADES);

export function upgradeCost(id: UpgradeId, level: UpgradeLevel): number | null {
  const costs = UPGRADE_BY_ID[id].costs;
  if (level === 0) return costs[0];
  if (level === 1) return costs[1];
  if (level === 2) return costs[2];
  if (level === 3) return costs[3];
  return null;
}

export const UPGRADE_MAX_LEVEL = 4;
export const DEFAULT_UPGRADES = { kick: 0, shoes: 0, luck: 0, bag: 0 } as const;

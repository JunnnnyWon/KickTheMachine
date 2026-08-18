import type { Rarity, RarityWeights, SnackDefinition, SnackId } from '../types/game.ts';
import { indexById } from '../utils/collections.ts';

export const SNACKS = [
  {
    id: 'gum_pack',
    displayName: 'Gum Pack',
    rarity: 'COMMON',
    baseValue: 4,
    weight: 0.3,
    allowedSlots: ['ground', 'low'],
  },
  {
    id: 'cola_can',
    displayName: 'Cola Can',
    rarity: 'COMMON',
    baseValue: 5,
    weight: 0.7,
    allowedSlots: ['ground', 'low'],
  },
  {
    id: 'chips_bag',
    displayName: 'Chips Bag',
    rarity: 'COMMON',
    baseValue: 6,
    weight: 0.8,
    allowedSlots: ['ground', 'low'],
  },
  {
    id: 'choco_bar',
    displayName: 'Choco Bar',
    rarity: 'COMMON',
    baseValue: 7,
    weight: 0.6,
    allowedSlots: ['ground', 'low'],
  },
  {
    id: 'cookie_box',
    displayName: 'Cookie Box',
    rarity: 'COMMON',
    baseValue: 8,
    weight: 1.0,
    allowedSlots: ['ground'],
  },
  {
    id: 'energy_can',
    displayName: 'Energy Can',
    rarity: 'RARE',
    baseValue: 14,
    weight: 1.1,
    allowedSlots: ['low', 'high'],
  },
  {
    id: 'donut_box',
    displayName: 'Donut Box',
    rarity: 'RARE',
    baseValue: 16,
    weight: 1.4,
    allowedSlots: ['low', 'high'],
  },
  {
    id: 'icecream_cup',
    displayName: 'Ice Cream Cup',
    rarity: 'RARE',
    baseValue: 18,
    weight: 1.2,
    allowedSlots: ['high'],
  },
  {
    id: 'golden_chips',
    displayName: 'Golden Chips',
    rarity: 'EPIC',
    baseValue: 35,
    weight: 1.8,
    allowedSlots: ['high', 'premium'],
  },
  {
    id: 'mystery_snack',
    displayName: 'Mystery Snack',
    rarity: 'EPIC',
    baseValue: 45,
    weight: 2.2,
    allowedSlots: ['high', 'premium'],
  },
  {
    id: 'diamond_soda',
    displayName: 'Diamond Soda',
    rarity: 'LEGENDARY',
    baseValue: 90,
    weight: 3.0,
    allowedSlots: ['premium'],
  },
  {
    id: 'jackpot_crate',
    displayName: 'Jackpot Crate',
    rarity: 'LEGENDARY',
    baseValue: 120,
    weight: 4.0,
    allowedSlots: ['premium'],
  },
] as const satisfies readonly SnackDefinition[];

export const SNACK_BY_ID: Record<SnackId, SnackDefinition> = indexById(SNACKS);

export const SNACKS_BY_RARITY: Record<Rarity, readonly SnackDefinition[]> = {
  COMMON: SNACKS.filter((snack) => snack.rarity === 'COMMON'),
  RARE: SNACKS.filter((snack) => snack.rarity === 'RARE'),
  EPIC: SNACKS.filter((snack) => snack.rarity === 'EPIC'),
  LEGENDARY: SNACKS.filter((snack) => snack.rarity === 'LEGENDARY'),
};

export const LUCK_WEIGHTS: readonly RarityWeights[] = [
  { COMMON: 82, RARE: 16, EPIC: 2, LEGENDARY: 0 },
  { COMMON: 75, RARE: 21, EPIC: 4, LEGENDARY: 0 },
  { COMMON: 68, RARE: 24, EPIC: 7, LEGENDARY: 1 },
  { COMMON: 60, RARE: 28, EPIC: 10, LEGENDARY: 2 },
  { COMMON: 52, RARE: 32, EPIC: 13, LEGENDARY: 3 },
];

export const RARITY_ORDER: readonly Rarity[] = ['COMMON', 'RARE', 'EPIC', 'LEGENDARY'];

export const RARITY_STYLE = {
  COMMON: { color: 0xa6a6a6, border: 1, icon: 'circle' },
  RARE: { color: 0x4f81bd, border: 2, icon: 'diamond' },
  EPIC: { color: 0x7030a0, border: 3, icon: 'star' },
  LEGENDARY: { color: 0xf2c811, border: 4, icon: 'crown' },
} as const;

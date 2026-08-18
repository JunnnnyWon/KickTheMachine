import { LOGICAL_HEIGHT, PLAYER_SPRITE_HEIGHT, PLAYER_SPRITE_WIDTH } from '../data/constants.ts';
import { OBSTACLES } from '../data/obstacles.ts';
import { RARITY_STYLE, SNACKS } from '../data/snacks.ts';
import { TEXTURE_KEYS } from '../data/strings.ts';

export interface PlaceholderSpec {
  key: string;
  width: number;
  height: number;
  color: number;
}

export function snackTextureKey(id: string): string {
  return `snack_${id}`;
}

export function obstacleTextureKey(id: string): string {
  return `obstacle_${id}`;
}

export function allPlaceholderSpecs(): PlaceholderSpec[] {
  const specs: PlaceholderSpec[] = [
    {
      key: TEXTURE_KEYS.player,
      width: PLAYER_SPRITE_WIDTH,
      height: PLAYER_SPRITE_HEIGHT,
      color: 0xe8d4b0,
    },
    { key: TEXTURE_KEYS.machine, width: 192, height: 256, color: 0xc45c26 },
    { key: TEXTURE_KEYS.shutter, width: 80, height: 720, color: 0x6b1d1d },
    { key: TEXTURE_KEYS.ground, width: 64, height: 64, color: 0x3a2a1c },
    { key: TEXTURE_KEYS.exit, width: 48, height: 160, color: 0x2e8b57 },
    { key: TEXTURE_KEYS.bgFar, width: 256, height: LOGICAL_HEIGHT, color: 0x2a3344 },
    { key: TEXTURE_KEYS.bgMid, width: 256, height: LOGICAL_HEIGHT, color: 0x3d2c22 },
    { key: TEXTURE_KEYS.bgNear, width: 256, height: LOGICAL_HEIGHT, color: 0x4a3828 },
  ];
  for (const snack of SNACKS) {
    specs.push({
      key: snackTextureKey(snack.id),
      width: 48,
      height: 48,
      color: RARITY_STYLE[snack.rarity].color,
    });
  }
  for (const obstacle of OBSTACLES) {
    specs.push({
      key: obstacleTextureKey(obstacle.id),
      width: obstacle.sensorWidth,
      height: obstacle.sensorHeight,
      color: 0x8a8a8a,
    });
  }
  for (const extra of ['icon_pause', 'icon_mute', 'icon_sound'] as const) {
    specs.push({ key: extra, width: 64, height: 64, color: 0xf4f0e6 });
  }
  return specs;
}

export function specForKey(key: string): PlaceholderSpec {
  const found = allPlaceholderSpecs().find((spec) => spec.key === key);
  return found ?? { key, width: 32, height: 32, color: 0xff00ff };
}

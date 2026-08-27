import { COPY, type UiCopyKey } from './copy.ts';
import { OBSTACLES } from '../data/obstacles.ts';
import { SNACKS } from '../data/snacks.ts';

export const PALETTE = ['#17365D', '#4F81BD', '#F2C811', '#EF4444', '#F8FAFC', '#1F2937'] as const;

export const TEXTURE_KEYS = {
  playerAtlas: 'player-atlas',
  playerCrouchAtlas: 'player-crouch-atlas',
  worldAtlas: 'world-atlas',
  uiAtlas: 'ui-atlas',
  vfxAtlas: 'vfx-atlas',
  player: 'player-idle-0',
  machine: 'machine-idle',
  shutter: 'shutter-far',
  ground: 'ground-tile',
  exit: 'exit-idle',
  bgFar: 'bg-far',
  bgMid: 'bg-mid',
  bgNear: 'bg-near',
} as const;

export type TextureKey = (typeof TEXTURE_KEYS)[keyof typeof TEXTURE_KEYS];

export const PLAYER_ANIMS = [
  { key: 'player:idle', prefix: 'player-idle-', frames: 4, fps: 8, repeat: -1 },
  { key: 'player:charge', prefix: 'player-charge-', frames: 6, fps: 10, repeat: -1 },
  { key: 'player:kick', prefix: 'player-kick-', frames: 6, fps: 18, repeat: 0 },
  { key: 'player:run', prefix: 'player-run-', frames: 8, fps: 14, repeat: -1 },
  { key: 'player:jump', prefix: 'player-jump-', frames: 3, fps: 10, repeat: 0 },
  { key: 'player:stumble', prefix: 'player-stumble-', frames: 5, fps: 16, repeat: 0 },
  { key: 'player:win', prefix: 'player-win-', frames: 6, fps: 12, repeat: 0 },
  { key: 'player:caught', prefix: 'player-caught-', frames: 6, fps: 12, repeat: 0 },
] as const;

export type ThemeAssetKey =
  | 'player-atlas'
  | 'player-crouch-atlas'
  | 'world-atlas'
  | 'ui-atlas'
  | 'vfx-atlas'
  | 'bg-far'
  | 'bg-mid'
  | 'bg-near'
  | `snack:${(typeof SNACKS)[number]['id']}`
  | `obstacle:${(typeof OBSTACLES)[number]['id']}`
  | `audio:${string}`;

const snackAssets = Object.fromEntries(
  SNACKS.map((snack) => [`snack:${snack.id}`, `snack-${snack.id}`]),
) as Record<`snack:${(typeof SNACKS)[number]['id']}`, string>;

const obstacleAssets = Object.fromEntries(
  OBSTACLES.map((obstacle) => [`obstacle:${obstacle.id}`, `obstacle-${obstacle.id}-active`]),
) as Record<`obstacle:${(typeof OBSTACLES)[number]['id']}`, string>;

export const THEME_ASSETS = {
  'player-atlas': 'assets/images/player/player-atlas-clean.png',
  'player-crouch-atlas': 'assets/images/player/player-crouch-atlas.png',
  'world-atlas': 'assets/images/world/world-atlas.png',
  'ui-atlas': 'assets/images/ui/ui-atlas.png',
  'vfx-atlas': 'assets/images/vfx/vfx-atlas.png',
  'bg-far': 'assets/images/background/bg-far.png',
  'bg-mid': 'assets/images/background/bg-mid.png',
  'bg-near': 'assets/images/background/bg-near.png',
  ...snackAssets,
  ...obstacleAssets,
  'audio:charge_loop': 'assets/audio/charge-loop.mp3',
  'audio:perfect_ding': 'assets/audio/perfect-ding.mp3',
  'audio:kick_hit': 'assets/audio/kick-hit.mp3',
  'audio:alarm_loop': 'assets/audio/alarm-loop.mp3',
  'audio:jump': 'assets/audio/jump.mp3',
  'audio:collect_common': 'assets/audio/collect-common.mp3',
  'audio:collect_rare': 'assets/audio/collect-rare.mp3',
  'audio:collect_epic': 'assets/audio/collect-epic.mp3',
  'audio:collect_legendary': 'assets/audio/collect-legendary.mp3',
  'audio:stumble': 'assets/audio/stumble.mp3',
  'audio:shutter_pulse': 'assets/audio/shutter-pulse.mp3',
  'audio:success': 'assets/audio/success.mp3',
  'audio:fail_slam': 'assets/audio/fail-slam.mp3',
  'audio:ui_click': 'assets/audio/ui-click.mp3',
} as const satisfies Readonly<Record<string, string>>;

export interface ThemeManifest {
  productTitle: string;
  tagline: string;
  copy: Readonly<Record<UiCopyKey, string>>;
  assets: Readonly<typeof THEME_ASSETS>;
  palette: readonly [string, string, string, string, string, string];
}

export const THEME: ThemeManifest = {
  productTitle: COPY.title,
  tagline: COPY.tagline,
  copy: COPY,
  assets: THEME_ASSETS,
  palette: PALETTE,
};

export function snackTextureKey(id: string): string {
  return `snack-${id}`;
}

export function obstacleTextureKey(id: string, triggered = false): string {
  return triggered ? `obstacle-${id}-triggered` : `obstacle-${id}-active`;
}

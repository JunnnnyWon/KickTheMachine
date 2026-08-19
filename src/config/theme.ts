import { COPY, type UiCopyKey } from './copy.ts';
import { OBSTACLES } from '../data/obstacles.ts';
import { SNACKS } from '../data/snacks.ts';

export const PALETTE = ['#17365D', '#4F81BD', '#F2C811', '#EF4444', '#F8FAFC', '#1F2937'] as const;

export const ASSET_VERSION = 'grok-v1';

export function withAssetVersion(path: string): string {
  return `${path}?v=${ASSET_VERSION}`;
}

export const FRAME_KEYS = {
  playerIdle0: 'player:idle:0',
  machineIdle: 'machine:idle',
  machineCharging: 'machine:charging',
  machineImpact: 'machine:impact',
  machineDamaged: 'machine:damaged',
  machineEmpty: 'machine:empty',
  shutterFar: 'shutter:far',
  shutterWarning: 'shutter:warning',
  shutterDanger: 'shutter:danger',
  shutterCatch: 'shutter:catch',
  exitIdle: 'exit:idle',
  exitSuccess: 'exit:success',
  uiPause: 'ui:pause',
  uiSoundOn: 'ui:sound-on',
  uiSoundOff: 'ui:sound-off',
  uiMotionOn: 'ui:motion-on',
  uiMotionOff: 'ui:motion-off',
  uiValue: 'ui:value',
  uiLoad: 'ui:load',
  uiShift: 'ui:shift',
  uiReset: 'ui:reset-progress',
  uiShutterSafe: 'ui:shutter-safe',
  uiShutterWarning: 'ui:shutter-warning',
  uiShutterDanger: 'ui:shutter-danger',
} as const;

export const TEXTURE_KEYS = {
  playerAtlas: 'player-atlas',
  worldAtlas: 'world-atlas',
  uiAtlas: 'ui-atlas',
  vfxAtlas: 'vfx-atlas',
  player: FRAME_KEYS.playerIdle0,
  machine: FRAME_KEYS.machineIdle,
  shutter: FRAME_KEYS.shutterFar,
  ground: 'ground-tile',
  exit: FRAME_KEYS.exitIdle,
  bgFar: 'bg-far',
  bgMid: 'bg-mid',
  bgNear: 'bg-near',
} as const;

export type TextureKey = (typeof TEXTURE_KEYS)[keyof typeof TEXTURE_KEYS];

export const PLAYER_ANIMS = [
  { key: 'player:idle', prefix: 'player:idle:', frames: 4, fps: 8, repeat: -1 },
  { key: 'player:charge', prefix: 'player:charge:', frames: 6, fps: 10, repeat: -1 },
  { key: 'player:kick', prefix: 'player:kick:', frames: 6, fps: 18, repeat: 0 },
  { key: 'player:run', prefix: 'player:run:', frames: 8, fps: 14, repeat: -1 },
  { key: 'player:jump', prefix: 'player:jump:', frames: 3, fps: 10, repeat: 0 },
  { key: 'player:stumble', prefix: 'player:stumble:', frames: 5, fps: 16, repeat: 0 },
  { key: 'player:win', prefix: 'player:win:', frames: 6, fps: 12, repeat: 0 },
  { key: 'player:caught', prefix: 'player:caught:', frames: 6, fps: 12, repeat: 0 },
] as const;

export type ThemeAssetKey =
  | 'player-atlas'
  | 'world-atlas'
  | 'ui-atlas'
  | 'vfx-atlas'
  | 'bg-far'
  | 'bg-mid'
  | 'bg-near'
  | `snack:${(typeof SNACKS)[number]['id']}`
  | `obstacle:${(typeof OBSTACLES)[number]['id']}`
  | `audio:${string}`;

export function snackTextureKey(id: string): string {
  return `snack:${id.replaceAll('_', '-')}`;
}

export function obstacleTextureKey(id: string, triggered = false): string {
  return triggered ? `obstacle:${id}:triggered` : `obstacle:${id}:active`;
}

export function vfxFrameKey(kind: string): string {
  return `vfx:${kind}`;
}

export function jumpFrameKey(velocityY: number): string {
  if (velocityY < -80) return 'player:jump:0';
  if (velocityY > 80) return 'player:jump:2';
  return 'player:jump:1';
}

const snackAssets = Object.fromEntries(
  SNACKS.map((snack) => [`snack:${snack.id}`, snackTextureKey(snack.id)]),
) as Record<`snack:${(typeof SNACKS)[number]['id']}`, string>;

const obstacleAssets = Object.fromEntries(
  OBSTACLES.map((obstacle) => [`obstacle:${obstacle.id}`, obstacleTextureKey(obstacle.id)]),
) as Record<`obstacle:${(typeof OBSTACLES)[number]['id']}`, string>;

export const THEME_ASSETS = {
  'player-atlas': withAssetVersion('assets/images/player/player-atlas.webp'),
  'world-atlas': withAssetVersion('assets/images/world/world-atlas.webp'),
  'ui-atlas': withAssetVersion('assets/images/ui/ui-atlas.webp'),
  'vfx-atlas': withAssetVersion('assets/images/vfx/vfx-atlas.webp'),
  'bg-far': withAssetVersion('assets/images/background/bg-far.webp'),
  'bg-mid': withAssetVersion('assets/images/background/bg-mid.webp'),
  'bg-near': withAssetVersion('assets/images/background/bg-near.webp'),
  ...snackAssets,
  ...obstacleAssets,
  'audio:charge_loop': withAssetVersion('assets/audio/charge-loop.mp3'),
  'audio:perfect_ding': withAssetVersion('assets/audio/perfect-ding.mp3'),
  'audio:kick_hit': withAssetVersion('assets/audio/kick-hit.mp3'),
  'audio:alarm_loop': withAssetVersion('assets/audio/alarm-loop.mp3'),
  'audio:jump': withAssetVersion('assets/audio/jump.mp3'),
  'audio:collect_common': withAssetVersion('assets/audio/collect-common.mp3'),
  'audio:collect_rare': withAssetVersion('assets/audio/collect-rare.mp3'),
  'audio:collect_epic': withAssetVersion('assets/audio/collect-epic.mp3'),
  'audio:collect_legendary': withAssetVersion('assets/audio/collect-legendary.mp3'),
  'audio:stumble': withAssetVersion('assets/audio/stumble.mp3'),
  'audio:shutter_pulse': withAssetVersion('assets/audio/shutter-pulse.mp3'),
  'audio:success': withAssetVersion('assets/audio/success.mp3'),
  'audio:fail_slam': withAssetVersion('assets/audio/fail-slam.mp3'),
  'audio:ui_click': withAssetVersion('assets/audio/ui-click.mp3'),
} as const satisfies Readonly<Record<string, string>>;

export interface ProductionAssetManifest {
  readonly version: string;
  readonly atlases: {
    readonly player: string;
    readonly world: string;
    readonly ui: string;
    readonly vfx: string;
  };
  readonly backgrounds: {
    readonly far: string;
    readonly mid: string;
    readonly near: string;
  };
}

export const PRODUCTION_ASSETS: ProductionAssetManifest = {
  version: ASSET_VERSION,
  atlases: {
    player: THEME_ASSETS['player-atlas'],
    world: THEME_ASSETS['world-atlas'],
    ui: THEME_ASSETS['ui-atlas'],
    vfx: THEME_ASSETS['vfx-atlas'],
  },
  backgrounds: {
    far: THEME_ASSETS['bg-far'],
    mid: THEME_ASSETS['bg-mid'],
    near: THEME_ASSETS['bg-near'],
  },
};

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

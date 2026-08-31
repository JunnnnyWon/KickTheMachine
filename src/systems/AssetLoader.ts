import Phaser from 'phaser';
import { ASSET_VERSION, THEME_ASSETS, withAssetVersion } from '../config/theme.ts';
import { createPlaceholderForFailedAsset } from '../ui/placeholders.ts';

export class AssetLoadStats {
  fallbackCount = 0;
  failedKeys: string[] = [];
}

export function queueThemeAssets(scene: Phaser.Scene, stats: AssetLoadStats): void {
  scene.load.atlas(
    'player-atlas',
    THEME_ASSETS['player-atlas'],
    withAssetVersion('assets/images/player/player-atlas.json'),
  );
  scene.load.atlas(
    'player-crouch-atlas',
    THEME_ASSETS['player-crouch-atlas'],
    withAssetVersion('assets/images/player/player-crouch-atlas.json'),
  );
  scene.load.atlas(
    'world-atlas',
    THEME_ASSETS['world-atlas'],
    withAssetVersion('assets/images/world/world-atlas.json'),
  );
  scene.load.atlas(
    'ui-atlas',
    THEME_ASSETS['ui-atlas'],
    withAssetVersion('assets/images/ui/ui-atlas.json'),
  );
  scene.load.atlas(
    'vfx-atlas',
    THEME_ASSETS['vfx-atlas'],
    withAssetVersion('assets/images/vfx/vfx-atlas.json'),
  );
  scene.load.image('bg-far', THEME_ASSETS['bg-far']);
  scene.load.image('bg-mid', THEME_ASSETS['bg-mid']);
  scene.load.image('bg-near', THEME_ASSETS['bg-near']);
  scene.load.audio('sfx-charge_loop', THEME_ASSETS['audio:charge_loop']);
  scene.load.audio('sfx-perfect_ding', THEME_ASSETS['audio:perfect_ding']);
  scene.load.audio('sfx-kick_hit', THEME_ASSETS['audio:kick_hit']);
  scene.load.audio('sfx-alarm_loop', THEME_ASSETS['audio:alarm_loop']);
  scene.load.audio('sfx-jump', THEME_ASSETS['audio:jump']);
  scene.load.audio('sfx-collect_common', THEME_ASSETS['audio:collect_common']);
  scene.load.audio('sfx-collect_rare', THEME_ASSETS['audio:collect_rare']);
  scene.load.audio('sfx-collect_epic', THEME_ASSETS['audio:collect_epic']);
  scene.load.audio('sfx-collect_legendary', THEME_ASSETS['audio:collect_legendary']);
  scene.load.audio('sfx-stumble', THEME_ASSETS['audio:stumble']);
  scene.load.audio('sfx-shutter_pulse', THEME_ASSETS['audio:shutter_pulse']);
  scene.load.audio('sfx-success', THEME_ASSETS['audio:success']);
  scene.load.audio('sfx-fail_slam', THEME_ASSETS['audio:fail_slam']);
  scene.load.audio('sfx-ui_click', THEME_ASSETS['audio:ui_click']);

  scene.load.on('loaderror', (file: Phaser.Loader.File) => {
    stats.failedKeys.push(file.key);
    stats.fallbackCount += 1;
    if (import.meta.env.DEV) {
      console.error(`Missing required asset key ${file.key} (${file.url})`);
    }
  });
}

export function applyAssetFallbacks(scene: Phaser.Scene, stats: AssetLoadStats): void {
  if (stats.failedKeys.length > 0 && ASSET_VERSION.startsWith('art-v2')) {
    // Art V2 gates require a real provider output for every required frame;
    // silently drawing a placeholder would make a non-shippable staging build
    // look playable and would invalidate visual QA.
    throw new Error(`Required Art V2 assets failed: ${stats.failedKeys.join(', ')}`);
  }
  for (const key of stats.failedKeys) {
    createPlaceholderForFailedAsset(scene, key);
  }
  if (import.meta.env.DEV && stats.failedKeys.length > 0) {
    throw new Error(`Required assets failed: ${stats.failedKeys.join(', ')}`);
  }
  scene.registry.set('assetFallbackCount', stats.fallbackCount);
}

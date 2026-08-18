import Phaser from 'phaser';
import { allPlaceholderSpecs, specForKey, type PlaceholderSpec } from './placeholderSpecs.ts';

export {
  allPlaceholderSpecs,
  obstacleTextureKey,
  snackTextureKey,
  specForKey,
} from './placeholderSpecs.ts';
export type { PlaceholderSpec } from './placeholderSpecs.ts';

export function createPlaceholderTexture(scene: Phaser.Scene, spec: PlaceholderSpec): void {
  if (scene.textures.exists(spec.key)) return;
  const graphics = scene.make.graphics({ x: 0, y: 0 }, false);
  graphics.fillStyle(spec.color, 1);
  graphics.fillRect(0, 0, spec.width, spec.height);
  graphics.lineStyle(3, 0x111111, 1);
  graphics.strokeRect(1, 1, spec.width - 2, spec.height - 2);
  graphics.generateTexture(spec.key, spec.width, spec.height);
  graphics.destroy();
}

export function createAllPlaceholderTextures(scene: Phaser.Scene): void {
  for (const spec of allPlaceholderSpecs()) {
    createPlaceholderTexture(scene, spec);
  }
}

export function createPlaceholderForFailedAsset(scene: Phaser.Scene, key: string): void {
  createPlaceholderTexture(scene, specForKey(key));
}

import Phaser from 'phaser';
import {
  createAllPlaceholderTextures,
  createPlaceholderForFailedAsset,
} from '../ui/placeholders.ts';

export class BootScene extends Phaser.Scene {
  private readonly failedKeys: string[] = [];

  constructor() {
    super('BootScene');
  }

  preload(): void {
    this.load.on('loaderror', (file: Phaser.Loader.File) => {
      this.failedKeys.push(file.key);
    });
  }

  create(): void {
    for (const key of this.failedKeys) {
      createPlaceholderForFailedAsset(this, key);
    }
    createAllPlaceholderTextures(this);
    this.scene.start('MenuScene');
  }
}

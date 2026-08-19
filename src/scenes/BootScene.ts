import Phaser from 'phaser';
import { PLAYER_ANIMS } from '../config/theme.ts';
import { applyAssetFallbacks, AssetLoadStats, queueThemeAssets } from '../systems/AssetLoader.ts';

export class BootScene extends Phaser.Scene {
  private readonly stats = new AssetLoadStats();

  constructor() {
    super('BootScene');
  }

  preload(): void {
    queueThemeAssets(this, this.stats);
  }

  create(): void {
    applyAssetFallbacks(this, this.stats);
    for (const anim of PLAYER_ANIMS) {
      if (this.anims.exists(anim.key)) continue;
      this.anims.create({
        key: anim.key,
        frames: this.anims.generateFrameNames('player-atlas', {
          prefix: anim.prefix,
          start: 0,
          end: anim.frames - 1,
        }),
        frameRate: anim.fps,
        repeat: anim.repeat,
      });
    }
    this.scene.start('MenuScene');
  }
}

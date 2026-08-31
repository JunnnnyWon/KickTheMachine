import Phaser from 'phaser';
import { PARTICLE_POOL_MAX } from '../data/constants.ts';
import { VISUAL_THEME, vfxFrameKey } from '../config/theme.ts';
import { Pool } from '../utils/pool.ts';

export class VfxSystem {
  private readonly pool: Pool<Phaser.GameObjects.Image>;
  private readonly edge: Phaser.GameObjects.Rectangle;
  private pulseAt = 0;

  constructor(private readonly scene: Phaser.Scene) {
    this.pool = new Pool(
      () =>
        scene.add
          .image(-200, -200, 'vfx-atlas', vfxFrameKey('dust'))
          .setDepth(VISUAL_THEME.depth.vfx),
      PARTICLE_POOL_MAX,
      (item) => item.setActive(true).setVisible(true),
      (item) => item.setActive(false).setVisible(false),
    );
    this.edge = scene.add
      .rectangle(1272, 360, 16, 720, 0xef4444, 0)
      .setScrollFactor(0)
      .setDepth(11);
  }

  burst(
    kind: 'dust' | 'spark' | 'ring' | 'star' | 'crown' | 'warning',
    x: number,
    y: number,
    reduced: boolean,
    duration = 180,
  ): void {
    const count = reduced ? 1 : kind === 'dust' ? 4 : 2;
    for (let i = 0; i < count; i += 1) {
      if (this.pool.activeCount >= PARTICLE_POOL_MAX) return;
      const sprite = this.pool.acquire();
      sprite.setTexture('vfx-atlas', vfxFrameKey(kind));
      sprite.setPosition(x + i * 8, y);
      sprite.setAlpha(1);
      const baseScale = VISUAL_THEME.vfxScale[kind];
      // Scale is part of the visual/collision readability contract. Reduced
      // motion changes count and duration, never the authored footprint.
      sprite.setScale(baseScale);
      this.scene.tweens.add({
        targets: sprite,
        alpha: 0,
        y: y - 24,
        duration: reduced ? duration * 0.5 : duration,
        onComplete: () => this.pool.release(sprite),
      });
    }
  }

  setWarning(band: 'SAFE' | 'NOTICE' | 'WARNING' | 'DANGER', now: number, reduced: boolean): void {
    if (band === 'SAFE') {
      this.edge.setFillStyle(0xef4444, 0);
      return;
    }
    const interval = band === 'DANGER' ? 400 : 700;
    if (band === 'NOTICE' && this.pulseAt === 0) {
      this.pulseAt = now;
      this.edge.setFillStyle(0xf2c811, 0.35);
      return;
    }
    if (now - this.pulseAt < interval && band !== 'DANGER') return;
    this.pulseAt = now;
    const alpha = band === 'DANGER' ? 0.55 : 0.4;
    this.edge.setFillStyle(band === 'DANGER' ? 0xef4444 : 0xf2c811, reduced ? alpha * 0.5 : alpha);
  }

  releaseAll(): void {
    this.pool.releaseAll();
    this.edge.setFillStyle(0xef4444, 0);
    this.pulseAt = 0;
  }
}

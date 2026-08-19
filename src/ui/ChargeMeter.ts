import Phaser from 'phaser';
import { COPY } from '../config/copy.ts';
import { MACHINE_X } from '../data/constants.ts';
import type { KickRating } from '../types/game.ts';

export class ChargeMeter {
  private readonly back: Phaser.GameObjects.Rectangle;
  private readonly fill: Phaser.GameObjects.Rectangle;
  private readonly label: Phaser.GameObjects.Text;
  private readonly star: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    this.back = scene.add
      .rectangle(MACHINE_X - 160, 280, 280, 28, 0x222222)
      .setStrokeStyle(2, 0xf4f0e6);
    this.fill = scene.add.rectangle(MACHINE_X - 300, 280, 4, 20, 0x4caf50).setOrigin(0, 0.5);
    this.label = scene.add
      .text(MACHINE_X - 160, 246, '', {
        fontFamily: 'Georgia, Times New Roman, serif',
        fontSize: '22px',
        color: '#f4f0e6',
      })
      .setOrigin(0.5);
    this.star = scene.add
      .text(MACHINE_X - 160, 210, COPY.perfect, {
        fontFamily: 'Georgia, Times New Roman, serif',
        fontSize: '24px',
        color: '#f2c811',
      })
      .setOrigin(0.5)
      .setVisible(false);
    this.setVisible(false);
  }

  setVisible(visible: boolean): void {
    this.back.setVisible(visible);
    this.fill.setVisible(visible);
    this.label.setVisible(visible);
    if (!visible) this.star.setVisible(false);
  }

  update(normalized: number, rating: KickRating): void {
    this.fill.width = Math.max(4, 272 * Math.min(1, normalized));
    this.fill.fillColor =
      rating === 'PERFECT'
        ? 0x2e7d32
        : rating === 'OVERCHARGE'
          ? 0x6a1b9a
          : rating === 'GOOD'
            ? 0x7cb342
            : 0xf9a825;
    this.label.setText(rating === 'OVERCHARGE' ? COPY.overcharge : '');
    this.star.setVisible(rating === 'PERFECT');
  }
}

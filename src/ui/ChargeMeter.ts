import Phaser from 'phaser';
import { COPY } from '../config/copy.ts';
import { VISUAL_THEME } from '../config/theme.ts';
import { MACHINE_X } from '../data/constants.ts';
import type { KickRating } from '../types/game.ts';

export class ChargeMeter {
  private readonly back: Phaser.GameObjects.Rectangle;
  private readonly fill: Phaser.GameObjects.Rectangle;
  private readonly label: Phaser.GameObjects.Text;
  private readonly star: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    this.back = scene.add
      .rectangle(MACHINE_X - 160, 280, 300, 34, 0x141b2d, 0.94)
      .setStrokeStyle(3, 0xffd447);
    this.fill = scene.add.rectangle(MACHINE_X - 300, 280, 4, 22, 0x2f6bff).setOrigin(0, 0.5);
    this.label = scene.add
      .text(MACHINE_X - 160, 246, '', {
        fontFamily: VISUAL_THEME.fonts.display,
        fontSize: '22px',
        color: VISUAL_THEME.palette.warmCream,
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.star = scene.add
      .text(MACHINE_X - 160, 210, COPY.perfect, {
        fontFamily: VISUAL_THEME.fonts.display,
        fontSize: '24px',
        color: VISUAL_THEME.palette.safetyYellow,
        fontStyle: 'bold',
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
        ? 0x4de2c5
        : rating === 'OVERCHARGE'
          ? 0xff5a5f
          : rating === 'GOOD'
            ? 0x2f6bff
            : 0xffd447;
    this.label.setText(rating === 'OVERCHARGE' ? COPY.overcharge : '');
    this.star.setVisible(rating === 'PERFECT');
  }
}

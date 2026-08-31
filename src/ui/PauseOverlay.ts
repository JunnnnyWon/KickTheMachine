import Phaser from 'phaser';
import { LOGICAL_HEIGHT, LOGICAL_WIDTH, RESUME_COUNTDOWN_MS } from '../data/constants.ts';
import { COPY } from '../config/copy.ts';
import { VISUAL_THEME } from '../config/theme.ts';

export class PauseOverlay {
  private readonly root: Phaser.GameObjects.Container;
  private readonly label: Phaser.GameObjects.Text;
  private timers: number[] = [];

  constructor(scene: Phaser.Scene) {
    this.root = scene.add
      .container(LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2)
      .setScrollFactor(0)
      .setDepth(25);
    const bg = scene.add.rectangle(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT, 0x141b2d, 0.78);
    this.label = scene.add
      .text(0, 0, COPY.pause, {
        fontFamily: VISUAL_THEME.fonts.display,
        fontSize: '48px',
        color: VISUAL_THEME.palette.warmCream,
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.root.add([bg, this.label]);
    this.root.setVisible(false);
  }

  showPaused(): void {
    this.clearTimers();
    this.label.setText(COPY.pause);
    this.root.setVisible(true);
  }

  countdown(onDone: () => void): void {
    this.clearTimers();
    this.root.setVisible(true);
    const step = RESUME_COUNTDOWN_MS / 3;
    this.label.setText('3');
    this.timers.push(window.setTimeout(() => this.label.setText('2'), step));
    this.timers.push(window.setTimeout(() => this.label.setText('1'), step * 2));
    this.timers.push(
      window.setTimeout(() => {
        this.root.setVisible(false);
        onDone();
      }, RESUME_COUNTDOWN_MS),
    );
  }

  hide(): void {
    this.clearTimers();
    this.root.setVisible(false);
  }

  private clearTimers(): void {
    for (const id of this.timers) window.clearTimeout(id);
    this.timers = [];
  }
}

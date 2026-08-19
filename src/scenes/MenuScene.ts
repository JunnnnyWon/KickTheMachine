import Phaser from 'phaser';
import { COPY } from '../config/copy.ts';
import { FRAME_KEYS } from '../config/theme.ts';
import { APP_VERSION, LOGICAL_HEIGHT, LOGICAL_WIDTH } from '../data/constants.ts';
import type { GameSession } from '../app/GameSession.ts';

export class MenuScene extends Phaser.Scene {
  private session!: GameSession;
  private playArmed = false;

  constructor() {
    super('MenuScene');
  }

  create(): void {
    const session = this.game.registry.get('session') as GameSession | undefined;
    if (!session) throw new Error('GameSession missing from registry');
    this.session = session;
    this.cameras.main.setBackgroundColor(0x1f2937);
    this.add
      .text(LOGICAL_WIDTH / 2, 120, COPY.title, {
        fontFamily: 'Georgia, Times New Roman, serif',
        fontSize: '52px',
        color: '#f8fafc',
      })
      .setOrigin(0.5);
    this.add
      .text(LOGICAL_WIDTH / 2, 180, COPY.tagline, {
        fontFamily: 'Georgia, Times New Roman, serif',
        fontSize: '22px',
        color: '#f2c811',
      })
      .setOrigin(0.5);

    const stats = this.session.getSave().stats;
    this.add
      .text(
        LOGICAL_WIDTH / 2,
        240,
        `${COPY.best} ${stats.bestScore}    ${COPY.wins} ${stats.wins}`,
        {
          fontFamily: 'Georgia, Times New Roman, serif',
          fontSize: '22px',
          color: '#f8fafc',
        },
      )
      .setOrigin(0.5);

    this.makeButton(LOGICAL_WIDTH / 2, 360, 320, 96, COPY.play, () => this.startPlay(), 28);

    const settings = this.session.getSettings();
    this.makeButton(
      280,
      520,
      220,
      64,
      `${COPY.sound}: ${settings.soundEnabled ? COPY.on : COPY.off}`,
      () => {
        this.session.setSettings({ soundEnabled: !this.session.getSettings().soundEnabled });
        this.scene.restart();
      },
    );
    this.add
      .image(
        155,
        520,
        'ui-atlas',
        settings.soundEnabled ? FRAME_KEYS.uiSoundOn : FRAME_KEYS.uiSoundOff,
      )
      .setDisplaySize(32, 32);
    this.makeButton(
      640,
      520,
      280,
      64,
      `${COPY.reducedMotion}: ${settings.reducedMotion ? COPY.on : COPY.off}`,
      () => {
        this.session.setSettings({ reducedMotion: !this.session.getSettings().reducedMotion });
        this.scene.restart();
      },
    );
    this.add
      .image(
        485,
        520,
        'ui-atlas',
        settings.reducedMotion ? FRAME_KEYS.uiMotionOn : FRAME_KEYS.uiMotionOff,
      )
      .setDisplaySize(32, 32);
    this.makeButton(
      1000,
      520,
      240,
      64,
      this.session.isResetArmed() ? COPY.resetConfirm : COPY.reset,
      () => this.handleReset(),
    );
    this.add.image(865, 520, 'ui-atlas', FRAME_KEYS.uiReset).setDisplaySize(32, 32);

    if (this.session.consumeStorageToast()) {
      this.add
        .text(LOGICAL_WIDTH / 2, 600, COPY.storageFallback, {
          fontFamily: 'Georgia, Times New Roman, serif',
          fontSize: '20px',
          color: '#f2c811',
        })
        .setOrigin(0.5);
    }

    this.add
      .text(LOGICAL_WIDTH / 2, LOGICAL_HEIGHT - 36, `v${APP_VERSION}`, {
        fontSize: '20px',
        color: '#9ca3af',
      })
      .setOrigin(0.5);

    this.input.keyboard?.on('keydown-SPACE', (event: KeyboardEvent) => {
      if (event.repeat) return;
      this.startPlay();
    });
    this.input.keyboard?.on('keydown-ENTER', (event: KeyboardEvent) => {
      if (event.repeat) return;
      this.startPlay();
    });
  }

  private handleReset(): void {
    if (!this.session.isResetArmed()) {
      this.session.requestReset();
      this.scene.restart();
      return;
    }
    this.session.confirmReset();
    this.scene.restart();
  }

  private startPlay(): void {
    if (this.playArmed) return;
    this.playArmed = true;
    this.scene.start('GameScene');
  }

  private makeButton(
    x: number,
    y: number,
    width: number,
    height: number,
    label: string,
    onClick: () => void,
    fontSize = 22,
  ): void {
    const bg = this.add
      .rectangle(x, y, width, height, 0x4f81bd)
      .setInteractive({ useHandCursor: true })
      .setData('ui', true);
    this.add
      .text(x, y, label, {
        fontFamily: 'Georgia, Times New Roman, serif',
        fontSize: `${fontSize}px`,
        color: '#111111',
      })
      .setOrigin(0.5);
    bg.on('pointerup', onClick);
  }
}

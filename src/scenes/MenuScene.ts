import Phaser from 'phaser';
import type { GameSession } from '../app/GameSession.ts';
import { APP_VERSION, LOGICAL_HEIGHT, LOGICAL_WIDTH } from '../data/constants.ts';
import { UI_STRINGS } from '../data/strings.ts';

export class MenuScene extends Phaser.Scene {
  private session!: GameSession;
  private playArmed = false;

  constructor() {
    super('MenuScene');
  }

  create(): void {
    const session = this.game.registry.get('session') as GameSession | undefined;
    if (!session) {
      throw new Error('GameSession missing from registry');
    }
    this.session = session;
    this.cameras.main.setBackgroundColor(0x1a1410);
    this.add
      .text(LOGICAL_WIDTH / 2, 150, UI_STRINGS.title, {
        fontFamily: 'Georgia, Times New Roman, serif',
        fontSize: '52px',
        color: '#f4f0e6',
      })
      .setOrigin(0.5);

    this.add
      .text(LOGICAL_WIDTH / 2, 210, 'HOLD. KICK. RUN.', {
        fontFamily: 'Georgia, Times New Roman, serif',
        fontSize: '22px',
        color: '#c9b89a',
      })
      .setOrigin(0.5);

    this.makeButton(LOGICAL_WIDTH / 2, 360, 280, 80, UI_STRINGS.play, () => this.startPlay());

    const settings = this.session.getSettings();
    this.makeButton(
      280,
      520,
      220,
      64,
      `${UI_STRINGS.sound}: ${settings.soundEnabled ? 'ON' : 'OFF'}`,
      () => {
        this.session.setSettings({ soundEnabled: !this.session.getSettings().soundEnabled });
        this.scene.restart();
      },
    );
    this.makeButton(
      640,
      520,
      280,
      64,
      `${UI_STRINGS.reducedMotion}: ${settings.reducedMotion ? 'ON' : 'OFF'}`,
      () => {
        this.session.setSettings({ reducedMotion: !this.session.getSettings().reducedMotion });
        this.scene.restart();
      },
    );
    this.makeButton(
      1000,
      520,
      220,
      64,
      this.session.isResetArmed() ? 'CONFIRM RESET' : UI_STRINGS.reset,
      () => this.handleReset(),
    );

    this.add
      .text(LOGICAL_WIDTH / 2, LOGICAL_HEIGHT - 36, `v${APP_VERSION}`, {
        fontSize: '20px',
        color: '#a09080',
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
  ): void {
    const bg = this.add
      .rectangle(x, y, width, height, 0xc45c26)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(x, y, label, {
        fontFamily: 'Georgia, Times New Roman, serif',
        fontSize: '22px',
        color: '#111111',
      })
      .setOrigin(0.5);
    bg.on('pointerup', onClick);
  }
}

import Phaser from 'phaser';
import { COPY } from '../config/copy.ts';
import { FRAME_KEYS } from '../config/theme.ts';
import { HUD } from '../data/constants.ts';
import type { WarnBand } from '../systems/ShutterSystem.ts';

export interface HudSnapshot {
  potential: number;
  weight: number;
  capacity: number;
  shift: number;
  combo: number;
  gap: number;
  warn: WarnBand;
}

export function shutterHudLabel(warn: WarnBand): string {
  if (warn === 'DANGER') return COPY.shutterDanger;
  if (warn === 'WARNING') return COPY.shutterWarn;
  return COPY.shutterSafe;
}

function shutterIcon(warn: WarnBand): string {
  if (warn === 'DANGER') return FRAME_KEYS.uiShutterDanger;
  if (warn === 'WARNING' || warn === 'NOTICE') return FRAME_KEYS.uiShutterWarning;
  return FRAME_KEYS.uiShutterSafe;
}

export class Hud {
  private readonly potential: Phaser.GameObjects.Text;
  private readonly load: Phaser.GameObjects.Text;
  private readonly loadBar: Phaser.GameObjects.Rectangle;
  private readonly shift: Phaser.GameObjects.Text;
  private readonly combo: Phaser.GameObjects.Text;
  private readonly proximity: Phaser.GameObjects.Rectangle;
  private readonly proximityLabel: Phaser.GameObjects.Text;
  private readonly proximityIcon: Phaser.GameObjects.Image;
  private readonly toast: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    const style = {
      fontFamily: 'Georgia, Times New Roman, serif',
      fontSize: '20px',
      color: '#f8fafc',
    };
    scene.add
      .image(HUD.potential.x - 4, HUD.potential.y + 24, 'ui-atlas', FRAME_KEYS.uiValue)
      .setDisplaySize(28, 28)
      .setScrollFactor(0)
      .setDepth(19);
    this.potential = scene.add
      .text(HUD.potential.x + 12, HUD.potential.y + 24, `${COPY.value} 0`, style)
      .setScrollFactor(0)
      .setDepth(20);
    scene.add
      .image(HUD.load.x - 4, HUD.load.y + 16, 'ui-atlas', FRAME_KEYS.uiLoad)
      .setDisplaySize(28, 28)
      .setScrollFactor(0)
      .setDepth(19);
    this.load = scene.add
      .text(HUD.load.x + 12, HUD.load.y + 16, `${COPY.load} 0.0/9.0`, style)
      .setScrollFactor(0)
      .setDepth(20);
    this.loadBar = scene.add
      .rectangle(HUD.load.x + 12, HUD.load.y + 58, 4, 16, 0x4f81bd)
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(20);
    scene.add
      .image(HUD.shiftBest.x - 4, HUD.shiftBest.y + 24, 'ui-atlas', FRAME_KEYS.uiShift)
      .setDisplaySize(28, 28)
      .setScrollFactor(0)
      .setDepth(19);
    this.shift = scene.add
      .text(HUD.shiftBest.x + 12, HUD.shiftBest.y + 24, `${COPY.shift} 1`, style)
      .setScrollFactor(0)
      .setDepth(20);
    this.combo = scene.add.text(0, 0, '', { ...style, fontSize: '28px' }).setOrigin(0.5, 1);
    this.proximity = scene.add
      .rectangle(HUD.proximity.x, HUD.proximity.y + 25, 8, 20, 0x4f81bd)
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(20);
    this.proximityIcon = scene.add
      .image(HUD.proximity.x + 300, HUD.proximity.y + 10, 'ui-atlas', FRAME_KEYS.uiShutterSafe)
      .setDisplaySize(28, 28)
      .setScrollFactor(0)
      .setDepth(20);
    this.proximityLabel = scene.add
      .text(HUD.proximity.x + 380, HUD.proximity.y - 4, COPY.shutterSafe, {
        ...style,
        fontSize: '22px',
      })
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(20);
    this.toast = scene.add
      .text(640, 120, '', { ...style, fontSize: '28px', color: '#f2c811' })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setAlpha(0)
      .setDepth(20);
  }

  update(snapshot: HudSnapshot, playerX: number, playerY: number): void {
    this.potential.setText(`${COPY.value} ${snapshot.potential}`);
    this.load.setText(`${COPY.load} ${snapshot.weight.toFixed(1)}/${snapshot.capacity.toFixed(1)}`);
    const ratio = snapshot.capacity <= 0 ? 0 : Math.min(1, snapshot.weight / snapshot.capacity);
    this.loadBar.width = Math.max(4, 460 * ratio);
    this.loadBar.fillColor = ratio >= 0.85 ? 0xef4444 : ratio >= 0.6 ? 0xf2c811 : 0x4f81bd;
    this.shift.setText(`${COPY.shift} ${snapshot.shift}`);
    this.combo.setVisible(snapshot.combo >= 2);
    this.combo.setText(
      snapshot.combo >= 2 ? `x${(1 + Math.min(4, snapshot.combo - 1) * 0.1).toFixed(1)}` : '',
    );
    this.combo.setPosition(playerX, playerY - 110);
    const prox = Math.max(0, Math.min(1, snapshot.gap / 800));
    this.proximity.width = Math.max(8, 760 * (1 - prox));
    this.proximity.fillColor =
      snapshot.warn === 'DANGER'
        ? 0xef4444
        : snapshot.warn === 'WARNING' || snapshot.warn === 'NOTICE'
          ? 0xf2c811
          : 0x4f81bd;
    this.proximityLabel.setText(shutterHudLabel(snapshot.warn));
    this.proximityIcon.setFrame(shutterIcon(snapshot.warn));
  }

  flash(text: string, scene: Phaser.Scene): void {
    this.toast.setText(text);
    this.toast.setAlpha(1);
    scene.tweens.add({ targets: this.toast, alpha: 0, duration: 400 });
  }
}

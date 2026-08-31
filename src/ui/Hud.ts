import Phaser from 'phaser';
import { COPY } from '../config/copy.ts';
import { FRAME_KEYS, VISUAL_THEME } from '../config/theme.ts';
import { HUD, LOGICAL_WIDTH } from '../data/constants.ts';
import type { WarnBand } from '../systems/ShutterSystem.ts';

export interface HudSnapshot {
  potential: number;
  weight: number;
  capacity: number;
  shift: number;
  combo: number;
  gap: number;
  warn: WarnBand;
  distance: number;
  routeLength: number;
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
  private readonly distance: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    const style = {
      fontFamily: VISUAL_THEME.fonts.body,
      fontSize: '20px',
      color: VISUAL_THEME.palette.warmCream,
      fontStyle: 'bold',
    };
    const panel = (x: number, y: number, w: number, h: number): void => {
      scene.add
        .rectangle(
          x,
          y,
          w,
          h,
          Phaser.Display.Color.HexStringToColor(VISUAL_THEME.palette.inkNavy).color,
          0.92,
        )
        .setStrokeStyle(
          2,
          Phaser.Display.Color.HexStringToColor(VISUAL_THEME.palette.cobalt).color,
          0.8,
        )
        .setScrollFactor(0)
        .setDepth(18);
    };
    panel(170, 62, 300, 76);
    panel(630, 62, 500, 76);
    panel(1110, 62, 270, 76);
    panel(640, 667, 800, 42);
    scene.add
      .image(HUD.potential.x - 4, HUD.potential.y + 24, 'ui-atlas', FRAME_KEYS.uiValue)
      .setDisplaySize(30, 30)
      .setScrollFactor(0)
      .setDepth(19);
    this.potential = scene.add
      .text(HUD.potential.x + 12, HUD.potential.y + 24, `${COPY.value} 0`, style)
      .setScrollFactor(0)
      .setDepth(20);
    this.distance = scene.add
      .text(LOGICAL_WIDTH - 32, HUD.shiftBest.y + 52, '', {
        ...style,
        fontSize: '16px',
      })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(20);
    scene.add
      .image(HUD.load.x - 4, HUD.load.y + 16, 'ui-atlas', FRAME_KEYS.uiLoad)
      .setDisplaySize(30, 30)
      .setScrollFactor(0)
      .setDepth(19);
    this.load = scene.add
      .text(HUD.load.x + 12, HUD.load.y + 16, `${COPY.load} 0.0/9.0`, style)
      .setScrollFactor(0)
      .setDepth(20);
    this.loadBar = scene.add
      .rectangle(HUD.load.x + 12, HUD.load.y + 58, 4, 16, 0x2f6bff)
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(20);
    scene.add
      .image(HUD.shiftBest.x - 4, HUD.shiftBest.y + 24, 'ui-atlas', FRAME_KEYS.uiShift)
      .setDisplaySize(30, 30)
      .setScrollFactor(0)
      .setDepth(19);
    this.shift = scene.add
      .text(HUD.shiftBest.x + 12, HUD.shiftBest.y + 24, `${COPY.shift} 1`, style)
      .setScrollFactor(0)
      .setDepth(20);
    this.combo = scene.add.text(0, 0, '', { ...style, fontSize: '28px' }).setOrigin(0.5, 1);
    this.proximity = scene.add
      .rectangle(HUD.proximity.x, HUD.proximity.y + 25, 8, 20, 0x2f6bff)
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(20);
    this.proximityIcon = scene.add
      .image(HUD.proximity.x + 300, HUD.proximity.y + 10, 'ui-atlas', FRAME_KEYS.uiShutterSafe)
      .setDisplaySize(30, 30)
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
      .text(640, 120, '', { ...style, fontSize: '28px', color: VISUAL_THEME.palette.safetyYellow })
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
    this.loadBar.fillColor = ratio >= 0.85 ? 0xff5a5f : ratio >= 0.6 ? 0xffd447 : 0x2f6bff;
    this.shift.setText(`${COPY.shift} ${snapshot.shift}`);
    const remaining = Math.round(snapshot.distance);
    const progress =
      snapshot.routeLength <= 0
        ? 1
        : Math.max(0, Math.min(1, 1 - snapshot.distance / snapshot.routeLength));
    this.distance.setText(`DISTANCE ${remaining}m  |  RUN ${Math.round(progress * 100)}%`);
    this.combo.setVisible(snapshot.combo >= 2);
    this.combo.setText(
      snapshot.combo >= 2 ? `x${(1 + Math.min(4, snapshot.combo - 1) * 0.1).toFixed(1)}` : '',
    );
    this.combo.setPosition(playerX, playerY - 110);
    const prox = Math.max(0, Math.min(1, snapshot.gap / 800));
    this.proximity.width = Math.max(8, 760 * (1 - prox));
    this.proximity.fillColor =
      snapshot.warn === 'DANGER'
        ? 0xff5a5f
        : snapshot.warn === 'WARNING' || snapshot.warn === 'NOTICE'
          ? 0xffd447
          : 0x2f6bff;
    this.proximityLabel.setText(shutterHudLabel(snapshot.warn));
    this.proximityIcon.setFrame(shutterIcon(snapshot.warn));
  }

  flash(text: string, scene: Phaser.Scene): void {
    this.toast.setText(text);
    this.toast.setAlpha(1);
    scene.tweens.add({ targets: this.toast, alpha: 0, duration: 400 });
  }
}

import Phaser from 'phaser';
import { HUD } from '../data/constants.ts';
import type { ShutterStage } from '../types/game.ts';

export interface HudSnapshot {
  potential: number;
  weight: number;
  capacity: number;
  shift: number;
  best: number;
  combo: number;
  gap: number;
  stage: ShutterStage;
  bagFull: boolean;
  heavy: boolean;
}

export class Hud {
  private readonly potential: Phaser.GameObjects.Text;
  private readonly load: Phaser.GameObjects.Text;
  private readonly loadBar: Phaser.GameObjects.Rectangle;
  private readonly shiftBest: Phaser.GameObjects.Text;
  private readonly combo: Phaser.GameObjects.Text;
  private readonly proximity: Phaser.GameObjects.Rectangle;
  private readonly proximityLabel: Phaser.GameObjects.Text;
  private readonly bagIcon: Phaser.GameObjects.Text;
  private readonly toast: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    const style = {
      fontFamily: 'Georgia, Times New Roman, serif',
      fontSize: '20px',
      color: '#f4f0e6',
    };
    this.potential = scene.add
      .text(HUD.potential.x + 12, HUD.potential.y + 24, 'VALUE 0', style)
      .setScrollFactor(0);
    this.load = scene.add
      .text(HUD.load.x + 12, HUD.load.y + 16, 'LOAD 0.0/9.0', style)
      .setScrollFactor(0);
    this.loadBar = scene.add
      .rectangle(HUD.load.x + 12, HUD.load.y + 58, 4, 16, 0x4caf50)
      .setOrigin(0, 0.5)
      .setScrollFactor(0);
    this.bagIcon = scene.add
      .text(HUD.load.x + 420, HUD.load.y + 20, 'BAG', style)
      .setScrollFactor(0);
    this.shiftBest = scene.add
      .text(HUD.shiftBest.x + 12, HUD.shiftBest.y + 24, 'SHIFT 1  BEST 0', style)
      .setScrollFactor(0);
    this.combo = scene.add.text(0, 0, '', { ...style, fontSize: '28px' }).setOrigin(0.5, 1);
    this.proximity = scene.add
      .rectangle(HUD.proximity.x, HUD.proximity.y + 25, 8, 20, 0x4caf50)
      .setOrigin(0, 0.5)
      .setScrollFactor(0);
    this.proximityLabel = scene.add
      .text(HUD.proximity.x + 380, HUD.proximity.y - 4, 'SAFE', { ...style, fontSize: '22px' })
      .setOrigin(0.5, 0)
      .setScrollFactor(0);
    this.toast = scene.add
      .text(640, 120, '', { ...style, fontSize: '28px', color: '#f2c811' })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setAlpha(0);
    scene.add
      .rectangle(HUD.potential.x, HUD.potential.y, HUD.potential.w, HUD.potential.h, 0x000000, 0.35)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(-1);
  }

  update(snapshot: HudSnapshot, playerX: number, playerY: number): void {
    this.potential.setText(`VALUE ${snapshot.potential}`);
    this.load.setText(`LOAD ${snapshot.weight.toFixed(1)}/${snapshot.capacity.toFixed(1)}`);
    const ratio = snapshot.capacity <= 0 ? 0 : Math.min(1, snapshot.weight / snapshot.capacity);
    this.loadBar.width = Math.max(4, 460 * ratio);
    this.loadBar.fillColor = ratio >= 0.85 ? 0xc62828 : ratio >= 0.6 ? 0xf9a825 : 0x4caf50;
    this.bagIcon.setText(ratio >= 0.85 ? 'BAG!!!' : ratio >= 0.6 ? 'BAG!' : 'BAG');
    this.shiftBest.setText(`SHIFT ${snapshot.shift}  BEST ${snapshot.best}`);
    this.combo.setVisible(snapshot.combo >= 2);
    this.combo.setText(
      snapshot.combo >= 2 ? `x${(1 + Math.min(4, snapshot.combo - 1) * 0.1).toFixed(1)}` : '',
    );
    this.combo.setPosition(playerX, playerY - 110);
    const prox = Math.max(0, Math.min(1, snapshot.gap / 800));
    this.proximity.width = Math.max(8, 760 * (1 - prox));
    this.proximity.fillColor =
      snapshot.stage === 'CRITICAL' || snapshot.stage === 'CAPTURE'
        ? 0xc62828
        : snapshot.stage === 'DANGER'
          ? 0xef6c00
          : snapshot.stage === 'CAUTION'
            ? 0xf9a825
            : 0x4caf50;
    this.proximityLabel.setText(
      snapshot.stage === 'DANGER'
        ? 'MOVE!'
        : snapshot.stage === 'CRITICAL'
          ? 'SHUTTER'
          : snapshot.stage,
    );
  }

  flash(text: string, scene: Phaser.Scene): void {
    this.toast.setText(text);
    this.toast.setAlpha(1);
    scene.tweens.add({ targets: this.toast, alpha: 0, duration: 400 });
  }
}

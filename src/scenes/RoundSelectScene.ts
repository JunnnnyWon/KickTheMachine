import Phaser from 'phaser';
import { LOGICAL_WIDTH } from '../data/constants.ts';

export type RoundNumber = 1 | 2 | 3 | 4 | 5;

export function clampRound(value: number): RoundNumber {
  return Math.max(1, Math.min(5, Math.round(value))) as RoundNumber;
}

interface RoundNode {
  circle: Phaser.GameObjects.Arc;
  label: Phaser.GameObjects.Text;
}

export class RoundSelectScene extends Phaser.Scene {
  private currentRound: RoundNumber = 1;
  private unlockedRound: RoundNumber = 1;
  private moving = false;
  private readonly nodes: RoundNode[] = [];
  private heading!: Phaser.GameObjects.Text;
  private leftArrow!: Phaser.GameObjects.Triangle;
  private rightArrow!: Phaser.GameObjects.Triangle;

  constructor() {
    super('RoundSelectScene');
  }

  create(data?: { round?: number; unlockedRound?: number }): void {
    // Phaser reuses scene instances across navigation. Discard references to
    // the previous scene's destroyed display objects before rebuilding them.
    this.nodes.length = 0;
    this.unlockedRound = clampRound(data?.unlockedRound ?? 1);
    this.currentRound = clampRound(Math.min(data?.round ?? 1, this.unlockedRound));
    this.moving = false;
    this.cameras.main.setBackgroundColor(0x1f2937);
    const titleStyle = { fontFamily: 'Georgia, Times New Roman, serif', color: '#f8fafc' };
    this.heading = this.add
      .text(LOGICAL_WIDTH / 2, 130, '', { ...titleStyle, fontSize: '42px' })
      .setOrigin(0.5);
    this.add
      .text(LOGICAL_WIDTH / 2, 182, 'SELECT A ROUND', {
        ...titleStyle,
        fontSize: '20px',
        color: '#f2c811',
      })
      .setOrigin(0.5);

    const positions = [360, 640, 920];
    for (const x of positions) {
      const circle = this.add.circle(x, 390, 82, 0x4f81bd, 0.32);
      const label = this.add.text(x, 390, '', { ...titleStyle, fontSize: '34px' }).setOrigin(0.5);
      this.nodes.push({ circle, label });
    }
    for (const node of this.nodes) {
      node.circle.setData('ui', true).on('pointerup', () => this.startRound());
    }

    this.leftArrow = this.makeArrow(150, 390, false, () => this.move(-1));
    this.rightArrow = this.makeArrow(1130, 390, true, () => this.move(1));
    this.input.keyboard?.on('keydown-LEFT', () => this.move(-1));
    this.input.keyboard?.on('keydown-RIGHT', () => this.move(1));
    this.input.keyboard?.on('keydown-ENTER', (event: KeyboardEvent) => {
      if (!event.repeat) this.startRound();
    });
    this.input.keyboard?.on('keydown-SPACE', (event: KeyboardEvent) => {
      if (!event.repeat) this.startRound();
    });
    this.input.keyboard?.on('keydown-ESC', () => this.scene.start('MenuScene'));
    this.refresh();
  }

  private makeArrow(
    x: number,
    y: number,
    right: boolean,
    onClick: () => void,
  ): Phaser.GameObjects.Triangle {
    const arrow = this.add
      .triangle(x, y, right ? 0 : 64, 0, right ? 0 : 64, 64, right ? 64 : 0, 32, 0xf8fafc)
      .setInteractive(new Phaser.Geom.Rectangle(-42, -42, 84, 84), Phaser.Geom.Rectangle.Contains)
      .setData('ui', true);
    arrow.on('pointerup', onClick);
    return arrow;
  }

  private move(delta: number): void {
    if (this.moving) return;
    const next = clampRound(Math.min(this.currentRound + delta, this.unlockedRound));
    if (next === this.currentRound) return;
    this.moving = true;
    const left = this.nodes[0];
    const center = this.nodes[1];
    const right = this.nodes[2];
    if (!left || !center || !right) {
      this.moving = false;
      return;
    }
    const duration = 220;
    const outgoing = center;
    const incoming = delta > 0 ? right : left;
    const hidden = delta > 0 ? left : right;
    const outgoingTarget = delta > 0 ? 360 : 920;

    // Only the current and incoming circles travel. The active circle becomes
    // translucent as it leaves, while the incoming circle becomes active at center.
    this.configureNode(outgoing, this.currentRound, false);
    this.configureNode(incoming, next, false);
    hidden.circle.setVisible(false).setAlpha(0);
    hidden.label.setVisible(false).setAlpha(0);
    this.tweens.add({
      targets: [outgoing.circle, outgoing.label],
      x: outgoingTarget,
      duration,
    });
    this.tweens.add({
      targets: [incoming.circle, incoming.label],
      x: 640,
      duration,
    });
    this.time.delayedCall(110, () => {
      if (!this.moving) return;
      this.configureNode(incoming, next, true);
    });
    this.time.delayedCall(duration + 20, () => {
      this.currentRound = next;
      if (delta > 0) {
        this.nodes.splice(0, 3, center, right, left);
      } else {
        this.nodes.splice(0, 3, right, left, center);
      }
      this.nodes.forEach((node, index) => {
        const x = [360, 640, 920][index] ?? 640;
        node.circle.setPosition(x, 390);
        node.label.setPosition(x, 390);
      });
      this.refresh();
      this.moving = false;
    });
  }

  private refresh(): void {
    this.heading.setText(`ROUND ${this.currentRound}`);
    for (let index = 0; index < this.nodes.length; index += 1) {
      const round = this.currentRound + index - 1;
      const node = this.nodes[index];
      if (!node) continue;
      const selected = index === 1;
      const visible = round >= 1 && round <= 5;
      node.circle
        .setRadius(selected ? 116 : 82)
        .setFillStyle(selected ? 0xf2c811 : 0x4f81bd, selected ? 1 : 0.32)
        .setAlpha(visible ? (selected ? 1 : 0.85) : 0)
        .setVisible(visible);
      node.label.setStyle({
        fontSize: selected ? '58px' : '34px',
        color: selected ? '#111111' : round > this.unlockedRound ? '#7f1d1d' : '#f8fafc',
      });
      node.label
        .setText(visible ? String(round) : '')
        .setAlpha(visible ? 1 : 0)
        .setVisible(visible);
      if (selected && round <= this.unlockedRound) node.circle.setInteractive({ useHandCursor: true });
      else node.circle.disableInteractive();
    }
    this.leftArrow.setAlpha(this.currentRound === 1 ? 0.3 : 1);
    this.rightArrow.setAlpha(this.currentRound >= this.unlockedRound ? 0.3 : 1);
  }

  private configureNode(node: RoundNode, round: number, selected: boolean): void {
    node.circle
      .setRadius(selected ? 116 : 82)
      .setFillStyle(selected ? 0xf2c811 : 0x4f81bd, selected ? 1 : 0.32)
      .setVisible(true);
    node.label.setStyle({
      fontSize: selected ? '58px' : '34px',
      color: selected ? '#111111' : round > this.unlockedRound ? '#7f1d1d' : '#f8fafc',
    });
    node.label.setText(String(round)).setVisible(true);
  }

  private startRound(): void {
    if (this.moving || this.currentRound > this.unlockedRound) return;
    this.scene.start('GameScene', { round: this.currentRound });
  }
}

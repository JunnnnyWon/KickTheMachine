import Phaser from 'phaser';
import { HUD, LOGICAL_HEIGHT, LOGICAL_WIDTH, RESULT_PURCHASE_DELAY_MS } from '../data/constants.ts';
import { UI_STRINGS } from '../data/strings.ts';
import { UPGRADES, upgradeCost } from '../data/upgrades.ts';
import type { RoundResult, UpgradeId, UpgradeLevels } from '../types/game.ts';
import { recommendUpgrade } from '../systems/UpgradeSystem.ts';

export class ResultOverlay {
  private readonly root: Phaser.GameObjects.Container;
  private locked = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly onBuy: (id: UpgradeId) => boolean,
    private readonly onAgain: () => void,
  ) {
    this.root = scene.add
      .container(LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2)
      .setScrollFactor(0)
      .setDepth(20);
    this.root.setVisible(false);
  }

  show(result: RoundResult, levels: UpgradeLevels, coins: number, tutorial: boolean): void {
    this.locked = false;
    this.root.removeAll(true);
    this.root.setVisible(true);
    const bg = this.scene.add
      .rectangle(0, 0, HUD.result.w, HUD.result.h, 0x111111, 0.94)
      .setStrokeStyle(4, 0xf4f0e6);
    const title = result.success
      ? UI_STRINGS.escaped
      : result.reason === 'TIMEOUT'
        ? UI_STRINGS.tooSlow
        : UI_STRINGS.caught;
    const heading = this.scene.add
      .text(0, -260, title, {
        fontFamily: 'Georgia, Times New Roman, serif',
        fontSize: '48px',
        color: result.success ? '#8bc34a' : '#ef5350',
      })
      .setOrigin(0.5);
    const body = this.scene.add
      .text(
        0,
        -190,
        result.success
          ? `${result.potentialValue} x${result.escapeMultiplier.toFixed(2)}  +BANKED ${result.coinsEarned}`
          : `20% consolation  +${result.coinsEarned}`,
        { fontFamily: 'Georgia, Times New Roman, serif', fontSize: '22px', color: '#f4f0e6' },
      )
      .setOrigin(0.5);
    this.root.add([bg, heading, body]);
    const rec = recommendUpgrade({
      reason: result.reason,
      bagFullCount: result.bagFullCount,
      kickRating: result.kickRating,
      rarityCounts: result.rarityCounts,
      levels,
      coins,
    });
    UPGRADES.forEach((upgrade, index) => {
      const col = index % 2;
      const row = Math.floor(index / 2);
      const x = col === 0 ? -220 : 220;
      const y = row === 0 ? -40 : 120;
      const cost = upgradeCost(upgrade.id, levels[upgrade.id]);
      const maxed = cost === null;
      const can = !maxed && coins >= (cost ?? 0);
      const card = this.scene.add
        .rectangle(x, y, 360, 140, can ? 0xc45c26 : 0x4a4a4a)
        .setStrokeStyle(4, rec === upgrade.id ? 0xf2c811 : 0x111111);
      const label = this.scene.add
        .text(x, y - 24, `${upgrade.displayName}  Lv ${levels[upgrade.id]}${maxed ? ' MAX' : ''}`, {
          fontFamily: 'Georgia, Times New Roman, serif',
          fontSize: '22px',
          color: '#111111',
        })
        .setOrigin(0.5);
      const price = this.scene.add
        .text(x, y + 20, maxed ? 'MAX' : `${cost} COINS`, {
          fontFamily: 'Georgia, Times New Roman, serif',
          fontSize: '20px',
          color: '#111111',
        })
        .setOrigin(0.5);
      if (tutorial && rec === upgrade.id) {
        this.root.add(
          this.scene.add
            .text(x + 150, y - 50, UI_STRINGS.upgrade, { fontSize: '18px', color: '#f2c811' })
            .setOrigin(0.5),
        );
      }
      if (can) {
        card.setInteractive({ useHandCursor: true });
        card.setData('ui', true);
        card.on('pointerup', () => this.buy(upgrade.id));
      }
      this.root.add([card, label, price]);
    });
    const again = this.scene.add.rectangle(0, 250, 280, 64, 0xf4f0e6);
    const againText = this.scene.add
      .text(0, 250, UI_STRINGS.runAgain, {
        fontFamily: 'Georgia, Times New Roman, serif',
        fontSize: '24px',
        color: '#111111',
      })
      .setOrigin(0.5);
    again.setInteractive({ useHandCursor: true }).setData('ui', true);
    again.on('pointerup', () => this.again());
    this.root.add([again, againText]);
  }

  hide(): void {
    this.root.setVisible(false);
    this.root.removeAll(true);
  }

  get visible(): boolean {
    return this.root.visible;
  }

  private buy(id: UpgradeId): void {
    if (this.locked) return;
    this.locked = true;
    if (!this.onBuy(id)) {
      this.locked = false;
      return;
    }
    this.scene.time.delayedCall(RESULT_PURCHASE_DELAY_MS, () => this.onAgain());
  }

  private again(): void {
    if (this.locked) return;
    this.locked = true;
    this.onAgain();
  }

  forceAgain(): void {
    this.locked = true;
    this.onAgain();
  }
}

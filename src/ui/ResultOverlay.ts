import Phaser from 'phaser';
import { COPY } from '../config/copy.ts';
import { HUD, LOGICAL_HEIGHT, LOGICAL_WIDTH, RESULT_PURCHASE_DELAY_MS } from '../data/constants.ts';
import { UPGRADES, upgradeCost } from '../data/upgrades.ts';
import type { RoundResult, UpgradeId, UpgradeLevels } from '../types/game.ts';
import { recommendUpgrade } from '../systems/UpgradeSystem.ts';

export class ResultOverlay {
  private readonly root: Phaser.GameObjects.Container;
  private locked = false;
  private counting = false;
  private targetCoins = 0;
  private countTween?: Phaser.Tweens.Tween;
  private againArmed = false;
  private readonly scene: Phaser.Scene;
  private readonly onBuy: (id: UpgradeId) => boolean;
  private readonly onAgain: () => void;
  private best = 0;
  private wins = 0;
  private isNewBest = false;
  private readonly upgradeDescriptions: Record<UpgradeId, string> = {
    kick: 'Kick power: increases value gained from the machine.',
    shoes: 'Shoes: increases automatic running speed.',
    luck: 'Luck: increases the chance of rare snacks.',
    bag: 'Bag: increases maximum carried weight.',
  };

  constructor(scene: Phaser.Scene, onBuy: (id: UpgradeId) => boolean, onAgain: () => void) {
    this.scene = scene;
    this.onBuy = onBuy;
    this.onAgain = onAgain;
    this.root = scene.add
      .container(LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2)
      .setScrollFactor(0)
      .setDepth(20);
    this.root.setVisible(false);
  }

  show(
    result: RoundResult,
    levels: UpgradeLevels,
    coins: number,
    tutorial: boolean,
    bestBefore: number,
    wins: number,
  ): void {
    this.locked = false;
    this.counting = true;
    this.againArmed = false;
    this.wins = wins;
    this.isNewBest = result.success && result.coinsEarned > bestBefore;
    this.best = this.isNewBest ? result.coinsEarned : bestBefore;
    this.targetCoins = result.coinsEarned;
    this.root.removeAll(true);
    this.root.setVisible(true);
    const bg = this.scene.add
      .rectangle(0, 0, HUD.result.w, HUD.result.h, 0x111111, 0.94)
      .setStrokeStyle(4, 0xf8fafc);
    const title = result.success
      ? COPY.escaped
      : result.reason === 'TIMEOUT'
        ? COPY.tooSlow
        : COPY.caught;
    const heading = this.scene.add
      .text(0, -260, title, {
        fontFamily: 'Georgia, Times New Roman, serif',
        fontSize: '48px',
        color: result.success ? '#4f81bd' : '#ef4444',
      })
      .setOrigin(0.5);
    const body = this.scene.add
      .text(0, -190, '', {
        fontFamily: 'Georgia, Times New Roman, serif',
        fontSize: '22px',
        color: '#f8fafc',
      })
      .setOrigin(0.5);
    const records = this.scene.add
      .text(0, -150, '', {
        fontFamily: 'Georgia, Times New Roman, serif',
        fontSize: '20px',
        color: '#f2c811',
      })
      .setOrigin(0.5);
    this.root.add([bg, heading, body, records]);
    const rec = recommendUpgrade({
      reason: result.reason,
      bagFullCount: result.bagFullCount,
      kickRating: result.kickRating,
      rarityCounts: result.rarityCounts,
      levels,
      coins,
    });
    const paint = (shown: number): void => {
      body.setText(
        result.success
          ? `${result.potentialValue} x${result.escapeMultiplier.toFixed(2)}  +${COPY.banked} ${shown}`
          : `${COPY.consolation}  +${shown}`,
      );
      records.setText(
        `${COPY.best} ${this.best}    ${COPY.wins} ${this.wins}${this.isNewBest ? `  ${COPY.newBest}` : ''}`,
      );
    };
    paint(0);
    this.countTween = this.scene.tweens.addCounter({
      from: 0,
      to: this.targetCoins,
      duration: 700,
      onUpdate: (tween) => paint(Math.round(tween.getValue() ?? 0)),
      onComplete: () => {
        this.counting = false;
        this.againArmed = true;
        paint(this.targetCoins);
      },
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
        .rectangle(x, y, 360, 140, can ? 0x4f81bd : 0x4a4a4a)
        .setStrokeStyle(4, rec === upgrade.id ? 0xf2c811 : 0x111111);
      const label = this.scene.add
        .text(x, y - 24, `${upgrade.displayName}  Lv ${levels[upgrade.id]}${maxed ? ' MAX' : ''}`, {
          fontFamily: 'Georgia, Times New Roman, serif',
          fontSize: '22px',
          color: '#111111',
        })
        .setOrigin(0.5);
      const price = this.scene.add
        .text(x, y + 22, maxed ? 'MAX' : `${cost} COINS`, {
          fontFamily: 'Georgia, Times New Roman, serif',
          fontSize: '20px',
          color: '#111111',
        })
        .setOrigin(0.5);
      const description = this.scene.add
        .text(x, y + 8, this.upgradeDescriptions[upgrade.id], {
          fontFamily: 'Arial, sans-serif',
          fontSize: '14px',
          color: '#111111',
          wordWrap: { width: 320 },
          align: 'center',
        })
        .setOrigin(0.5);
      if (tutorial && rec === upgrade.id) {
        this.root.add(
          this.scene.add
            .text(x + 150, y - 50, COPY.upgrade, { fontSize: '18px', color: '#f2c811' })
            .setOrigin(0.5),
        );
      }
      if (can) {
        card.setInteractive({ useHandCursor: true });
        card.setData('ui', true);
        card.on('pointerup', () => this.buy(upgrade.id));
      }
      this.root.add([card, label, description, price]);
    });
    const again = this.scene.add.rectangle(0, 250, 280, 64, 0xf8fafc);
    const againText = this.scene.add
      .text(0, 250, COPY.runAgain, {
        fontFamily: 'Georgia, Times New Roman, serif',
        fontSize: '24px',
        color: '#111111',
      })
      .setOrigin(0.5);
    again.setInteractive({ useHandCursor: true }).setData('ui', true);
    again.on('pointerup', () => this.again());
    this.root.add([again, againText]);
  }

  consumePrimary(): 'skip' | 'again' | 'locked' {
    if (this.counting) {
      this.finishCount();
      return 'skip';
    }
    if (this.again()) return 'again';
    return 'locked';
  }

  hide(): void {
    this.root.setVisible(false);
    this.root.removeAll(true);
    this.countTween?.stop();
  }

  get visible(): boolean {
    return this.root.visible;
  }

  forceAgain(): void {
    this.finishCount();
    this.again();
  }

  private finishCount(): void {
    this.countTween?.stop();
    this.counting = false;
    this.againArmed = true;
  }

  private buy(id: UpgradeId): boolean {
    if (this.counting) {
      this.finishCount();
      return false;
    }
    if (this.locked) return false;
    this.locked = true;
    if (!this.onBuy(id)) {
      this.locked = false;
      return false;
    }
    this.scene.time.delayedCall(RESULT_PURCHASE_DELAY_MS, () => this.onAgain());
    return true;
  }

  private again(): boolean {
    if (this.counting) {
      this.finishCount();
      return false;
    }
    if (this.locked || !this.againArmed) return false;
    this.locked = true;
    this.onAgain();
    return true;
  }
}

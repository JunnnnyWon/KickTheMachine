import Phaser from 'phaser';
import { COPY } from '../config/copy.ts';
import { VISUAL_THEME } from '../config/theme.ts';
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
      .rectangle(0, 0, HUD.result.w, HUD.result.h, 0x141b2d, 0.97)
      .setStrokeStyle(4, 0xffd447);
    const title = result.success
      ? COPY.escaped
      : result.reason === 'TIMEOUT'
        ? COPY.tooSlow
        : COPY.caught;
    const heading = this.scene.add
      .text(0, -260, title, {
        fontFamily: VISUAL_THEME.fonts.display,
        fontSize: '48px',
        color: result.success ? VISUAL_THEME.palette.mint : VISUAL_THEME.palette.coral,
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    const body = this.scene.add
      .text(0, -190, '', {
        fontFamily: VISUAL_THEME.fonts.body,
        fontSize: '22px',
        color: VISUAL_THEME.palette.warmCream,
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    const records = this.scene.add
      .text(0, -150, '', {
        fontFamily: VISUAL_THEME.fonts.body,
        fontSize: '20px',
        color: VISUAL_THEME.palette.safetyYellow,
        fontStyle: 'bold',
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
        .rectangle(x, y, 360, 140, can ? 0x2f6bff : 0x293149)
        .setStrokeStyle(4, rec === upgrade.id ? 0xffd447 : 0x4de2c5);
      const label = this.scene.add
        .text(x, y - 24, `${upgrade.displayName}  Lv ${levels[upgrade.id]}${maxed ? ' MAX' : ''}`, {
          fontFamily: VISUAL_THEME.fonts.body,
          fontSize: '22px',
          color: '#fff3d6',
          fontStyle: 'bold',
        })
        .setOrigin(0.5);
      const price = this.scene.add
        .text(x, y + 28, maxed ? 'MAX' : `${cost} COINS`, {
          fontFamily: VISUAL_THEME.fonts.mono,
          fontSize: '18px',
          color: '#fff3d6',
        })
        .setOrigin(0.5);
      const description = this.scene.add
        .text(x, y + 6, this.upgradeDescriptions[upgrade.id], {
          fontFamily: VISUAL_THEME.fonts.body,
          fontSize: '13px',
          color: '#fff3d6',
          wordWrap: { width: 320 },
          align: 'center',
        })
        .setOrigin(0.5);
      if (can) {
        card.setInteractive({ useHandCursor: true });
        card.setData('ui', true);
        card.on('pointerup', () => this.buy(upgrade.id));
      }
      this.root.add([card, label, description, price]);
      if (tutorial && rec === upgrade.id) {
        // Keep the recommendation inside its card.  Adding it before the
        // cards made the later rectangles paint over the badge and left a
        // clipped text fragment visible between cards on narrow viewports.
        const badge = this.scene.add
          .text(x, y - 54, COPY.upgrade, {
            fontFamily: VISUAL_THEME.fonts.body,
            fontSize: '18px',
            color: VISUAL_THEME.palette.safetyYellow,
            fontStyle: 'bold',
          })
          .setOrigin(0.5);
        this.root.add(badge);
      }
    });
    const again = this.scene.add.rectangle(0, 250, 280, 64, 0xffd447);
    const againText = this.scene.add
      .text(0, 250, COPY.runAgain, {
        fontFamily: VISUAL_THEME.fonts.display,
        fontSize: '24px',
        color: '#141b2d',
        fontStyle: 'bold',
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

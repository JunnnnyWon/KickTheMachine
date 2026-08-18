import Phaser from 'phaser';
import type { GameSession } from '../app/GameSession.ts';
import { TypedEventBus } from '../core/TypedEventBus.ts';
import { RoundStateMachine } from '../core/RoundStateMachine.ts';
import {
  CAMERA_FOLLOW_SCREEN_X,
  EXIT_X,
  GROUND_Y,
  HIT_STOP_MS,
  JUMP_VELOCITY,
  KICK_RESOLVE_MS,
  KICK_SHAKE_INTENSITY,
  KICK_SHAKE_MS,
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
  MACHINE_X,
  PLAYER_START_X,
  ROUND_INTRO_MS,
  RUN_INPUT_LOCK_MS,
  SETTLE_MAX_MS,
  SHUTTER_SHAKE_INTENSITY,
  SHUTTER_SHAKE_MS,
  SHUTTER_START_X,
  WORLD_WIDTH,
} from '../data/constants.ts';
import { TEXTURE_KEYS, UI_STRINGS } from '../data/strings.ts';
import { AudioJuiceSystem } from '../systems/AudioJuiceSystem.ts';
import { CollisionResolver } from '../systems/CollisionResolver.ts';
import { InputRouter, isJumpLocked } from '../systems/InputSystem.ts';
import { JumpModel } from '../systems/JumpModel.ts';
import { KickSystem } from '../systems/KickSystem.ts';
import { generateLayout, type RoundLayout } from '../systems/PatternSpawner.ts';
import { ScoreWeightSystem } from '../systems/ScoreWeightSystem.ts';
import { ShutterSystem } from '../systems/ShutterSystem.ts';
import { SpeedCache, bagCapacity } from '../systems/speed.ts';
import { TutorialSystem } from '../systems/TutorialSystem.ts';
import { settleRound, UpgradeSystem } from '../systems/UpgradeSystem.ts';
import { ChargeMeter } from '../ui/ChargeMeter.ts';
import { Hud } from '../ui/Hud.ts';
import { obstacleTextureKey, snackTextureKey } from '../ui/placeholderSpecs.ts';
import { PauseOverlay } from '../ui/PauseOverlay.ts';
import { ResultOverlay } from '../ui/ResultOverlay.ts';
import type { GameEventMap } from '../types/events.ts';
import type {
  EndReason,
  InputSource,
  ObstacleId,
  RoundState,
  SnackId,
  UpgradeId,
} from '../types/game.ts';
import { createPlayer } from '../entities/Player.ts';
import { createShutter } from '../entities/Shutter.ts';
import { createVendingMachine } from '../entities/VendingMachine.ts';
import { Pool } from '../utils/pool.ts';

interface Actor {
  sprite: Phaser.Physics.Arcade.Sprite;
  instanceId: string;
}

export class GameScene extends Phaser.Scene {
  private session!: GameSession;
  private readonly bus = new TypedEventBus<GameEventMap>();
  private sm!: RoundStateMachine;
  private readonly inputRouter = new InputRouter();
  private readonly kick = new KickSystem();
  private readonly jump = new JumpModel();
  private readonly speed = new SpeedCache();
  private readonly scores = new ScoreWeightSystem();
  private readonly hits = new CollisionResolver();
  private readonly shutter = new ShutterSystem();
  private readonly upgrades = new UpgradeSystem();
  private readonly audio = new AudioJuiceSystem();
  private tutorial = new TutorialSystem(false);
  private unsubscribers: Array<() => void> = [];
  private timers: Phaser.Time.TimerEvent[] = [];
  private player!: Phaser.Physics.Arcade.Sprite;
  private machine!: Phaser.GameObjects.Image;
  private shutterSprite!: Phaser.GameObjects.Image;
  private snackPool!: Pool<Phaser.Types.Physics.Arcade.SpriteWithDynamicBody>;
  private obstaclePool!: Pool<Phaser.Types.Physics.Arcade.SpriteWithDynamicBody>;
  private snackActors = new Map<Phaser.Physics.Arcade.Sprite, Actor>();
  private obstacleActors = new Map<Phaser.Physics.Arcade.Sprite, Actor>();
  private layout: RoundLayout | null = null;
  private runStartedAt: number | null = null;
  private hud!: Hud;
  private chargeMeter!: ChargeMeter;
  private resultUi!: ResultOverlay;
  private pauseUi!: PauseOverlay;
  private holdText!: Phaser.GameObjects.Text;
  private tutorialText!: Phaser.GameObjects.Text;
  private pauseBtn!: Phaser.GameObjects.Rectangle;
  private muteBtn!: Phaser.GameObjects.Rectangle;
  private heavyShown = false;
  private sensorsOn = false;
  private resumeArmed = false;

  constructor() {
    super('GameScene');
  }

  create(): void {
    const session = this.game.registry.get('session') as GameSession | undefined;
    if (!session) throw new Error('GameSession missing from registry');
    this.session = session;
    this.sm = new RoundStateMachine(this.bus, 'MENU', import.meta.env.PROD ? 'ignore' : 'throw');
    this.tutorial = new TutorialSystem(session.getSave().tutorial.completed);
    this.audio.setEnabled(session.getSettings().soundEnabled);
    this.buildWorld();
    this.bindOnce();
    this.installTestHooks();
    this.beginIntro();
  }

  listenerCount(): number {
    return this.bus.listenerCount();
  }

  getRoundState(): RoundState {
    return this.sm.getState();
  }

  override update(_time: number, delta: number): void {
    const state = this.sm.getState();
    const now = this.time.now;
    if (state === 'CHARGING') {
      const preview = this.kick.preview(now);
      this.chargeMeter.update(preview.normalized, preview.ratingPreview);
      this.bus.emit('CHARGE_UPDATED', preview);
      const auto = this.kick.autoReleaseIfNeeded(
        now,
        this.session.getSnapshot()?.upgrades.kick ?? 0,
      );
      if (auto) this.onKick(auto.elapsedMs);
    }
    if (state === 'RUN_ACTIVE' && this.player.body) {
      const body = this.player.body;
      const grounded = body.blocked.down || body.touching.down;
      if (this.jump.setGrounded(grounded, now)) this.doJump(now);
      this.player.setVelocityX(-this.speed.value);
      this.shutter.advance(delta, true);
      this.shutterSprite.x = this.shutter.positionX;
      this.scores.tickCombo(now);
      this.speed.setStumble(this.hits.stumbleMultiplier(now));
      const end = this.shutter.ending(this.player.x, EXIT_X);
      if (end) this.endRound(end);
      this.refreshHud();
      if (
        this.shutter.stage(this.player.x) === 'CRITICAL' &&
        !this.session.getSettings().reducedMotion
      ) {
        this.cameras.main.shake(SHUTTER_SHAKE_MS, SHUTTER_SHAKE_INTENSITY);
      }
    }
    const unlocked = !isJumpLocked(now, this.runStartedAt, RUN_INPUT_LOCK_MS);
    const tip = this.tutorial.text(state, now, unlocked);
    this.tutorialText.setText(tip ?? '');
    this.tutorialText.setVisible(Boolean(tip));
  }

  endRound(reason: EndReason): boolean {
    if (!this.sm.endRound(reason)) return false;
    this.sensorsOn = false;
    this.clearTimers();
    this.audio.stopLoops();
    const snap = this.session.getSnapshot();
    const kick = this.kick.result;
    const gap = this.shutter.gap(this.player.x);
    const result = settleRound({
      reason,
      seed: snap?.seed ?? 0,
      shift: snap?.shift ?? 1,
      kickRating: kick?.rating ?? 'WEAK',
      runTimeMs: this.shutter.elapsed,
      potentialValue: this.scores.potentialValue(),
      totalWeight: this.scores.totalWeight(),
      collectedCount: this.scores.records.length,
      rarityCounts: this.scores.rarityCounts(),
      obstacleHits: this.hits.hitCount,
      bagFullCount: this.scores.bagRejects,
      shutterGapAtEnd: gap,
      hasWonOnce: this.session.getSave().stats.hasWonOnce,
    });
    this.session.applyResult(result);
    this.bus.emit('ROUND_ENDED', result);
    this.player.setVelocity(0, 0);
    this.audio.play(result.success ? 'success' : 'fail_slam');
    this.queue(SETTLE_MAX_MS, () => {
      this.sm.enterResult();
      const save = this.session.getSave();
      const showUpgradeHint = this.tutorial.onResult();
      if (showUpgradeHint) this.session.markTutorialComplete();
      this.resultUi.show(result, save.upgrades, save.coins, showUpgradeHint);
    });
    return true;
  }

  startNextRound(): void {
    if (this.sm.getState() !== 'RESULT' && this.sm.getState() !== 'ROUND_SETTLE') {
      if (this.sm.getState() !== 'ROUND_INTRO') return;
    }
    if (this.sm.getState() === 'ROUND_SETTLE') this.sm.enterResult();
    this.resultUi.hide();
    this.sm.resetRound();
    this.beginIntro();
  }

  private bindOnce(): void {
    this.unsubscribers.push(this.bus.on('ROUND_STATE_CHANGED', ({ to }) => this.onState(to)));
    this.input.keyboard?.on('keydown-SPACE', (event: KeyboardEvent) => {
      if (event.repeat) return;
      this.handleDown('keyboard', 'key');
    });
    this.input.keyboard?.on('keyup-SPACE', () => this.handleUp('keyboard', 'key'));
    this.input.keyboard?.on('keydown-ENTER', (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (this.sm.getState() === 'RESULT') this.resultUi.forceAgain();
      else this.handleDown('keyboard', 'key');
    });
    this.input.keyboard?.on('keydown-R', () => {
      if (this.sm.getState() === 'RESULT') this.resultUi.forceAgain();
    });
    this.input.keyboard?.on('keydown-P', () => {
      if (this.sm.getState() === 'PAUSED') this.requestResume();
      else this.requestPause();
    });
    this.input.keyboard?.on('keydown-ESC', () => this.requestPause());
    this.input.keyboard?.on('keydown-M', () => this.toggleMute());
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.isUi(pointer)) return;
      this.handleDown(pointer.wasTouch ? 'touch' : 'mouse', pointer.id);
    });
    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      this.handleUp(pointer.wasTouch ? 'touch' : 'mouse', pointer.id);
    });
    this.input.on('pointercancel', (_pointer: Phaser.Input.Pointer) => {
      const up = this.inputRouter.cancel(this.time.now);
      if (up) this.onPrimaryUp(up.source, up.atMs);
    });
    const onBlur = (): void => this.requestPause();
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onBlur);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onBlur);
      this.shutdownBindings();
    });
  }

  private shutdownBindings(): void {
    this.clearTimers();
    for (const unsub of this.unsubscribers) unsub();
    this.unsubscribers = [];
    this.bus.removeAll();
    if (__KTM_ENABLE_TEST_HOOKS__) delete window.__KTM_TEST__;
  }

  private handleDown(source: InputSource, id: number | 'key'): void {
    const state = this.sm.getState();
    const atMs = this.time.now;
    this.audio.unlock();
    if (state === 'RESULT') return;
    const ev = this.inputRouter.down(source, atMs, id);
    if (!ev) return;
    if (state === 'READY') {
      if (this.kick.start(atMs)) {
        this.sm.transition('CHARGING');
        this.tutorial.onCharge(atMs);
        this.audio.setChargeLoop(true);
      }
      return;
    }
    if (state === 'RUN_ACTIVE') this.tryJump(atMs);
  }

  private handleUp(source: InputSource, id: number | 'key'): void {
    const ev = this.inputRouter.up(source, this.time.now, id);
    if (ev) this.onPrimaryUp(ev.source, ev.atMs);
  }

  private onPrimaryUp(_source: InputSource, atMs: number): void {
    if (this.sm.getState() !== 'CHARGING') return;
    const kickLevel = this.session.getSnapshot()?.upgrades.kick ?? 0;
    if (this.kick.release(atMs, kickLevel)) this.onKick(atMs);
  }

  private onKick(atMs: number): void {
    if (this.sm.getState() === 'CHARGING') this.sm.transition('KICK_RESOLVE');
    this.audio.setChargeLoop(false);
    const result = this.kick.result;
    if (!result) return;
    this.bus.emit('KICK_RESOLVED', {
      rating: result.rating,
      count: result.count,
      seed: this.session.getSnapshot()?.seed ?? 0,
    });
    if (result.rating === 'PERFECT') this.audio.play('perfect_ding', atMs);
    this.audio.play('kick_hit', atMs);
    const snap = this.session.getSnapshot();
    this.layout = generateLayout({
      seed: snap?.seed ?? 1,
      shift: snap?.shift ?? 1,
      luck: snap?.upgrades.luck ?? 0,
      count: result.count,
      firstRound: (snap?.roundIndex ?? 0) === 0,
      perfect: result.rating === 'PERFECT',
    });
    this.spawnLayout();
    if (!this.session.getSettings().reducedMotion) {
      this.cameras.main.shake(KICK_SHAKE_MS, KICK_SHAKE_INTENSITY);
      this.flash(HIT_STOP_MS);
    }
    this.queue(KICK_RESOLVE_MS, () => {
      if (this.sm.getState() === 'KICK_RESOLVE') this.sm.transition('RUN_ACTIVE');
    });
  }

  private tryJump(nowMs: number): void {
    if (isJumpLocked(nowMs, this.runStartedAt, RUN_INPUT_LOCK_MS)) return;
    if (this.jump.requestJump(nowMs)) this.doJump(nowMs);
  }

  private doJump(nowMs: number): void {
    this.player.setVelocityY(JUMP_VELOCITY);
    this.audio.play('jump', nowMs);
  }

  private onState(to: RoundState): void {
    this.holdText.setVisible(to === 'READY');
    this.chargeMeter.setVisible(to === 'CHARGING' || to === 'READY');
    if (to === 'READY') {
      this.cameras.main.stopFollow();
      this.cameras.main.centerOn(MACHINE_X - 160, LOGICAL_HEIGHT / 2);
      this.player.setVelocity(0, 0);
    }
    if (to === 'RUN_ACTIVE') {
      this.runStartedAt = this.time.now;
      this.sensorsOn = true;
      this.tutorial.onRun(this.time.now);
      this.cameras.main.startFollow(this.player, true, 1, 1);
      this.cameras.main.setFollowOffset(LOGICAL_WIDTH / 2 - CAMERA_FOLLOW_SCREEN_X, 0);
      this.audio.setAlarmLoop(true);
      for (const sprite of this.snackActors.keys()) {
        sprite.body && (sprite.body.enable = true);
      }
      for (const sprite of this.obstacleActors.keys()) {
        sprite.body && (sprite.body.enable = true);
      }
    }
    if (to === 'PAUSED') {
      this.physics.world.pause();
      this.audio.pauseLoops();
      this.shutter.setPaused(true);
    }
  }

  private beginIntro(): void {
    this.clearTimers();
    this.inputRouter.reset();
    this.kick.reset();
    this.jump.reset();
    this.hits.reset();
    this.upgrades.reset();
    this.snackPool.releaseAll();
    this.obstaclePool.releaseAll();
    this.snackActors.clear();
    this.obstacleActors.clear();
    this.layout = null;
    this.runStartedAt = null;
    this.heavyShown = false;
    this.sensorsOn = false;
    this.session.beginRound();
    const snap = this.session.getSnapshot();
    this.scores.reset(snap?.upgrades.bag ?? 0);
    this.speed.reset(snap?.upgrades.shoes ?? 0, snap?.upgrades.bag ?? 0);
    this.shutter.reset(SHUTTER_START_X, snap?.shift ?? 1);
    this.tutorial.reset(this.session.getSave().tutorial.completed);
    this.player.setPosition(PLAYER_START_X, GROUND_Y);
    this.player.setVelocity(0, 0);
    this.shutterSprite.x = SHUTTER_START_X;
    this.machine.setPosition(MACHINE_X, GROUND_Y);
    if (this.sm.getState() === 'MENU') this.sm.transition('ROUND_INTRO');
    this.queue(ROUND_INTRO_MS, () => {
      if (this.sm.getState() === 'ROUND_INTRO') this.sm.transition('READY');
    });
  }

  private spawnLayout(): void {
    if (!this.layout) return;
    for (const snack of this.layout.snacks) {
      const sprite = this.snackPool.acquire();
      sprite.setTexture(snackTextureKey(snack.snackId));
      sprite.setPosition(MACHINE_X, GROUND_Y - 80);
      sprite.setData('snackId', snack.snackId);
      sprite.setData('instanceId', snack.instanceId);
      if (sprite.body) sprite.body.enable = false;
      this.snackActors.set(sprite, { sprite, instanceId: snack.instanceId });
      this.tweens.add({
        targets: sprite,
        x: snack.worldX,
        y: snack.worldY,
        duration: this.session.getSettings().reducedMotion ? 1 : 500,
        delay: 150,
      });
    }
    for (const obstacle of this.layout.obstacles) {
      const sprite = this.obstaclePool.acquire();
      sprite.setTexture(obstacleTextureKey(obstacle.obstacleId));
      sprite.setPosition(obstacle.worldX, GROUND_Y);
      sprite.setOrigin(0.5, 1);
      sprite.setData('obstacleId', obstacle.obstacleId);
      sprite.setData('instanceId', obstacle.instanceId);
      if (sprite.body) sprite.body.enable = false;
      this.obstacleActors.set(sprite, { sprite, instanceId: obstacle.instanceId });
    }
  }

  private onSnack(
    _player: Phaser.Types.Physics.Arcade.GameObjectWithBody,
    obj: Phaser.Types.Physics.Arcade.GameObjectWithBody,
  ): void {
    if (!this.sensorsOn) return;
    const sprite = obj as Phaser.Physics.Arcade.Sprite;
    const instanceId = sprite.getData('instanceId') as string;
    const snackId = sprite.getData('snackId') as SnackId;
    const result = this.scores.collect({ instanceId, snackId, nowMs: this.time.now });
    if (result.result === 'ignored') return;
    if (result.result === 'bag-full') {
      this.hud.flash(UI_STRINGS.bagFull, this);
      this.tweens.add({ targets: sprite, x: sprite.x + 24, duration: 400, yoyo: true });
      return;
    }
    this.tutorial.onCollect(this.time.now);
    this.speed.setLoad(this.scores.totalWeight());
    const load =
      this.scores.totalWeight() / bagCapacity(this.session.getSnapshot()?.upgrades.bag ?? 0);
    if (load >= 0.85 && !this.heavyShown) {
      this.heavyShown = true;
      this.hud.flash(UI_STRINGS.heavy, this);
    }
    this.audio.play(
      result.record?.rarity === 'LEGENDARY'
        ? 'collect_legendary'
        : result.record?.rarity === 'EPIC'
          ? 'collect_epic'
          : result.record?.rarity === 'RARE'
            ? 'collect_rare'
            : 'collect_common',
      this.time.now,
    );
    this.snackPool.release(sprite as Phaser.Types.Physics.Arcade.SpriteWithDynamicBody);
    this.snackActors.delete(sprite);
    this.refreshHud();
  }

  private onObstacle(
    _player: Phaser.Types.Physics.Arcade.GameObjectWithBody,
    obj: Phaser.Types.Physics.Arcade.GameObjectWithBody,
  ): void {
    if (!this.sensorsOn) return;
    const sprite = obj as Phaser.Physics.Arcade.Sprite;
    const airborne = !(this.player.body?.blocked.down || this.player.body?.touching.down);
    const hit = this.hits.resolve({
      instanceId: sprite.getData('instanceId') as string,
      obstacleId: sprite.getData('obstacleId') as ObstacleId,
      nowMs: this.time.now,
      airborne,
      scores: this.scores,
    });
    if (!hit) return;
    this.speed.setLoad(this.scores.totalWeight());
    this.speed.setStumble(this.hits.stumbleMultiplier(this.time.now));
    this.audio.play('stumble', this.time.now);
    if (sprite.body) sprite.body.enable = false;
    sprite.setVisible(false);
    this.refreshHud();
  }

  private requestPause(): void {
    const state = this.sm.getState();
    if (state === 'RESULT' || state === 'ROUND_SETTLE' || state === 'PAUSED' || this.resumeArmed)
      return;
    if (state === 'CHARGING') this.kick.cancel();
    if (!this.sm.pause()) return;
    this.time.paused = true;
    this.tweens.pauseAll();
    this.physics.world.pause();
    this.audio.pauseLoops();
    this.shutter.setPaused(true);
    this.pauseUi.showPaused();
  }

  private requestResume(): void {
    if (this.sm.getState() !== 'PAUSED' || this.resumeArmed) return;
    this.resumeArmed = true;
    this.pauseUi.countdown(() => {
      this.resumeArmed = false;
      this.time.paused = false;
      this.tweens.resumeAll();
      this.sm.resume();
      this.physics.world.resume();
      this.audio.resumeLoops();
      this.shutter.setPaused(false);
      this.inputRouter.reset();
      this.jump.clearBuffers();
    });
  }

  private toggleMute(): void {
    const next = !this.session.getSettings().soundEnabled;
    this.session.setSettings({ soundEnabled: next });
    this.audio.setEnabled(next);
  }

  private isUi(pointer: Phaser.Input.Pointer): boolean {
    return this.input.hitTestPointer(pointer).some((obj) => obj.getData('ui') === true);
  }

  private refreshHud(): void {
    const save = this.session.getSave();
    const snap = this.session.getSnapshot();
    this.hud.update(
      {
        potential: this.scores.potentialValue(),
        weight: this.scores.totalWeight(),
        capacity: bagCapacity(snap?.upgrades.bag ?? 0),
        shift: snap?.shift ?? 1,
        best: save.stats.bestScore,
        combo: this.scores.comboStreak,
        gap: this.shutter.gap(this.player.x),
        stage: this.shutter.stage(this.player.x),
        bagFull: false,
        heavy: false,
      },
      this.player.x,
      this.player.y,
    );
  }

  private buildWorld(): void {
    this.cameras.main.setBackgroundColor(0x241c16);
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, LOGICAL_HEIGHT);
    this.add
      .tileSprite(0, 0, WORLD_WIDTH, LOGICAL_HEIGHT, TEXTURE_KEYS.bgFar)
      .setOrigin(0, 0)
      .setScrollFactor(0.15);
    this.add
      .tileSprite(0, 80, WORLD_WIDTH, LOGICAL_HEIGHT - 80, TEXTURE_KEYS.bgMid)
      .setOrigin(0, 0)
      .setScrollFactor(0.35);
    const ground = this.add.rectangle(WORLD_WIDTH / 2, GROUND_Y + 40, WORLD_WIDTH, 80, 0x3a2a1c);
    this.physics.add.existing(ground, true);
    this.machine = createVendingMachine(this);
    this.shutterSprite = createShutter(this);
    this.player = createPlayer(this);
    this.physics.add.collider(this.player, ground);
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, LOGICAL_HEIGHT);
    this.snackPool = new Pool(
      () => {
        const sprite = this.physics.add.sprite(-200, -200, snackTextureKey('gum_pack'));
        sprite.body?.setAllowGravity(false);
        this.physics.add.overlap(
          this.player,
          sprite,
          this.onSnack as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
          undefined,
          this,
        );
        return sprite;
      },
      24,
      (sprite) => {
        sprite.setActive(true).setVisible(true);
      },
      (sprite) => {
        sprite.setActive(false).setVisible(false);
        if (sprite.body) sprite.body.enable = false;
      },
    );
    this.obstaclePool = new Pool(
      () => {
        const sprite = this.physics.add.sprite(-200, -200, obstacleTextureKey('can'));
        sprite.body?.setAllowGravity(false);
        this.physics.add.overlap(
          this.player,
          sprite,
          this.onObstacle as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
          undefined,
          this,
        );
        return sprite;
      },
      16,
      (sprite) => sprite.setActive(true).setVisible(true),
      (sprite) => {
        sprite.setActive(false).setVisible(false);
        if (sprite.body) sprite.body.enable = false;
      },
    );
    this.hud = new Hud(this);
    this.chargeMeter = new ChargeMeter(this);
    this.resultUi = new ResultOverlay(
      this,
      (id) => this.buyUpgrade(id),
      () => this.startNextRound(),
    );
    this.pauseUi = new PauseOverlay(this);
    this.holdText = this.add
      .text(MACHINE_X - 160, 180, UI_STRINGS.hold, {
        fontFamily: 'Georgia, Times New Roman, serif',
        fontSize: '40px',
        color: '#f4f0e6',
      })
      .setOrigin(0.5)
      .setVisible(false);
    this.tutorialText = this.add
      .text(MACHINE_X - 160, 140, '', {
        fontFamily: 'Georgia, Times New Roman, serif',
        fontSize: '22px',
        color: '#f2c811',
      })
      .setOrigin(0.5);
    this.pauseBtn = this.add
      .rectangle(LOGICAL_WIDTH - 48, 48, 64, 64, 0xf4f0e6)
      .setScrollFactor(0)
      .setInteractive({ useHandCursor: true })
      .setData('ui', true);
    this.add
      .text(LOGICAL_WIDTH - 48, 48, 'P', { fontSize: '24px', color: '#111111' })
      .setOrigin(0.5)
      .setScrollFactor(0);
    this.muteBtn = this.add
      .rectangle(LOGICAL_WIDTH - 120, 48, 64, 64, 0xf4f0e6)
      .setScrollFactor(0)
      .setInteractive({ useHandCursor: true })
      .setData('ui', true);
    this.add
      .text(LOGICAL_WIDTH - 120, 48, 'M', { fontSize: '24px', color: '#111111' })
      .setOrigin(0.5)
      .setScrollFactor(0);
    this.pauseBtn.on('pointerup', () => {
      if (this.sm.getState() === 'PAUSED') this.requestResume();
      else this.requestPause();
    });
    this.muteBtn.on('pointerup', () => this.toggleMute());
  }

  private buyUpgrade(id: UpgradeId): boolean {
    const save = this.session.getSave();
    const bought = this.upgrades.buy(id, save.coins, save.upgrades);
    if (!bought) return false;
    this.session.applyPurchase(bought.coins, bought.levels);
    this.audio.play('ui_click');
    return true;
  }

  private flash(ms: number): void {
    const rect = this.add
      .rectangle(
        LOGICAL_WIDTH / 2,
        LOGICAL_HEIGHT / 2,
        LOGICAL_WIDTH,
        LOGICAL_HEIGHT,
        0xffffff,
        0.25,
      )
      .setScrollFactor(0);
    this.time.delayedCall(ms, () => rect.destroy());
  }

  private queue(delay: number, callback: () => void): void {
    this.timers.push(this.time.delayedCall(delay, callback));
  }

  private clearTimers(): void {
    for (const timer of this.timers) timer.remove(false);
    this.timers = [];
  }

  private installTestHooks(): void {
    if (__KTM_ENABLE_TEST_HOOKS__) {
      window.__KTM_TEST__ = {
        getSnapshot: () => ({
          state: this.sm.getState(),
          seed: this.session.getSnapshot()?.seed ?? 0,
          playerX: this.player.x,
          shutterGap: this.shutter.gap(this.player.x),
          weight: this.scores.totalWeight(),
          coins: this.session.getSave().coins,
        }),
        forceEnd: (reason) => {
          this.endRound(reason);
        },
        grantCoins: (amount) => {
          this.session.grantCoins(amount);
        },
        setSeed: (seed) => {
          this.session.setForcedSeed(seed);
        },
      };
    }
  }
}

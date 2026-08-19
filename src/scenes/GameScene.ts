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
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
  MACHINE_X,
  PARALLAX_FAR,
  PARALLAX_MID,
  PARALLAX_NEAR,
  PLAYER_START_X,
  ROUND_INTRO_MS,
  RUN_INPUT_LOCK_MS,
  SETTLE_MAX_MS,
  SHUTTER_SHAKE_INTENSITY,
  SHUTTER_SHAKE_MS,
  SHUTTER_START_X,
  WORLD_WIDTH,
} from '../data/constants.ts';
import { COPY } from '../config/copy.ts';
import { FRAME_KEYS, jumpFrameKey, obstacleTextureKey, snackTextureKey } from '../config/theme.ts';
import { AudioJuiceSystem } from '../systems/AudioJuiceSystem.ts';
import { CollisionResolver } from '../systems/CollisionResolver.ts';
import { InputRouter, isJumpLocked } from '../systems/InputSystem.ts';
import { JumpModel } from '../systems/JumpModel.ts';
import { KickSystem } from '../systems/KickSystem.ts';
import { generateLayout, type RoundLayout } from '../systems/PatternSpawner.ts';
import {
  applyOnboardingLayout,
  onboardingRunIndex,
  shutterSpeedScale,
} from '../systems/Onboarding.ts';
import { ScoreWeightSystem } from '../systems/ScoreWeightSystem.ts';
import { ShutterSystem, type WarnBand } from '../systems/ShutterSystem.ts';
import { SpeedCache, bagCapacity } from '../systems/speed.ts';
import { TutorialSystem } from '../systems/TutorialSystem.ts';
import { VfxSystem } from '../systems/VfxSystem.ts';
import { settleRound, UpgradeSystem } from '../systems/UpgradeSystem.ts';
import { ChargeMeter } from '../ui/ChargeMeter.ts';
import { Hud } from '../ui/Hud.ts';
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
import { createPlayer, syncPlayerAnim } from '../entities/Player.ts';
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
  private muteIcon!: Phaser.GameObjects.Image;
  private exitSprite!: Phaser.GameObjects.Image;
  private bgNear!: Phaser.GameObjects.TileSprite;
  private vfx!: VfxSystem;
  private lastWarn: WarnBand | null = null;
  private lastSuccess = false;
  private heavyShown = false;
  private sensorsOn = false;
  private resumeArmed = false;
  private spaceKey: Phaser.Input.Keyboard.Key | undefined;
  private flashOverlay: Phaser.GameObjects.Rectangle | undefined;

  constructor() {
    super('GameScene');
  }

  create(): void {
    const session = this.game.registry.get('session') as GameSession | undefined;
    if (!session) throw new Error('GameSession missing from registry');
    this.session = session;
    this.sm = new RoundStateMachine(this.bus, 'MENU', import.meta.env.PROD ? 'ignore' : 'throw');
    this.tutorial = new TutorialSystem(session.getSave().tutorial.completed);
    this.audio.attach(this);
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
      this.audio.setChargeLoop(true, 0.92 + preview.normalized * 0.35);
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
      const warn = this.shutter.displayWarn(this.player.x, now);
      this.refreshHud(warn);
      if (warn === 'WARNING' && this.lastWarn !== 'WARNING') this.tutorial.onWarning(now);
      const rank: Record<WarnBand, number> = { SAFE: 0, NOTICE: 1, WARNING: 2, DANGER: 3 };
      if (this.lastWarn && rank[warn] > rank[this.lastWarn]) {
        this.audio.play('shutter_pulse', now);
      }
      this.lastWarn = warn;
      this.vfx.setWarning(warn, now, this.session.getSettings().reducedMotion);
      const stage = this.shutter.stage(this.player.x);
      const shutterFrame =
        stage === 'CAPTURE'
          ? FRAME_KEYS.shutterCatch
          : warn === 'DANGER'
            ? FRAME_KEYS.shutterDanger
            : warn === 'WARNING'
              ? FRAME_KEYS.shutterWarning
              : FRAME_KEYS.shutterFar;
      this.shutterSprite.setFrame(shutterFrame);
      this.audio.setAlarmLoop(true, warn === 'DANGER' ? 1.15 : 1);
      this.syncAnim(state);
      if (
        this.shutter.stage(this.player.x) === 'CRITICAL' &&
        !this.session.getSettings().reducedMotion
      ) {
        this.cameras.main.shake(SHUTTER_SHAKE_MS, SHUTTER_SHAKE_INTENSITY);
      }
    }
    const unlocked = !isJumpLocked(now, this.runStartedAt, RUN_INPUT_LOCK_MS);
    const preview = state === 'CHARGING' ? this.kick.preview(now) : undefined;
    const tip = this.tutorial.text(state, now, unlocked, preview?.ratingPreview);
    this.tutorialText.setText(tip ?? '');
    this.tutorialText.setVisible(Boolean(tip));
    this.syncAnim(state);
  }

  endRound(reason: EndReason): boolean {
    if (!this.sm.endRound(reason)) return false;
    this.sensorsOn = false;
    this.clearTimers();
    this.audio.stopLoops();
    const snap = this.session.getSnapshot();
    const kick = this.kick.result;
    const gap = this.shutter.gap(this.player.x);
    const prevBest = this.session.getSave().stats.bestScore;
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
    this.lastSuccess = result.success;
    this.session.applyResult(result);
    this.bus.emit('ROUND_ENDED', result);
    if (result.success) this.exitSprite.setFrame(FRAME_KEYS.exitSuccess);
    this.player.setVelocity(0, 0);
    this.audio.play(result.success ? 'success' : 'fail_slam');
    this.queue(SETTLE_MAX_MS, () => {
      this.sm.enterResult();
      const save = this.session.getSave();
      const showUpgradeHint = this.tutorial.onResult();
      if (showUpgradeHint) this.session.markTutorialComplete();
      this.resultUi.show(
        result,
        save.upgrades,
        save.coins,
        showUpgradeHint,
        prevBest,
        save.stats.wins,
      );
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
    this.spaceKey = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.input.keyboard?.on('keyup-SPACE', () => this.handleUp('keyboard', 'key'));
    this.input.keyboard?.on('keydown-ENTER', (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (this.sm.getState() === 'RESULT') this.resultUi.consumePrimary();
      else this.handleDown('keyboard', 'key');
    });
    this.input.keyboard?.on('keydown-R', () => {
      if (this.sm.getState() === 'RESULT') this.resultUi.consumePrimary();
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
    if (state === 'RESULT') {
      this.resultUi.consumePrimary();
      return;
    }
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
    if (result.rating === 'PERFECT') {
      this.audio.play('perfect_ding', atMs);
      this.vfx.burst(
        'ring',
        this.machine.x,
        this.machine.y - 120,
        this.session.getSettings().reducedMotion,
        160,
      );
    }
    this.audio.play('kick_hit', atMs);
    this.vfx.burst('dust', this.machine.x, GROUND_Y, this.session.getSettings().reducedMotion, 180);
    const snap = this.session.getSnapshot();
    const lifetime = this.session.getSave().stats.runs;
    const onboard = onboardingRunIndex(lifetime);
    this.layout = generateLayout({
      seed: snap?.seed ?? 1,
      shift: snap?.shift ?? 1,
      luck: snap?.upgrades.luck ?? 0,
      count: result.count,
      firstRound: lifetime === 0,
      perfect: result.rating === 'PERFECT',
    });
    if (onboard !== null) applyOnboardingLayout(this.layout, onboard);
    this.machine.setFrame(FRAME_KEYS.machineImpact);
    this.queue(150, () => {
      if (this.sm.getState() === 'KICK_RESOLVE') this.machine.setFrame(FRAME_KEYS.machineDamaged);
    });
    this.queue(650, () => {
      const state = this.sm.getState();
      if (state === 'KICK_RESOLVE' || state === 'RUN_ACTIVE') {
        this.machine.setFrame(FRAME_KEYS.machineEmpty);
      }
    });
    this.spawnLayout();
    if (!this.session.getSettings().reducedMotion) {
      const perfect = result.rating === 'PERFECT';
      this.cameras.main.shake(perfect ? 160 : 120, perfect ? 0.014 : 0.008);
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
    this.player.setScale(1, 0.88);
    this.tweens.add({ targets: this.player, scaleY: 1, duration: 80 });
  }

  private onState(to: RoundState): void {
    this.holdText.setVisible(to === 'READY');
    this.chargeMeter.setVisible(to === 'CHARGING' || to === 'READY');
    if (to === 'READY') {
      this.cameras.main.stopFollow();
      this.cameras.main.centerOn(MACHINE_X - 160, LOGICAL_HEIGHT / 2);
      this.player.setVelocity(0, 0);
      this.time.delayedCall(0, () => {
        if (this.sm.getState() !== 'READY') return;
        if (this.spaceKey?.isDown) this.handleDown('keyboard', 'key');
      });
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
    this.lastSuccess = false;
    this.sensorsOn = false;
    this.session.beginRound();
    const snap = this.session.getSnapshot();
    this.scores.reset(
      snap?.upgrades.bag ?? 0,
      onboardingRunIndex(this.session.getSave().stats.runs) === 0,
    );
    this.speed.reset(snap?.upgrades.shoes ?? 0, snap?.upgrades.bag ?? 0);
    this.shutter.reset(
      SHUTTER_START_X,
      snap?.shift ?? 1,
      shutterSpeedScale(onboardingRunIndex(this.session.getSave().stats.runs)),
    );
    this.tutorial.reset(this.session.getSave().tutorial.completed);
    this.lastWarn = null;
    this.vfx.releaseAll();
    this.player.setPosition(PLAYER_START_X, GROUND_Y);
    this.player.setVelocity(0, 0);
    this.player.setFlipX(true);
    this.shutterSprite.x = SHUTTER_START_X;
    this.shutterSprite.setFrame(FRAME_KEYS.shutterFar);
    this.machine.setPosition(MACHINE_X, GROUND_Y);
    this.machine.setFrame(FRAME_KEYS.machineIdle);
    this.exitSprite.setFrame(FRAME_KEYS.exitIdle);
    if (this.sm.getState() === 'MENU') this.sm.transition('ROUND_INTRO');
    this.queue(ROUND_INTRO_MS, () => {
      if (this.sm.getState() === 'ROUND_INTRO') this.sm.transition('READY');
    });
  }

  private spawnLayout(): void {
    if (!this.layout) return;
    for (const snack of this.layout.snacks) {
      const sprite = this.snackPool.acquire();
      sprite.setTexture('world-atlas', snackTextureKey(snack.snackId));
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
      sprite.setTexture('world-atlas', obstacleTextureKey(obstacle.obstacleId));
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
      this.hud.flash(COPY.bagFull, this);
      this.tweens.add({ targets: sprite, x: sprite.x + 24, duration: 400, yoyo: true });
      return;
    }
    this.tutorial.onCollect(this.time.now);
    this.speed.setLoad(this.scores.totalWeight());
    const load =
      this.scores.totalWeight() / bagCapacity(this.session.getSnapshot()?.upgrades.bag ?? 0);
    if (load >= 0.85 && !this.heavyShown) {
      this.heavyShown = true;
      this.hud.flash(COPY.heavy, this);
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
    this.vfx.burst(
      result.record?.rarity === 'LEGENDARY'
        ? 'crown'
        : result.record?.rarity === 'EPIC'
          ? 'star'
          : result.record?.rarity === 'RARE'
            ? 'ring'
            : 'spark',
      sprite.x,
      sprite.y,
      this.session.getSettings().reducedMotion,
      result.record?.rarity === 'COMMON' ? 100 : 240,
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
    sprite.setFrame(obstacleTextureKey(sprite.getData('obstacleId') as ObstacleId, true));
    this.player.setTint(0xef4444);
    this.time.delayedCall(this.session.getSettings().reducedMotion ? 120 : 180, () =>
      this.player.clearTint(),
    );
    this.vfx.burst('dust', sprite.x, sprite.y, this.session.getSettings().reducedMotion, 180);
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
    this.muteIcon.setFrame(next ? FRAME_KEYS.uiSoundOn : FRAME_KEYS.uiSoundOff);
  }

  private isUi(pointer: Phaser.Input.Pointer): boolean {
    return this.input.hitTestPointer(pointer).some((obj) => obj.getData('ui') === true);
  }

  private refreshHud(warn?: WarnBand): void {
    const snap = this.session.getSnapshot();
    this.hud.update(
      {
        potential: this.scores.potentialValue(),
        weight: this.scores.totalWeight(),
        capacity: bagCapacity(snap?.upgrades.bag ?? 0),
        shift: snap?.shift ?? 1,
        combo: this.scores.comboStreak,
        gap: this.shutter.gap(this.player.x),
        warn: warn ?? this.shutter.displayWarn(this.player.x, this.time.now),
      },
      this.player.x,
      this.player.y,
    );
  }

  private buildWorld(): void {
    this.cameras.main.setBackgroundColor(0x17365d);
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, LOGICAL_HEIGHT);
    const reduced = this.session.getSettings().reducedMotion;
    this.add
      .tileSprite(0, 0, WORLD_WIDTH, LOGICAL_HEIGHT, 'bg-far')
      .setOrigin(0, 0)
      .setScrollFactor(PARALLAX_FAR)
      .setDepth(0);
    this.add
      .tileSprite(0, 80, WORLD_WIDTH, LOGICAL_HEIGHT - 80, 'bg-mid')
      .setOrigin(0, 0)
      .setScrollFactor(PARALLAX_MID)
      .setDepth(0);
    this.bgNear = this.add
      .tileSprite(0, 0, WORLD_WIDTH, LOGICAL_HEIGHT, 'bg-near')
      .setOrigin(0, 0)
      .setScrollFactor(reduced ? PARALLAX_NEAR * 0.5 : PARALLAX_NEAR)
      .setDepth(1);
    const ground = this.add.rectangle(WORLD_WIDTH / 2, GROUND_Y + 40, WORLD_WIDTH, 80, 0x3d2c22);
    ground.setDepth(2);
    this.physics.add.existing(ground, true);
    this.exitSprite = this.add
      .image(EXIT_X, GROUND_Y, 'world-atlas', FRAME_KEYS.exitIdle)
      .setOrigin(0.5, 1)
      .setDepth(4);
    this.machine = createVendingMachine(this).setDepth(5);
    this.shutterSprite = createShutter(this).setDepth(8);
    this.player = createPlayer(this);
    this.player.setDepth(6);
    this.player.setFlipX(true);
    this.physics.add.collider(this.player, ground);
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, LOGICAL_HEIGHT);
    this.snackPool = new Pool(
      () => {
        const sprite = this.physics.add.sprite(
          -200,
          -200,
          'world-atlas',
          snackTextureKey('gum_pack'),
        );
        sprite.body?.setAllowGravity(false);
        sprite.setDepth(5);
        sprite.setOrigin(0.5, 0.5);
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
        const sprite = this.physics.add.sprite(
          -200,
          -200,
          'world-atlas',
          obstacleTextureKey('can'),
        );
        sprite.body?.setAllowGravity(false);
        sprite.setDepth(5);
        sprite.setOrigin(0.5, 1);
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
    this.vfx = new VfxSystem(this);
    this.holdText = this.add
      .text(MACHINE_X - 160, 180, COPY.hold, {
        fontFamily: 'Georgia, Times New Roman, serif',
        fontSize: '40px',
        color: '#f4f0e6',
      })
      .setOrigin(0.5)
      .setVisible(false)
      .setDepth(10);
    this.tutorialText = this.add
      .text(MACHINE_X - 160, 140, '', {
        fontFamily: 'Georgia, Times New Roman, serif',
        fontSize: '22px',
        color: '#f2c811',
      })
      .setOrigin(0.5)
      .setDepth(10);
    this.pauseBtn = this.add
      .rectangle(LOGICAL_WIDTH - 48, 48, 64, 64, 0xf4f0e6)
      .setScrollFactor(0)
      .setInteractive({ useHandCursor: true })
      .setData('ui', true)
      .setDepth(20);
    this.add
      .image(LOGICAL_WIDTH - 48, 48, 'ui-atlas', FRAME_KEYS.uiPause)
      .setDisplaySize(40, 40)
      .setScrollFactor(0)
      .setDepth(21);
    this.muteBtn = this.add
      .rectangle(LOGICAL_WIDTH - 120, 48, 64, 64, 0xf4f0e6)
      .setScrollFactor(0)
      .setInteractive({ useHandCursor: true })
      .setData('ui', true)
      .setDepth(20);
    this.muteIcon = this.add
      .image(
        LOGICAL_WIDTH - 120,
        48,
        'ui-atlas',
        this.session.getSettings().soundEnabled ? FRAME_KEYS.uiSoundOn : FRAME_KEYS.uiSoundOff,
      )
      .setDisplaySize(40, 40)
      .setScrollFactor(0)
      .setDepth(21);
    this.pauseBtn.on('pointerup', () => {
      if (this.sm.getState() === 'PAUSED') this.requestResume();
      else this.requestPause();
    });
    this.muteBtn.on('pointerup', () => this.toggleMute());
  }

  private syncAnim(state: RoundState): void {
    const airborne = !(this.player.body?.blocked.down || this.player.body?.touching.down);
    const faceRight =
      state === 'READY' ||
      state === 'CHARGING' ||
      state === 'KICK_RESOLVE' ||
      state === 'ROUND_INTRO';
    this.player.setFlipX(faceRight);
    if (state === 'CHARGING') {
      syncPlayerAnim(this.player, 'player:charge');
      this.machine.setFrame(FRAME_KEYS.machineCharging);
      return;
    }
    if (state === 'KICK_RESOLVE') {
      syncPlayerAnim(this.player, 'player:kick');
      return;
    }
    if (state === 'RUN_ACTIVE') {
      if (this.hits.stumbleMultiplier(this.time.now) < 1 && !airborne) {
        syncPlayerAnim(this.player, 'player:stumble');
        return;
      }
      if (airborne && this.player.body) {
        this.player.anims.stop();
        this.player.setFrame(jumpFrameKey(this.player.body.velocity.y));
        return;
      }
      syncPlayerAnim(this.player, 'player:run');
      return;
    }
    if (state === 'RESULT' || state === 'ROUND_SETTLE') {
      syncPlayerAnim(this.player, this.lastSuccess ? 'player:win' : 'player:caught');
      return;
    }
    syncPlayerAnim(this.player, 'player:idle');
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
    this.flashOverlay?.destroy();
    this.flashOverlay = this.add
      .rectangle(
        LOGICAL_WIDTH / 2,
        LOGICAL_HEIGHT / 2,
        LOGICAL_WIDTH,
        LOGICAL_HEIGHT,
        0xffffff,
        0.25,
      )
      .setScrollFactor(0)
      .setDepth(40);
    this.time.delayedCall(ms, () => {
      this.flashOverlay?.destroy();
      this.flashOverlay = undefined;
    });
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
          soundEnabled: this.session.getSettings().soundEnabled,
          listeners: this.listenerCount(),
          snackActive: this.snackPool.activeCount,
          snackTotal: this.snackPool.totalCount,
          obstacleActive: this.obstaclePool.activeCount,
          obstacleTotal: this.obstaclePool.totalCount,
          timers: this.timers.length,
          fps: this.game.loop.actualFps,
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
        setReducedMotion: (enabled) => {
          this.session.setSettings({ reducedMotion: enabled });
          this.bgNear.setScrollFactor(enabled ? PARALLAX_NEAR * 0.5 : PARALLAX_NEAR);
        },
        freezeVisual: () => {
          this.cameras.main.resetFX();
          this.flashOverlay?.destroy();
          this.flashOverlay = undefined;
          const state = this.sm.getState();
          if (state === 'KICK_RESOLVE') {
            this.tweens.killAll();
            this.vfx.releaseAll();
            this.player.anims.stop();
            this.player.setFrame('player:kick:3');
            this.player.setFlipX(true);
            this.machine.setFrame(FRAME_KEYS.machineImpact);
            this.holdText.setVisible(false);
            this.tutorialText.setVisible(false);
            this.cameras.main.stopFollow();
            this.cameras.main.centerOn(MACHINE_X - 160, LOGICAL_HEIGHT / 2);
          }
          this.physics.world.pause();
          this.anims.pauseAll();
          this.tweens.pauseAll();
          this.sys.pause();
        },
      };
    }
  }
}

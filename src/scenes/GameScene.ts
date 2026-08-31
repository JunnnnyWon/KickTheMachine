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
  OVERHEAD_OBSTACLE_CLEARANCE,
  PARALLAX_FAR,
  PARALLAX_MID,
  PARALLAX_NEAR,
  PLAYER_DASH_COOLDOWN_MS,
  PLAYER_DASH_MS,
  PLAYER_DASH_SPEED_MULTIPLIER,
  PLAYER_FOOT_LINE,
  PLAYER_FOOT_PADDING,
  PLAYER_SLIDE_BODY_HEIGHT,
  PLAYER_SPRITE_WIDTH,
  PLAYER_STAND_BODY_HEIGHT,
  PLAYER_STAND_BODY_WIDTH,
  PLAYER_START_X,
  RUN_INPUT_LOCK_MS,
  SETTLE_MAX_MS,
  SHUTTER_SHAKE_INTENSITY,
  SHUTTER_SHAKE_MS,
  SHUTTER_START_X,
  WORLD_WIDTH,
} from '../data/constants.ts';
import { COPY } from '../config/copy.ts';
import {
  FRAME_KEYS,
  VISUAL_THEME,
  jumpFrameKey,
  obstacleTextureKey,
  snackTextureKey,
} from '../config/theme.ts';
import { AudioJuiceSystem } from '../systems/AudioJuiceSystem.ts';
import { CollisionResolver } from '../systems/CollisionResolver.ts';
import { judgeObstacleCrossing } from '../systems/ObstacleJudge.ts';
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
import { OBSTACLE_BY_ID } from '../data/obstacles.ts';
import { createPlayer, syncPlayerAnim } from '../entities/Player.ts';
import { createExitGate } from '../entities/ExitGate.ts';
import { createShutter } from '../entities/Shutter.ts';
import { createVendingMachine } from '../entities/VendingMachine.ts';
import { Pool } from '../utils/pool.ts';

interface Actor {
  sprite: Phaser.Physics.Arcade.Sprite;
  instanceId: string;
}

function drawObstacleDebug(
  graphics: Phaser.GameObjects.Graphics | undefined,
  actors: ReadonlyMap<Phaser.Physics.Arcade.Sprite, Actor>,
): void {
  if (!graphics) return;
  graphics.clear();
  for (const sprite of actors.keys()) {
    if (!sprite.active) continue;
    const definition = OBSTACLE_BY_ID[sprite.getData('obstacleId') as ObstacleId];
    if (!definition) continue;
    graphics.lineStyle(2, 0xff5a5f, 0.8);
    graphics.strokeRect(
      sprite.x - definition.sensorWidth / 2,
      GROUND_Y - definition.sensorHeight,
      definition.sensorWidth,
      definition.sensorHeight,
    );
    graphics.lineStyle(3, 0xffd447, 1);
    graphics.lineBetween(sprite.x, GROUND_Y - definition.sensorHeight - 18, sprite.x, GROUND_Y + 8);
  }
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
  private playerCrouch!: Phaser.GameObjects.Sprite;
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
  private previousPlayerX = PLAYER_START_X;
  private previousPlayerFootY = GROUND_Y;
  private readonly judgedObstacleIds = new Set<string>();
  private dashUntil = 0;
  private dashCooldownUntil = 0;
  private sliding = false;
  private selectedRound: 1 | 2 | 3 | 4 | 5 = 1;
  // Diagnostics are declared without runtime class fields so production
  // builds can erase the test-only branch entirely.
  declare private lastObstacleOutcome: 'PENDING' | 'AVOIDED' | 'HIT';
  declare private transitionLog: Array<{ from: RoundState; to: RoundState; atMs: number }>;
  declare private obstacleDebug?: Phaser.GameObjects.Graphics;

  constructor() {
    super('GameScene');
  }

  create(data?: { round?: number }): void {
    const round = data?.round;
    this.selectedRound =
      round === 1 || round === 2 || round === 3 || round === 4 || round === 5 ? round : 1;
    const session = this.game.registry.get('session') as GameSession | undefined;
    if (!session) throw new Error('GameSession missing from registry');
    this.session = session;
    this.sm = new RoundStateMachine(this.bus, 'MENU', import.meta.env.PROD ? 'ignore' : 'throw');
    this.tutorial = new TutorialSystem(session.getSave().tutorial.completed);
    this.audio.attach(this);
    this.audio.setEnabled(session.getSettings().soundEnabled);
    this.buildWorld();
    this.bindOnce();
    if (__KTM_ENABLE_TEST_HOOKS__) {
      this.lastObstacleOutcome = 'PENDING';
      this.transitionLog = [];
    }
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
      this.syncCrouchVisibility();
      this.updateCrouchVisuals();
      if (this.dashUntil > now) {
        this.player.setVelocityX(-this.speed.value * PLAYER_DASH_SPEED_MULTIPLIER);
      }
      if (this.sliding) body.velocity.y = 0;
      this.judgeObstacles();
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
    this.exitSprite.setFrame(result.success ? FRAME_KEYS.exitSuccess : FRAME_KEYS.exitIdle);
    this.exitSprite.setVisible(result.success);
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
    const nextRound = Math.min(5, this.selectedRound + 1) as 1 | 2 | 3 | 4 | 5;
    this.scene.start('RoundSelectScene', { round: nextRound, unlockedRound: nextRound });
  }

  private bindOnce(): void {
    this.unsubscribers.push(
      this.bus.on('ROUND_STATE_CHANGED', ({ from, to }) => {
        if (__KTM_ENABLE_TEST_HOOKS__) {
          this.transitionLog.push({ from, to, atMs: this.time.now });
          if (this.transitionLog.length > 64) this.transitionLog.shift();
        }
        this.onState(to);
      }),
    );
    this.input.keyboard?.on('keydown-SPACE', (event: KeyboardEvent) => {
      if (event.repeat) return;
      this.handleDown('keyboard', 'key');
    });
    this.spaceKey = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.input.keyboard?.on('keyup-SPACE', () => this.handleUp('keyboard', 'key'));
    this.input.keyboard?.on('keydown-DOWN', () => this.setSliding(true));
    this.input.keyboard?.on('keyup-DOWN', () => this.setSliding(false));
    this.input.keyboard?.on('keydown-S', () => this.setSliding(true));
    this.input.keyboard?.on('keyup-S', () => this.setSliding(false));
    this.input.keyboard?.on('keydown-A', (event: KeyboardEvent) => {
      if (!event.repeat) this.dropSnack();
    });
    this.input.keyboard?.on('keydown-D', (event: KeyboardEvent) => {
      if (!event.repeat) this.tryDash();
    });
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
      this.events.off(Phaser.Scenes.Events.POST_UPDATE, this.updateCrouchVisuals, this);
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
      round: this.selectedRound,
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

  private setSliding(active: boolean): void {
    if (this.sm.getState() !== 'RUN_ACTIVE' || active === this.sliding) return;
    if (active && !(this.player.body?.blocked.down || this.player.body?.touching.down)) return;
    this.sliding = active;
    const body = this.player.body;
    if (!body) return;
    body.setSize(
      PLAYER_STAND_BODY_WIDTH,
      active ? PLAYER_SLIDE_BODY_HEIGHT : PLAYER_STAND_BODY_HEIGHT,
    );
    body.setOffset(
      (PLAYER_SPRITE_WIDTH - PLAYER_STAND_BODY_WIDTH) / 2,
      PLAYER_FOOT_LINE - (active ? PLAYER_SLIDE_BODY_HEIGHT : PLAYER_STAND_BODY_HEIGHT),
    );
    body.updateFromGameObject();
    this.player.setVelocityY(0);
    this.tweens.killTweensOf(this.player);
    this.tweens.killTweensOf(this.playerCrouch);
    this.syncCrouchVisibility();
    this.player.setScale(1, 1);
    this.playerCrouch.setScale(1, 1);
    if (active) {
      this.updateCrouchVisuals();
      this.tweens.add({
        targets: this.playerCrouch,
        scaleX: 1,
        scaleY: 1,
        duration: 120,
        ease: 'Quad.easeOut',
      });
    }
  }

  private syncCrouchVisibility(): void {
    const crouching = this.sliding;
    this.player
      .setVisible(!crouching)
      .setAlpha(crouching ? 0 : 1)
      .setDepth(crouching ? -1 : VISUAL_THEME.depth.player);
    this.playerCrouch
      .setVisible(crouching)
      .setAlpha(crouching ? 1 : 0)
      .setDepth(crouching ? VISUAL_THEME.depth.player + 1 : -1);
  }

  private updateCrouchVisuals(): void {
    if (!this.sliding) return;
    this.playerCrouch.setPosition(this.player.x, GROUND_Y + 1);
    this.playerCrouch.setFrame(this.player.frame.name);
  }

  private tryDash(): void {
    const now = this.time.now;
    if (this.sm.getState() !== 'RUN_ACTIVE' || now < this.dashCooldownUntil) return;
    this.dashUntil = now + PLAYER_DASH_MS;
    this.dashCooldownUntil = now + PLAYER_DASH_COOLDOWN_MS;
    this.audio.play('jump', now);
    this.player.setTint(0xffd447);
    this.hud.flash(COPY.dashReady, this);
    this.time.delayedCall(PLAYER_DASH_MS, () => this.player.clearTint());
  }

  private dropSnack(): void {
    if (this.sm.getState() !== 'RUN_ACTIVE') return;
    const dropped = this.scores.dropLast(1);
    if (!dropped.length) return;
    this.speed.setLoad(this.scores.totalWeight());
    this.hud.flash(COPY.dropped, this);
    this.vfx.burst(
      'dust',
      this.player.x - 30,
      this.player.y - 24,
      this.session.getSettings().reducedMotion,
      100,
    );
    this.refreshHud();
  }

  private doJump(nowMs: number): void {
    this.player.setVelocityY(JUMP_VELOCITY);
    this.audio.play('jump', nowMs);
    this.player.setScale(1, 0.88);
    this.tweens.add({ targets: this.player, scaleY: 1, duration: 80 });
  }

  private onState(to: RoundState): void {
    this.chargeMeter.setVisible(to === 'CHARGING' || to === 'READY');
    if (to === 'READY') {
      this.cameras.main.stopFollow();
      this.cameras.main.centerOn((PLAYER_START_X + MACHINE_X) / 2, LOGICAL_HEIGHT / 2);
      this.player.setVelocity(0, 0);
      this.time.delayedCall(0, () => {
        if (this.sm.getState() !== 'READY') return;
        if (this.spaceKey?.isDown) this.handleDown('keyboard', 'key');
      });
    }
    if (to === 'RUN_ACTIVE') {
      this.runStartedAt = this.time.now;
      this.previousPlayerX = this.player.x;
      this.previousPlayerFootY = this.playerFootY();
      this.judgedObstacleIds.clear();
      if (__KTM_ENABLE_TEST_HOOKS__) this.lastObstacleOutcome = 'PENDING';
      this.sensorsOn = true;
      this.exitSprite.setFrame(FRAME_KEYS.exitIdle);
      this.exitSprite.setVisible(true);
      this.tutorial.onRun(this.time.now);
      this.cameras.main.startFollow(this.player, true, 1, 1);
      this.cameras.main.setFollowOffset(LOGICAL_WIDTH / 2 - CAMERA_FOLLOW_SCREEN_X, 0);
      this.audio.setAlarmLoop(true);
      for (const sprite of this.snackActors.keys()) {
        sprite.body && (sprite.body.enable = true);
      }
      for (const sprite of this.obstacleActors.keys()) {
        // Obstacle bodies stay disabled.  A wide Arcade AABB reports a hit
        // before/after the authored centre line; judgeObstacles() performs
        // the single deterministic crossing sample instead.
        if (sprite.body) sprite.body.enable = false;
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
    this.judgedObstacleIds.clear();
    this.previousPlayerX = PLAYER_START_X;
    this.previousPlayerFootY = GROUND_Y;
    if (__KTM_ENABLE_TEST_HOOKS__) this.lastObstacleOutcome = 'PENDING';
    this.layout = null;
    this.runStartedAt = null;
    this.heavyShown = false;
    this.lastSuccess = false;
    this.dashUntil = 0;
    this.dashCooldownUntil = 0;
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
    this.player.setPosition(PLAYER_START_X, GROUND_Y + PLAYER_FOOT_PADDING);
    this.player.setVelocity(0, 0);
    this.player.setFlipX(true);
    this.setSliding(false);
    this.shutterSprite.x = SHUTTER_START_X;
    this.shutterSprite.setFrame(FRAME_KEYS.shutterFar);
    this.machine.setPosition(MACHINE_X, GROUND_Y);
    this.machine.setFrame(FRAME_KEYS.machineIdle);
    this.exitSprite.setFrame(FRAME_KEYS.exitIdle);
    this.exitSprite.setVisible(false);
    this.cameras.main.stopFollow();
    this.cameras.main.centerOn((PLAYER_START_X + MACHINE_X) / 2, LOGICAL_HEIGHT / 2);
    if (this.sm.getState() === 'MENU') {
      this.sm.transition('ROUND_INTRO');
      this.sm.transition('READY');
    }
  }

  private spawnLayout(): void {
    if (!this.layout) return;
    for (const snack of this.layout.snacks) {
      const sprite = this.snackPool.acquire();
      sprite.setTexture('world-atlas', snackTextureKey(snack.snackId));
      sprite.setPosition(MACHINE_X, GROUND_Y - 80);
      sprite.setData('snackId', snack.snackId);
      sprite.setData('instanceId', snack.instanceId);
      sprite.setDepth(VISUAL_THEME.depth.world);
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
      sprite.setOrigin(0.5, 1);
      sprite.setPosition(
        obstacle.worldX,
        obstacle.overhead ? GROUND_Y - OVERHEAD_OBSTACLE_CLEARANCE : GROUND_Y,
      );
      sprite.setScrollFactor(1, 1);
      const definition = OBSTACLE_BY_ID[obstacle.obstacleId];
      if (sprite.body && definition) {
        sprite.body.setSize(definition.sensorWidth, definition.sensorHeight);
        sprite.body.setOffset(
          (sprite.width - definition.sensorWidth) / 2,
          sprite.height - definition.sensorHeight,
        );
      }
      sprite.setData('obstacleId', obstacle.obstacleId);
      sprite.setData('overhead', obstacle.overhead);
      sprite.setData('worldX', obstacle.worldX);
      sprite.setData('instanceId', obstacle.instanceId);
      sprite.setDepth(VISUAL_THEME.depth.world + 1);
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

  private judgeObstacles(): void {
    if (!this.sensorsOn) return;
    const currentX = this.player.x;
    const currentFootY = this.playerFootY();
    for (const [sprite, actor] of this.obstacleActors) {
      if (!sprite.active || this.judgedObstacleIds.has(actor.instanceId)) continue;
      const obstacleId = sprite.getData('obstacleId') as ObstacleId;
      const definition = OBSTACLE_BY_ID[obstacleId];
      if (!definition) continue;
      const result = judgeObstacleCrossing({
        previousX: this.previousPlayerX,
        currentX,
        obstacleX: Number(sprite.getData('worldX') ?? sprite.x),
        previousFootY: this.previousPlayerFootY,
        currentFootY,
        obstacleId,
        sensorHeight: definition.sensorHeight,
        overhead: sprite.getData('overhead') === true,
        sliding: this.sliding,
        dashing: this.dashUntil > this.time.now,
      });
      if (!result.crossed) continue;
      this.judgedObstacleIds.add(actor.instanceId);
      if (__KTM_ENABLE_TEST_HOOKS__) this.lastObstacleOutcome = result.outcome;
      if (result.outcome === 'HIT') this.resolveObstacleHit(sprite, result.airborne);
    }
    if (__KTM_ENABLE_TEST_HOOKS__) drawObstacleDebug(this.obstacleDebug, this.obstacleActors);
    this.previousPlayerX = currentX;
    this.previousPlayerFootY = currentFootY;
  }

  private playerFootY(): number {
    const body = this.player.body as Phaser.Physics.Arcade.Body | undefined;
    return body?.bottom ?? this.player.y;
  }

  private resolveObstacleHit(sprite: Phaser.Physics.Arcade.Sprite, airborne: boolean): void {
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
        distance: Math.max(0, this.player.x - EXIT_X),
        routeLength: PLAYER_START_X - EXIT_X,
      },
      this.player.x,
      this.player.y,
    );
  }

  private buildWorld(): void {
    this.cameras.main.setBackgroundColor(0x141b2d);
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, LOGICAL_HEIGHT);
    const reduced = this.session.getSettings().reducedMotion;
    this.add
      .tileSprite(0, 0, WORLD_WIDTH, LOGICAL_HEIGHT, 'bg-far')
      .setOrigin(0, 0)
      .setScrollFactor(PARALLAX_FAR)
      .setDepth(VISUAL_THEME.depth.far);
    this.add
      .tileSprite(0, 80, WORLD_WIDTH, LOGICAL_HEIGHT - 80, 'bg-mid')
      .setOrigin(0, 0)
      .setScrollFactor(PARALLAX_MID)
      .setAlpha(0.82)
      .setDepth(VISUAL_THEME.depth.mid);
    this.bgNear = this.add
      .tileSprite(0, 0, WORLD_WIDTH, LOGICAL_HEIGHT, 'bg-near')
      .setOrigin(0, 0)
      .setScrollFactor(reduced ? PARALLAX_NEAR * 0.5 : PARALLAX_NEAR)
      .setAlpha(0.92)
      .setDepth(VISUAL_THEME.depth.near);
    const ground = this.add.rectangle(WORLD_WIDTH / 2, GROUND_Y + 40, WORLD_WIDTH, 80, 0x141b2d);
    ground.setDepth(VISUAL_THEME.depth.ground);
    this.physics.add.existing(ground, true);
    this.exitSprite = createExitGate(this);
    this.exitSprite.setVisible(false);
    this.machine = createVendingMachine(this).setDepth(VISUAL_THEME.depth.world);
    this.shutterSprite = createShutter(this).setDepth(VISUAL_THEME.depth.shutter);
    this.player = createPlayer(this);
    this.player.setDepth(VISUAL_THEME.depth.player);
    this.player.setFlipX(true);
    this.playerCrouch = this.add
      .sprite(this.player.x, this.player.y, 'player-crouch-atlas', this.player.frame.name)
      .setOrigin(0.5, 1)
      .setVisible(false)
      .setDepth(VISUAL_THEME.depth.player + 1);
    this.player.setData('crouchSprite', this.playerCrouch);
    this.events.on(Phaser.Scenes.Events.POST_UPDATE, this.updateCrouchVisuals, this);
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
        sprite.setDepth(VISUAL_THEME.depth.world);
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
        sprite.setDepth(VISUAL_THEME.depth.world);
        sprite.setOrigin(0.5, 1);
        // Deliberately no Arcade overlap registration.  Obstacle collision is
        // judged once when the player crosses the obstacle centre line.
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
    if (
      __KTM_ENABLE_TEST_HOOKS__ &&
      new URLSearchParams(window.location.search).has('debug-obstacles')
    ) {
      this.obstacleDebug = this.add.graphics().setDepth(VISUAL_THEME.depth.hud - 1);
    }
    this.tutorialText = this.add
      .text(MACHINE_X - 160, 180, '', {
        fontFamily: VISUAL_THEME.fonts.display,
        fontSize: '30px',
        color: VISUAL_THEME.palette.safetyYellow,
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(VISUAL_THEME.depth.hud);
    this.pauseBtn = this.add
      .rectangle(LOGICAL_WIDTH - 48, 48, 64, 64, 0xffd447)
      .setScrollFactor(0)
      .setInteractive({ useHandCursor: true })
      .setData('ui', true)
      .setDepth(VISUAL_THEME.depth.hud);
    this.add
      .image(LOGICAL_WIDTH - 48, 48, 'ui-atlas', FRAME_KEYS.uiPause)
      .setDisplaySize(40, 40)
      .setScrollFactor(0)
      .setDepth(VISUAL_THEME.depth.hud + 1);
    this.muteBtn = this.add
      .rectangle(LOGICAL_WIDTH - 120, 48, 64, 64, 0xffd447)
      .setScrollFactor(0)
      .setInteractive({ useHandCursor: true })
      .setData('ui', true)
      .setDepth(VISUAL_THEME.depth.hud);
    this.muteIcon = this.add
      .image(
        LOGICAL_WIDTH - 120,
        48,
        'ui-atlas',
        this.session.getSettings().soundEnabled ? FRAME_KEYS.uiSoundOn : FRAME_KEYS.uiSoundOff,
      )
      .setDisplaySize(40, 40)
      .setScrollFactor(0)
      .setDepth(VISUAL_THEME.depth.hud + 1);
    this.pauseBtn.on('pointerup', () => {
      if (this.sm.getState() === 'PAUSED') this.requestResume();
      else this.requestPause();
    });
    this.muteBtn.on('pointerup', () => this.toggleMute());
  }

  private syncAnim(state: RoundState): void {
    this.syncCrouchVisibility();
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
      this.exitSprite.setFrame(FRAME_KEYS.exitSuccess);
      this.exitSprite.setVisible(this.lastSuccess);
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
          playerY: this.player.y,
          velocityY: this.player.body?.velocity.y ?? 0,
          obstacleHits: this.hits.hitCount,
          lastObstacleOutcome: this.lastObstacleOutcome,
          resultReason: this.sm.getEndReason(),
          transitionLog: this.transitionLog.slice(),
          timers: this.timers.length,
          fps: this.game.loop.actualFps,
          round: this.selectedRound,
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

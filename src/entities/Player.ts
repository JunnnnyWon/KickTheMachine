import Phaser from 'phaser';
import {
  GROUND_Y,
  PLAYER_FOOT_LINE,
  PLAYER_FOOT_PADDING,
  PLAYER_SPRITE_WIDTH,
  PLAYER_STAND_BODY_HEIGHT,
  PLAYER_STAND_BODY_WIDTH,
  PLAYER_START_X,
} from '../data/constants.ts';
import { FRAME_KEYS } from '../config/theme.ts';

export function createPlayer(scene: Phaser.Scene): Phaser.Physics.Arcade.Sprite {
  const sprite = scene.physics.add.sprite(
    PLAYER_START_X,
    GROUND_Y + PLAYER_FOOT_PADDING,
    'player-atlas',
    FRAME_KEYS.playerIdle0,
  );
  sprite.setOrigin(0.5, 1);
  sprite.body?.setSize(PLAYER_STAND_BODY_WIDTH, PLAYER_STAND_BODY_HEIGHT);
  sprite.body?.setOffset(
    (PLAYER_SPRITE_WIDTH - PLAYER_STAND_BODY_WIDTH) / 2,
    PLAYER_FOOT_LINE - PLAYER_STAND_BODY_HEIGHT,
  );
  if (sprite.body) {
    sprite.body.debugShowBody = false;
    sprite.body.debugShowVelocity = false;
  }
  sprite.play('player:idle');
  return sprite;
}

export function syncPlayerAnim(sprite: Phaser.Physics.Arcade.Sprite, key: string): void {
  if (sprite.anims.currentAnim?.key !== key) sprite.play(key, true);
  const crouch = sprite.getData('crouchSprite') as Phaser.GameObjects.Sprite | undefined;
  crouch?.setFrame(sprite.frame.name);
}

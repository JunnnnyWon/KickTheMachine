import Phaser from 'phaser';
import { GROUND_Y, PLAYER_FOOT_PADDING, PLAYER_START_X } from '../data/constants.ts';

export function createPlayer(scene: Phaser.Scene): Phaser.Physics.Arcade.Sprite {
  const sprite = scene.physics.add.sprite(
    PLAYER_START_X,
    GROUND_Y + PLAYER_FOOT_PADDING,
    'player-atlas',
    'player-idle-0',
  );
  sprite.setOrigin(0.5, 1);
  sprite.body?.setSize(42, 93);
  sprite.body?.setOffset(27, 112 - 93);
  sprite.setCollideWorldBounds(true);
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

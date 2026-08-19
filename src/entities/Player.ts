import Phaser from 'phaser';
import {
  GROUND_Y,
  PLAYER_BODY_HEIGHT,
  PLAYER_BODY_WIDTH,
  PLAYER_SPRITE_HEIGHT,
  PLAYER_SPRITE_WIDTH,
  PLAYER_START_X,
} from '../data/constants.ts';
import { FRAME_KEYS } from '../config/theme.ts';

export function createPlayer(scene: Phaser.Scene): Phaser.Physics.Arcade.Sprite {
  const sprite = scene.physics.add.sprite(
    PLAYER_START_X,
    GROUND_Y,
    'player-atlas',
    FRAME_KEYS.playerIdle0,
  );
  sprite.setOrigin(0.5, 1);
  sprite.body?.setSize(PLAYER_BODY_WIDTH, PLAYER_BODY_HEIGHT);
  sprite.body?.setOffset(
    (PLAYER_SPRITE_WIDTH - PLAYER_BODY_WIDTH) / 2,
    PLAYER_SPRITE_HEIGHT - PLAYER_BODY_HEIGHT,
  );
  sprite.play('player:idle');
  return sprite;
}

export function syncPlayerAnim(sprite: Phaser.Physics.Arcade.Sprite, key: string): void {
  if (sprite.anims.currentAnim?.key === key) return;
  sprite.play(key, true);
}

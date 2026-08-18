import Phaser from 'phaser';
import {
  GROUND_Y,
  PLAYER_BODY_HEIGHT,
  PLAYER_BODY_WIDTH,
  PLAYER_SPRITE_HEIGHT,
  PLAYER_SPRITE_WIDTH,
  PLAYER_START_X,
} from '../data/constants.ts';
import { TEXTURE_KEYS } from '../data/strings.ts';

export function createPlayer(scene: Phaser.Scene): Phaser.Physics.Arcade.Sprite {
  const sprite = scene.physics.add.sprite(PLAYER_START_X, GROUND_Y, TEXTURE_KEYS.player);
  sprite.setOrigin(0.5, 1);
  sprite.body?.setSize(PLAYER_BODY_WIDTH, PLAYER_BODY_HEIGHT);
  sprite.body?.setOffset(
    (PLAYER_SPRITE_WIDTH - PLAYER_BODY_WIDTH) / 2,
    PLAYER_SPRITE_HEIGHT - PLAYER_BODY_HEIGHT,
  );
  return sprite;
}

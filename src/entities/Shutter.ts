import Phaser from 'phaser';
import { GROUND_Y, SHUTTER_START_X } from '../data/constants.ts';
import { TEXTURE_KEYS } from '../data/strings.ts';

export function createShutter(scene: Phaser.Scene): Phaser.GameObjects.Image {
  return scene.add.image(SHUTTER_START_X, GROUND_Y, TEXTURE_KEYS.shutter).setOrigin(0.5, 1);
}

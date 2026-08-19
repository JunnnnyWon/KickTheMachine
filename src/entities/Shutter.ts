import Phaser from 'phaser';
import { GROUND_Y, SHUTTER_START_X } from '../data/constants.ts';
import { FRAME_KEYS } from '../config/theme.ts';

export function createShutter(scene: Phaser.Scene): Phaser.GameObjects.Image {
  return scene.add
    .image(SHUTTER_START_X, GROUND_Y, 'world-atlas', FRAME_KEYS.shutterFar)
    .setOrigin(0.5, 1);
}

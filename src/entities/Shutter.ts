import Phaser from 'phaser';
import { GROUND_Y, SHUTTER_START_X } from '../data/constants.ts';

export function createShutter(scene: Phaser.Scene): Phaser.GameObjects.Image {
  return scene.add.image(SHUTTER_START_X, GROUND_Y, 'world-atlas', 'shutter-far').setOrigin(0.5, 1);
}

import Phaser from 'phaser';
import { GROUND_Y, MACHINE_X } from '../data/constants.ts';
import { TEXTURE_KEYS } from '../data/strings.ts';

export function createVendingMachine(scene: Phaser.Scene): Phaser.GameObjects.Image {
  return scene.add.image(MACHINE_X, GROUND_Y, TEXTURE_KEYS.machine).setOrigin(0.5, 1);
}

import Phaser from 'phaser';
import { GROUND_Y, MACHINE_X } from '../data/constants.ts';

export function createVendingMachine(scene: Phaser.Scene): Phaser.GameObjects.Image {
  return scene.add.image(MACHINE_X, GROUND_Y, 'world-atlas', 'machine-idle').setOrigin(0.5, 1);
}

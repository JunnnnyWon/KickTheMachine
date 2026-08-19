import Phaser from 'phaser';
import { GROUND_Y, MACHINE_X } from '../data/constants.ts';
import { FRAME_KEYS } from '../config/theme.ts';

export function createVendingMachine(scene: Phaser.Scene): Phaser.GameObjects.Image {
  return scene.add
    .image(MACHINE_X, GROUND_Y, 'world-atlas', FRAME_KEYS.machineIdle)
    .setOrigin(0.5, 1);
}

import Phaser from 'phaser';
import { EXIT_X, GROUND_Y } from '../data/constants.ts';

export function createExitGate(scene: Phaser.Scene): Phaser.GameObjects.Image {
  return scene.add
    .image(EXIT_X, GROUND_Y, 'world-atlas', 'exit-idle')
    .setOrigin(0.5, 1)
    .setDepth(9);
}

import Phaser from 'phaser';
import { EXIT_X, GROUND_Y } from '../data/constants.ts';
import { FRAME_KEYS, VISUAL_THEME } from '../config/theme.ts';

export function createExitGate(scene: Phaser.Scene): Phaser.GameObjects.Image {
  return scene.add
    .image(EXIT_X, GROUND_Y, 'world-atlas', FRAME_KEYS.exitIdle)
    .setOrigin(0.5, 1)
    .setDepth(VISUAL_THEME.depth.world + 1);
}

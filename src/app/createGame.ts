import Phaser from 'phaser';
import type { GameSession } from './GameSession.ts';
import { GRAVITY_Y, LOGICAL_HEIGHT, LOGICAL_WIDTH } from '../data/constants.ts';
import { BootScene } from '../scenes/BootScene.ts';
import { GameScene } from '../scenes/GameScene.ts';
import { MenuScene } from '../scenes/MenuScene.ts';
import { RoundSelectScene } from '../scenes/RoundSelectScene.ts';

export function createGame(parent: string | HTMLElement, session: GameSession): Phaser.Game {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: LOGICAL_WIDTH,
    height: LOGICAL_HEIGHT,
    backgroundColor: '#1a1410',
    banner: false,
    roundPixels: true,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: LOGICAL_WIDTH,
      height: LOGICAL_HEIGHT,
      autoRound: true,
    },
    render: {
      powerPreference: 'high-performance',
      roundPixels: true,
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: GRAVITY_Y },
        debug: false,
      },
    },
    input: {
      activePointers: 3,
    },
    audio: {
      disableWebAudio: false,
      noAudio: false,
    },
    scene: [BootScene, MenuScene, RoundSelectScene, GameScene],
  });
  game.registry.set('session', session);
  return game;
}

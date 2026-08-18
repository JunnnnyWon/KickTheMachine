export const UI_STRINGS = {
  title: 'KICK THE MACHINE!',
  play: 'PLAY',
  hold: 'HOLD',
  releaseInGreen: 'RELEASE IN GREEN',
  tapToJump: 'TAP TO JUMP',
  moreSnacks: 'MORE SNACKS = MORE WEIGHT',
  upgrade: 'UPGRADE',
  runAgain: 'RUN AGAIN',
  escaped: 'ESCAPED!',
  caught: 'CAUGHT!',
  tooSlow: 'TOO SLOW!',
  newBest: 'NEW BEST',
  bagFull: 'BAG FULL',
  heavy: 'HEAVY! SPEED DOWN',
  move: 'MOVE!',
  perfect: 'PERFECT',
  rotateDevice: 'ROTATE DEVICE',
  reload: 'RELOAD',
  sound: 'SOUND',
  reducedMotion: 'REDUCE MOTION',
  reset: 'RESET',
  pause: 'PAUSED',
} as const;

export const TEXTURE_KEYS = {
  player: 'player',
  machine: 'machine',
  shutter: 'shutter',
  ground: 'ground',
  exit: 'exit',
  bgFar: 'bg_far',
  bgMid: 'bg_mid',
  bgNear: 'bg_near',
} as const;

export type UiStringKey = keyof typeof UI_STRINGS;
export type TextureKey = (typeof TEXTURE_KEYS)[keyof typeof TEXTURE_KEYS];

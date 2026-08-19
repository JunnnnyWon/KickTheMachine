import { describe, expect, it } from 'vitest';
import {
  ASSET_VERSION,
  FRAME_KEYS,
  PLAYER_ANIMS,
  PRODUCTION_ASSETS,
  snackTextureKey,
  obstacleTextureKey,
  THEME_ASSETS,
} from '../../config/theme.ts';
import { SNACKS } from '../../data/snacks.ts';
import { OBSTACLES } from '../../data/obstacles.ts';

describe('KTM-040 asset contract', () => {
  it('maps snack domain ids onto manifest Phaser keys', () => {
    expect(snackTextureKey('gum_pack')).toBe('snack:gum-pack');
    expect(SNACKS.map((snack) => snackTextureKey(snack.id))).toHaveLength(12);
  });

  it('maps obstacle active/triggered keys', () => {
    expect(obstacleTextureKey('can')).toBe('obstacle:can:active');
    expect(obstacleTextureKey('box', true)).toBe('obstacle:box:triggered');
    expect(OBSTACLES).toHaveLength(5);
  });

  it('registers player anims with locked frame counts and fps', () => {
    expect(PLAYER_ANIMS.map((anim) => [anim.key, anim.frames, anim.fps])).toEqual([
      ['player:idle', 4, 8],
      ['player:charge', 6, 10],
      ['player:kick', 6, 18],
      ['player:run', 8, 14],
      ['player:jump', 3, 10],
      ['player:stumble', 5, 16],
      ['player:win', 6, 12],
      ['player:caught', 6, 12],
    ]);
    expect(FRAME_KEYS.playerIdle0).toBe('player:idle:0');
  });

  it('loads local WebP atlases with cache-busting version', () => {
    expect(ASSET_VERSION).toBe('grok-v1');
    expect(THEME_ASSETS['player-atlas']).toContain('player-atlas.webp');
    expect(THEME_ASSETS['player-atlas']).toContain('v=grok-v1');
    expect(THEME_ASSETS['player-atlas']).not.toContain('http://');
    expect(THEME_ASSETS['player-atlas']).not.toContain('https://');
    expect(PRODUCTION_ASSETS.version).toBe(ASSET_VERSION);
  });
});

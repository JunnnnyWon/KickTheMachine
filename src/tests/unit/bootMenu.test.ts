import { describe, expect, it } from 'vitest';
import { GAME_SCALE } from '../../app/gameConfig.ts';
import { LOGICAL_HEIGHT, LOGICAL_WIDTH } from '../../data/constants.ts';
import { UI_STRINGS } from '../../data/strings.ts';
import { isPortrait } from '../../ui/orientation.ts';
import { allPlaceholderSpecs, specForKey } from '../../ui/placeholderSpecs.ts';
import { RotateOverlay } from '../../ui/RotateOverlay.ts';

describe('KTM-004 scale and overlays', () => {
  it('uses 1280x720 FIT/CENTER', () => {
    expect(GAME_SCALE).toEqual({
      mode: 'FIT',
      autoCenter: 'CENTER_BOTH',
      width: LOGICAL_WIDTH,
      height: LOGICAL_HEIGHT,
    });
  });

  it('treats taller viewports as portrait', () => {
    expect(isPortrait(1280, 720)).toBe(false);
    expect(isPortrait(375, 667)).toBe(true);
  });

  it('creates a placeholder spec when an asset key fails', () => {
    const spec = specForKey('player:idle:0');
    expect(spec.width).toBe(96);
    expect(spec.height).toBe(128);
    expect(allPlaceholderSpecs().length).toBeGreaterThan(20);
    expect(specForKey('unknown-asset').color).toBe(0xff00ff);
  });

  it('shows rotate overlay in portrait and hides it in landscape', () => {
    const element = { hidden: true, textContent: '' } as HTMLElement;
    let portrait = false;
    const overlay = new RotateOverlay(element, (next) => {
      portrait = next;
    });
    overlay.sync(375, 667);
    expect(element.hidden).toBe(false);
    expect(portrait).toBe(true);
    overlay.sync(1280, 720);
    expect(element.hidden).toBe(true);
    expect(portrait).toBe(false);
  });

  it('keeps a reload label for the fatal error overlay', () => {
    expect(UI_STRINGS.reload).toBe('RELOAD');
  });
});

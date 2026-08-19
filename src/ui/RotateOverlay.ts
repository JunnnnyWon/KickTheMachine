import { UI_STRINGS } from '../data/strings.ts';
import { isPortrait } from './orientation.ts';

export class RotateOverlay {
  private portrait = false;
  private readonly onResize = (): void => {
    this.sync(
      window.visualViewport?.width ?? window.innerWidth,
      window.visualViewport?.height ?? window.innerHeight,
    );
  };

  constructor(
    private readonly element: HTMLElement,
    private readonly onChange: (portrait: boolean) => void,
  ) {
    this.element.textContent = UI_STRINGS.rotate;
  }

  attach(): void {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('orientationchange', this.onResize);
    window.visualViewport?.addEventListener('resize', this.onResize);
    this.sync();
  }

  detach(): void {
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('orientationchange', this.onResize);
    window.visualViewport?.removeEventListener('resize', this.onResize);
  }

  isPortrait(): boolean {
    return this.portrait;
  }

  sync(
    width = window.visualViewport?.width ?? window.innerWidth,
    height = window.visualViewport?.height ?? window.innerHeight,
  ): boolean {
    const next = isPortrait(width, height);
    this.element.hidden = !next;
    if (next !== this.portrait) {
      this.portrait = next;
      this.onChange(next);
    }
    return next;
  }
}

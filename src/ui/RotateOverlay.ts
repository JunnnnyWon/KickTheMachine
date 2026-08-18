import { UI_STRINGS } from '../data/strings.ts';
import { isPortrait } from './orientation.ts';

export class RotateOverlay {
  private portrait = false;
  private readonly onResize = (): void => {
    this.sync();
  };

  constructor(
    private readonly element: HTMLElement,
    private readonly onChange: (portrait: boolean) => void,
  ) {
    this.element.textContent = UI_STRINGS.rotateDevice;
  }

  attach(): void {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('orientationchange', this.onResize);
    this.sync();
  }

  detach(): void {
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('orientationchange', this.onResize);
  }

  isPortrait(): boolean {
    return this.portrait;
  }

  sync(width = window.innerWidth, height = window.innerHeight): boolean {
    const next = isPortrait(width, height);
    this.element.hidden = !next;
    if (next !== this.portrait) {
      this.portrait = next;
      this.onChange(next);
    }
    return next;
  }
}

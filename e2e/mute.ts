import type { Page } from '@playwright/test';

/**
 * Silence WebAudio in Playwright (Chromium + WebKit) without changing
 * production defaults or the in-game soundEnabled flag.
 */
export async function muteGameAudio(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const names = ['AudioContext', 'webkitAudioContext'] as const;
    for (const name of names) {
      const Orig = (window as unknown as Record<string, typeof AudioContext | undefined>)[name];
      if (!Orig) continue;
      const Muted = class extends Orig {
        constructor(...args: unknown[]) {
          super(...(args as []));
          void this.suspend();
        }
        resume(): Promise<void> {
          return Promise.resolve();
        }
      };
      (window as unknown as Record<string, unknown>)[name] = Muted;
    }
  });
}

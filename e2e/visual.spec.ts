import { expect, test, type Page } from '@playwright/test';
import { muteGameAudio } from './mute.ts';

async function boot(page: Page): Promise<void> {
  await muteGameAudio(page);
  await page.goto('/?seed=7');
  await page.locator('canvas').waitFor();
}

async function enterPlay(page: Page): Promise<void> {
  await page.waitForLoadState('networkidle');
  for (let attempt = 0; attempt < 8; attempt += 1) {
    await page.keyboard.press('Enter');
    try {
      await page.waitForFunction(() => Boolean(window.__KTM_TEST__), { timeout: 2500 });
      return;
    } catch {
      await page.waitForTimeout(250);
    }
  }
  await page.waitForFunction(() => Boolean(window.__KTM_TEST__), { timeout: 15000 });
}

async function waitState(page: Page, state: string): Promise<void> {
  await page.waitForFunction(
    (expected) => window.__KTM_TEST__?.getSnapshot().state === expected,
    state,
    { timeout: 15000 },
  );
}

async function playIntoRun(page: Page): Promise<void> {
  await waitState(page, 'READY');
  await page.keyboard.down('Space');
  await waitState(page, 'CHARGING');
  await page.waitForTimeout(900);
  await page.keyboard.up('Space');
  await waitState(page, 'RUN_ACTIVE');
}

async function freeze(page: Page): Promise<void> {
  await page.evaluate(() => window.__KTM_TEST__?.freezeVisual?.());
  await page.waitForTimeout(50);
}

async function shot(page: Page, name: string, ratio = 0.14): Promise<void> {
  await freeze(page);
  await expect(page).toHaveScreenshot(name, { maxDiffPixelRatio: ratio, timeout: 8000 });
}

test.describe('KTM-046 visual snapshots', () => {
  test('01 MENU default', async ({ page }) => {
    await boot(page);
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.waitForTimeout(800);
    await expect(page).toHaveScreenshot('01-menu.png', { maxDiffPixelRatio: 0.12 });
  });

  test('02 READY idle', async ({ page }) => {
    await boot(page);
    await enterPlay(page);
    await waitState(page, 'READY');
    await page.waitForTimeout(200);
    await shot(page, '02-ready-idle.png', 0.12);
  });

  test('03 CHARGING', async ({ page }) => {
    await boot(page);
    await enterPlay(page);
    await waitState(page, 'READY');
    await page.keyboard.down('Space');
    await waitState(page, 'CHARGING');
    await page.waitForTimeout(400);
    await shot(page, '03-charging.png', 0.12);
  });

  test('04 PERFECT kick impact', async ({ page }) => {
    await boot(page);
    await enterPlay(page);
    await waitState(page, 'READY');
    await page.keyboard.down('Space');
    await waitState(page, 'CHARGING');
    await page.waitForTimeout(900);
    await page.keyboard.up('Space');
    await waitState(page, 'KICK_RESOLVE');
    await shot(page, '04-kick-impact.png', 0.12);
  });

  test('05 RUN SAFE', async ({ page }) => {
    await boot(page);
    await enterPlay(page);
    await playIntoRun(page);
    await page.waitForTimeout(300);
    await shot(page, '05-run-safe.png');
  });

  test('06 RUN later / higher load', async ({ page }) => {
    await boot(page);
    await enterPlay(page);
    await playIntoRun(page);
    await page.waitForTimeout(1400);
    await shot(page, '06-run-load.png');
  });

  test('07 obstacles in run', async ({ page }) => {
    await boot(page);
    await enterPlay(page);
    await playIntoRun(page);
    await page.waitForTimeout(900);
    await shot(page, '07-obstacles.png');
  });

  test('08 SHUTTER WARNING-ish mid run', async ({ page }) => {
    await boot(page);
    await enterPlay(page);
    await playIntoRun(page);
    await page.waitForTimeout(2500);
    await shot(page, '08-shutter-warning.png', 0.16);
  });

  test('09 RESULT FAIL after shutter', async ({ page }) => {
    await boot(page);
    await enterPlay(page);
    await playIntoRun(page);
    await page.evaluate(() => window.__KTM_TEST__?.forceEnd('SHUTTER'));
    await waitState(page, 'RESULT');
    await page.waitForTimeout(800);
    await shot(page, '09-result-fail.png', 0.12);
  });

  test('10 RESULT SUCCESS', async ({ page }) => {
    await boot(page);
    await enterPlay(page);
    await playIntoRun(page);
    await page.evaluate(() => window.__KTM_TEST__?.forceEnd('SUCCESS'));
    await waitState(page, 'RESULT');
    await page.waitForTimeout(800);
    await shot(page, '10-result-success.png', 0.12);
  });

  test('11 SHUTTER DANGER capture pose', async ({ page }) => {
    await boot(page);
    await enterPlay(page);
    await playIntoRun(page);
    await page.evaluate(() => window.__KTM_TEST__?.forceEnd('SHUTTER'));
    await page.waitForTimeout(400);
    await shot(page, '11-caught.png');
  });

  test('12 Reduced Motion DANGER', async ({ page }) => {
    await boot(page);
    await enterPlay(page);
    await playIntoRun(page);
    await page.evaluate(() => window.__KTM_TEST__?.setReducedMotion?.(true));
    await page.evaluate(() => window.__KTM_TEST__?.forceEnd('SHUTTER'));
    await page.waitForTimeout(400);
    await shot(page, '12-reduced-motion.png', 0.16);
  });

  test('13 667x375 HUD', async ({ page }) => {
    await boot(page);
    await page.setViewportSize({ width: 667, height: 375 });
    await enterPlay(page);
    await waitState(page, 'READY');
    await shot(page, '13-hud-small.png', 0.16);
  });

  test('14 grayscale MENU', async ({ page }) => {
    await boot(page);
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.addStyleTag({ content: 'html { filter: grayscale(1); }' });
    await page.waitForTimeout(400);
    await expect(page).toHaveScreenshot('14-grayscale-menu.png', { maxDiffPixelRatio: 0.12 });
  });
});

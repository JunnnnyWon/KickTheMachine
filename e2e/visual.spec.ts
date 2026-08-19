import { expect, test } from '@playwright/test';
import { muteGameAudio } from './mute.ts';

test('MENU visual snapshot', async ({ page }) => {
  await muteGameAudio(page);
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  await page.locator('canvas').waitFor();
  await page.waitForTimeout(800);
  await expect(page).toHaveScreenshot('menu.png', { maxDiffPixelRatio: 0.12 });
});

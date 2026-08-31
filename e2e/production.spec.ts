import { expect, test, type Page, type Request, type Response } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { muteGameAudio } from './mute.ts';

const QA_DIR = join(process.cwd(), 'test-results', 'qa');

function collectNetwork(page: Page): { requests: Request[]; responses: Response[] } {
  const requests: Request[] = [];
  const responses: Response[] = [];
  page.on('request', (request) => requests.push(request));
  page.on('response', (response) => responses.push(response));
  return { requests, responses };
}

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  return errors;
}

async function saveShot(page: Page, name: string): Promise<void> {
  mkdirSync(QA_DIR, { recursive: true });
  await page.screenshot({ path: join(QA_DIR, name), fullPage: true });
}

async function playOneRound(page: Page): Promise<void> {
  await page.locator('canvas').waitFor({ timeout: 15000 });
  await page.waitForLoadState('networkidle');
  await expect(page.locator('#error-overlay')).toBeHidden();
  await expect(page.locator('#rotate-overlay')).toBeHidden();
  await page.waitForTimeout(400);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1000);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(900);
  await page.keyboard.down('Space');
  await page.waitForTimeout(900);
  await page.keyboard.up('Space');
  await page.waitForTimeout(1200);
}

test.describe('production dist smoke', () => {
  test.beforeEach(async ({ page }) => {
    await muteGameAudio(page);
  });
  test('E2E-013/014 PLAY through RESULT with no hook, 200 assets, no console errors', async ({
    page,
  }, testInfo) => {
    test.setTimeout(60000);
    const { requests, responses } = collectNetwork(page);
    const errors = collectErrors(page);

    await page.goto('/');
    const hasHook = await page.evaluate(() => Boolean(window.__KTM_TEST__));
    expect(hasHook).toBe(false);

    await saveShot(page, `${testInfo.project.name}-01-menu.png`);
    await playOneRound(page);
    await saveShot(page, `${testInfo.project.name}-02-after-kick.png`);

    await page.waitForFunction(
      () => {
        try {
          const raw = window.localStorage.getItem('ktm.save.v1');
          if (!raw) return false;
          const parsed = JSON.parse(raw) as { stats?: { runs?: number } };
          return (parsed.stats?.runs ?? 0) >= 1;
        } catch {
          return false;
        }
      },
      { timeout: 28000 },
    );
    // ROUND_SETTLE persists first; RESULT overlay appears within 1200ms.
    await page.waitForTimeout(1300);
    await saveShot(page, `${testInfo.project.name}-03-result.png`);
    expect(errors).toEqual([]);
    expect(await page.evaluate(() => Boolean(window.__KTM_TEST__))).toBe(false);
    expect(await page.locator('#error-overlay').isVisible()).toBe(false);

    const failed = responses.filter((response) => response.status() >= 400);
    expect(failed.map((response) => `${response.status()} ${response.url()}`)).toEqual([]);

    const external = requests.filter((request) => {
      const url = new URL(request.url());
      return url.protocol !== 'data:' && url.protocol !== 'blob:' && url.host !== '127.0.0.1:4174';
    });
    expect(external.map((request) => request.url())).toEqual([]);
  });

  test('E2E-010 production portrait overlay', async ({ page }) => {
    await page.setViewportSize({ width: 400, height: 800 });
    await page.goto('/');
    await expect(page.locator('#rotate-overlay')).toBeVisible();
  });
});

import { devices, expect, test, type Page } from '@playwright/test';

test.use({
  ...devices['Desktop Chrome'],
  isMobile: true,
  hasTouch: true,
  viewport: { width: 844, height: 390 },
});

const SAVE_FIXTURE = JSON.stringify({
  version: 1,
  installId: 'a1b2c3d4',
  coins: 0,
  upgrades: { kick: 0, shoes: 0, luck: 0, bag: 0 },
  stats: {
    runs: 0,
    wins: 0,
    failures: 0,
    bestScore: 0,
    bestCoins: 0,
    totalCollected: 0,
    totalPlayMs: 0,
    hasWonOnce: false,
    lastSeed: null,
  },
  settings: { soundEnabled: false, reducedMotion: true },
  tutorial: { completed: false },
});
const SHIFT_FIVE_FIXTURE = SAVE_FIXTURE.replace('"runs":0', '"runs":4').replace(
  '"wins":0',
  '"wins":4',
);

async function seedTouchRound(
  page: Page,
  fixture: string,
  seed: number,
): Promise<{ x: number; y: number }> {
  await page.addInitScript((fixture) => {
    window.localStorage.setItem('ktm.save.v1', fixture);
  }, fixture);
  await page.goto(`/?seed=${seed}`);
  await page.locator('canvas').waitFor();
  const box = await page.locator('canvas').boundingBox();
  expect(box).toBeTruthy();
  if (!box) throw new Error('canvas has no touch bounds');
  const menuPoint = { x: box.x + box.width * 0.5, y: box.y + box.height * 0.5 };
  for (let attempt = 0; attempt < 12; attempt += 1) {
    await page.touchscreen.tap(menuPoint.x, menuPoint.y);
    if (await page.evaluate(() => Boolean(window.__KTM_TEST__))) break;
    await page.waitForTimeout(150);
  }
  await page.waitForFunction(() => Boolean(window.__KTM_TEST__), { timeout: 15000 });
  await page.waitForFunction(() => window.__KTM_TEST__?.getSnapshot().state === 'READY', null, {
    timeout: 20000,
  });
  return { x: box.x + box.width * 0.5, y: box.y + box.height * 0.6 };
}

async function startWithTouch(page: Page, point: { x: number; y: number }): Promise<void> {
  await page.touchscreen.tap(point.x, point.y);
  await page.waitForFunction(
    () => window.__KTM_TEST__?.getSnapshot().state === 'RUN_ACTIVE',
    null,
    { timeout: 20000 },
  );
}

async function waitForResult(page: Page): Promise<void> {
  await page.waitForFunction(() => window.__KTM_TEST__?.getSnapshot().state === 'RESULT', null, {
    timeout: 35000,
  });
}

test('mobile touch naturally clears onboarding without ghost input', async ({ page }) => {
  // Parallel browser workers can throttle rAF heavily; keep the assertion on
  // the game's 18 s simulation result rather than a too-tight wall-clock cap.
  test.setTimeout(60000);
  const point = await seedTouchRound(page, SAVE_FIXTURE, 1);
  await startWithTouch(page, point);
  await page.waitForFunction(
    () => (window.__KTM_TEST__?.getSnapshot().playerX ?? Infinity) <= 3210,
  );
  await page.touchscreen.tap(point.x, point.y);
  await waitForResult(page);
  const snapshot = await page.evaluate(() => window.__KTM_TEST__?.getSnapshot());
  expect(snapshot?.resultReason).toBe('SUCCESS');
  expect(snapshot?.obstacleHits).toBe(0);
  expect(snapshot?.transitionLog.filter((entry) => entry.to === 'RUN_ACTIVE')).toHaveLength(1);
  expect(snapshot?.transitionLog.some((entry) => entry.to === 'PAUSED')).toBe(false);
});

test('mobile touch naturally reaches a Shift 5 shutter failure', async ({ page }) => {
  test.setTimeout(60000);
  const point = await seedTouchRound(page, SHIFT_FIVE_FIXTURE, 109);
  await startWithTouch(page, point);
  await waitForResult(page);
  const snapshot = await page.evaluate(() => window.__KTM_TEST__?.getSnapshot());
  expect(snapshot?.resultReason).toBe('SHUTTER');
  expect(snapshot?.obstacleHits).toBeGreaterThanOrEqual(1);
  expect(snapshot?.transitionLog.filter((entry) => entry.to === 'RUN_ACTIVE')).toHaveLength(1);
  expect(snapshot?.transitionLog.some((entry) => entry.to === 'PAUSED')).toBe(false);
});

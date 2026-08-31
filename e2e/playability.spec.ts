import { expect, test, type Page } from '@playwright/test';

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
const SHIFT_TWO_FIXTURE = SAVE_FIXTURE.replace('"runs":0', '"runs":3').replace(
  '"wins":0',
  '"wins":1',
);

async function waitForHook(page: Page): Promise<void> {
  await page.locator('canvas').waitFor();
  for (let attempt = 0; attempt < 12; attempt += 1) {
    if (await page.evaluate(() => Boolean(window.__KTM_TEST__))) return;
    await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
  }
  await page.waitForFunction(() => Boolean(window.__KTM_TEST__), { timeout: 15000 });
}

async function waitForState(page: Page, state: string): Promise<void> {
  await page.waitForFunction(
    (expected) => window.__KTM_TEST__?.getSnapshot().state === expected,
    state,
    { timeout: 20000 },
  );
}

async function seedFreshRound(page: Page, fixture = SAVE_FIXTURE, seed = 23): Promise<void> {
  await page.addInitScript((fixture) => {
    window.localStorage.setItem('ktm.save.v1', fixture);
  }, fixture);
  await page.goto(`/?seed=${seed}`);
  await waitForHook(page);
  await waitForState(page, 'READY');
}

async function seedFreshRoundWithMouse(
  page: Page,
  fixture: string,
  seed: number,
): Promise<{ x: number; y: number }> {
  await page.addInitScript((stored) => {
    window.localStorage.setItem('ktm.save.v1', stored);
  }, fixture);
  await page.goto(`/?seed=${seed}`);
  const canvas = page.locator('canvas');
  await canvas.waitFor();
  const box = await canvas.boundingBox();
  expect(box).toBeTruthy();
  if (!box) throw new Error('canvas has no pointer bounds');
  const menuPoint = { x: box.x + box.width * 0.5, y: box.y + box.height * 0.5 };
  const point = { x: box.x + box.width * 0.5, y: box.y + box.height * 0.6 };
  for (let attempt = 0; attempt < 12; attempt += 1) {
    await page.mouse.click(menuPoint.x, menuPoint.y);
    if (await page.evaluate(() => Boolean(window.__KTM_TEST__))) break;
    await page.waitForTimeout(150);
  }
  await page.waitForFunction(() => Boolean(window.__KTM_TEST__), { timeout: 15000 });
  await waitForState(page, 'READY');
  return point;
}

async function startCharge(page: Page): Promise<void> {
  await page.keyboard.down('Space');
  await waitForState(page, 'CHARGING');
  await page.waitForTimeout(900);
  await page.keyboard.up('Space');
  await waitForState(page, 'RUN_ACTIVE');
}

async function startChargeWithMouse(page: Page, point: { x: number; y: number }): Promise<void> {
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await waitForState(page, 'CHARGING');
  await page.waitForTimeout(900);
  await page.mouse.up();
  await waitForState(page, 'RUN_ACTIVE');
}

test.describe('KTM natural playability', () => {
  test('keyboard can naturally clear an onboarding obstacle and reach success', async ({
    page,
  }) => {
    test.setTimeout(35000);
    await seedFreshRound(page, SAVE_FIXTURE, 1);
    await startCharge(page);
    // Seed 1's first onboarding obstacle is a puddle at x=3110.  A jump tap
    // around 350ms puts the centre crossing well inside the airborne window;
    // later taps exercise the real jump buffer, not a test mutator.
    for (let i = 0; i < 18; i += 1) {
      await page.waitForTimeout(350);
      await page.keyboard.press('Space');
      const state = await page.evaluate(() => window.__KTM_TEST__?.getSnapshot().state);
      if (state === 'RESULT') break;
    }
    await waitForState(page, 'RESULT');
    const snapshot = await page.evaluate(() => window.__KTM_TEST__?.getSnapshot());
    expect(snapshot?.resultReason).toBe('SUCCESS');
    expect(snapshot?.obstacleHits).toBe(0);
    expect(snapshot?.transitionLog.some((entry) => entry.to === 'RUN_ACTIVE')).toBe(true);
  });

  test('keyboard can naturally reproduce a shutter failure using only player input', async ({
    page,
  }) => {
    test.setTimeout(35000);
    await seedFreshRound(page, SHIFT_FIVE_FIXTURE, 109);
    await startCharge(page);
    // No jump input: the real centre-line judge records the hit, then the
    // moving shutter eventually ends the round.
    await waitForState(page, 'RESULT');
    const snapshot = await page.evaluate(() => window.__KTM_TEST__?.getSnapshot());
    expect(snapshot?.resultReason).toBe('SHUTTER');
    expect(snapshot?.obstacleHits).toBeGreaterThanOrEqual(1);
  });

  test('Shift 2 seed 23 clears the reproduced puddle/cart with real jumps', async ({ page }) => {
    test.setTimeout(35000);
    await seedFreshRound(page, SHIFT_TWO_FIXTURE, 23);
    await startCharge(page);

    // The first two centre lines are the reported seed's puddle (2690) and
    // cart (2225).  Use one real key press per obstacle.  The thresholds put
    // the cart crossing near the jump apex while leaving enough tolerance for
    // a temporarily slow browser frame; repeated tapping can legitimately
    // buffer a landing jump at the wrong phase and is not a deterministic
    // reproduction of the player's intended input.
    await page.waitForFunction(
      () => (window.__KTM_TEST__?.getSnapshot().playerX ?? Infinity) <= 2800,
      null,
      { polling: 10 },
    );
    await page.keyboard.press('Space');
    await page.waitForFunction(
      () => (window.__KTM_TEST__?.getSnapshot().playerX ?? Infinity) <= 2320,
      null,
      { polling: 10 },
    );
    await page.keyboard.press('Space');
    await page.waitForFunction(
      () => (window.__KTM_TEST__?.getSnapshot().playerX ?? Infinity) <= 2180,
      null,
      { polling: 10 },
    );

    const snapshot = await page.evaluate(() => window.__KTM_TEST__?.getSnapshot());
    expect(snapshot?.lastObstacleOutcome, JSON.stringify(snapshot)).toBe('AVOIDED');
    expect(snapshot?.obstacleHits).toBe(0);
  });

  test('mouse naturally clears onboarding and reaches success', async ({ page }) => {
    test.setTimeout(40000);
    const point = await seedFreshRoundWithMouse(page, SAVE_FIXTURE, 1);
    await startChargeWithMouse(page, point);
    await page.waitForFunction(
      () => (window.__KTM_TEST__?.getSnapshot().playerX ?? Infinity) <= 3210,
    );
    await page.mouse.click(point.x, point.y);
    await waitForState(page, 'RESULT');
    const snapshot = await page.evaluate(() => window.__KTM_TEST__?.getSnapshot());
    expect(snapshot?.resultReason).toBe('SUCCESS');
    expect(snapshot?.obstacleHits).toBe(0);
  });

  test('mouse naturally reaches a Shift 5 shutter failure', async ({ page }) => {
    test.setTimeout(40000);
    const point = await seedFreshRoundWithMouse(page, SHIFT_FIVE_FIXTURE, 109);
    await startChargeWithMouse(page, point);
    await waitForState(page, 'RESULT');
    const snapshot = await page.evaluate(() => window.__KTM_TEST__?.getSnapshot());
    expect(snapshot?.resultReason).toBe('SHUTTER');
    expect(snapshot?.obstacleHits).toBeGreaterThanOrEqual(1);
  });
});

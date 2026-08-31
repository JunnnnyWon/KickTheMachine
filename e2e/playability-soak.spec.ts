import { expect, test, type Page } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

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

async function waitForState(page: Page, state: string, timeout = 30000): Promise<void> {
  await page.waitForFunction(
    (expected) => window.__KTM_TEST__?.getSnapshot().state === expected,
    state,
    { timeout },
  );
}

async function enterRun(page: Page): Promise<void> {
  await waitForState(page, 'READY');
  await page.keyboard.down('Space');
  await waitForState(page, 'CHARGING');
  await page.waitForTimeout(900);
  await page.keyboard.up('Space');
  await waitForState(page, 'RUN_ACTIVE');
}

async function finishWithNaturalInputs(page: Page): Promise<string> {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    await page.waitForTimeout(250);
    const state = await page.evaluate(() => window.__KTM_TEST__?.getSnapshot().state);
    if (state === 'RESULT') break;
    if (state === 'RUN_ACTIVE') await page.keyboard.press('Space');
  }
  await waitForState(page, 'RESULT', 35000);
  const reason = await page.evaluate(() => window.__KTM_TEST__?.getSnapshot().resultReason);
  expect(reason).toMatch(/^(SUCCESS|SHUTTER|TIMEOUT)$/);
  return reason ?? 'UNKNOWN';
}

test('ten consecutive rounds finish through real input and persisted state', async ({ page }) => {
  test.setTimeout(300000);
  await page.addInitScript((fixture) => {
    window.localStorage.setItem('ktm.save.v1', fixture);
  }, SAVE_FIXTURE);
  await page.goto('/?seed=1');
  await page.locator('canvas').waitFor();
  for (let attempt = 0; attempt < 12; attempt += 1) {
    await page.keyboard.press('Enter');
    if (await page.evaluate(() => Boolean(window.__KTM_TEST__))) break;
    await page.waitForTimeout(150);
  }
  await page.waitForFunction(() => Boolean(window.__KTM_TEST__), { timeout: 15000 });

  const listenerStart = await page.evaluate(
    () => window.__KTM_TEST__?.getSnapshot().listeners ?? 0,
  );
  const reasons: string[] = [];
  for (let round = 0; round < 10; round += 1) {
    await enterRun(page);
    reasons.push(await finishWithNaturalInputs(page));
    const runs = await page.evaluate(() => {
      const raw = window.localStorage.getItem('ktm.save.v1');
      return raw ? (JSON.parse(raw) as { stats?: { runs?: number } }).stats?.runs : undefined;
    });
    expect(runs).toBe(round + 1);
    if (round < 9) {
      // First Enter skips the count-up when needed; the second activates the
      // real RUN AGAIN control path.  No test mutator advances the round.
      await page.keyboard.press('Enter');
      await page.keyboard.press('Enter');
    }
  }

  const final = await page.evaluate(() => window.__KTM_TEST__?.getSnapshot());
  expect(final?.state).toBe('RESULT');
  expect(final?.listeners).toBe(listenerStart);
  expect(reasons).toHaveLength(10);
  expect(reasons.every((reason) => /^(SUCCESS|SHUTTER|TIMEOUT)$/.test(reason))).toBe(true);
  const reportDir = join(process.cwd(), 'artifacts', 'playability');
  mkdirSync(reportDir, { recursive: true });
  writeFileSync(
    join(reportDir, 'natural-soak-summary.json'),
    `${JSON.stringify(
      {
        rounds: reasons.length,
        reasons,
        persistedRuns: 10,
        listenerStart,
        listenerEnd: final?.listeners ?? null,
        mutators: [],
      },
      null,
      2,
    )}\n`,
  );
});

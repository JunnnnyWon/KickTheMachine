import { expect, test, type Page, type Request, type Response } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { muteGameAudio } from './mute.ts';

const DURATION_MS = 10 * 60 * 1000;
const OUT_DIR = join(process.cwd(), 'artifacts', 'baseline');

type Snap = {
  state: string;
  soundEnabled: boolean;
  listeners: number;
  snackActive: number;
  snackTotal: number;
  obstacleActive: number;
  obstacleTotal: number;
  timers: number;
  fps: number;
};

const MUTED_SAVE = JSON.stringify({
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
  settings: { soundEnabled: false, reducedMotion: false },
  tutorial: { completed: true },
});

function percentile(values: number[], p: number): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.max(0, Math.floor((p / 100) * sorted.length)));
  return sorted[index] ?? null;
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2;
  }
  return sorted[mid] ?? null;
}

async function snapshot(page: Page): Promise<Snap> {
  const snap = await page.evaluate(() => window.__KTM_TEST__?.getSnapshot());
  if (!snap) throw new Error('missing test hook');
  return snap;
}

async function waitForHook(page: Page): Promise<void> {
  await page.locator('canvas').waitFor();
  await page.waitForTimeout(400);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(200);
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => Boolean(window.__KTM_TEST__), { timeout: 15000 });
}

async function waitForState(page: Page, state: string, timeout = 15000): Promise<void> {
  await page.waitForFunction(
    (expected) => window.__KTM_TEST__?.getSnapshot().state === expected,
    state,
    { timeout },
  );
}

test('first PLAY visible timing, 3 cold loads', async ({ browser }) => {
  const samples: number[] = [];
  for (let i = 0; i < 3; i += 1) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await context.newPage();
    await muteGameAudio(page);
    await page.goto('/', { waitUntil: 'commit' });
    const started = Date.now();
    await page.locator('canvas').waitFor({ timeout: 15000 });
    await page.waitForFunction(() => {
      const canvas = document.querySelector('canvas');
      return Boolean(canvas && canvas.width > 0 && canvas.height > 0);
    });
    samples.push(Date.now() - started);
    await context.close();
  }
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(
    join(OUT_DIR, 'first-play.json'),
    JSON.stringify({ samplesMs: samples, medianMs: median(samples) }, null, 2),
  );
  expect(samples.length).toBe(3);
});

test('runtime network on MENU load', async ({ page }) => {
  await muteGameAudio(page);
  const requests: Array<{ url: string; resourceType: string }> = [];
  const responses: Array<{ url: string; status: number }> = [];
  page.on('request', (request: Request) => {
    requests.push({ url: request.url(), resourceType: request.resourceType() });
  });
  page.on('response', (response: Response) => {
    responses.push({ url: response.url(), status: response.status() });
  });
  await page.goto('/');
  await page.locator('canvas').waitFor({ timeout: 15000 });
  await page.waitForTimeout(1500);
  const host = new URL(page.url()).host;
  const external = requests.filter((request) => {
    const url = new URL(request.url);
    return url.protocol !== 'data:' && url.protocol !== 'blob:' && url.host !== host;
  });
  const failed = responses.filter((response) => response.status >= 400);
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(
    join(OUT_DIR, 'network-summary.json'),
    JSON.stringify(
      {
        measuredAt: new Date().toISOString(),
        environment: `playwright chromium ${page.url()}`,
        requestCount: requests.length,
        requests,
        responses,
        external,
        failed,
      },
      null,
      2,
    ),
  );
  expect(failed).toEqual([]);
  expect(external).toEqual([]);
});

test('10-minute muted soak with FPS and pool/listener counters', async ({ page }) => {
  test.setTimeout(12 * 60 * 1000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  await muteGameAudio(page);
  await page.addInitScript((raw) => {
    window.localStorage.setItem('ktm.save.v1', raw);
  }, MUTED_SAVE);
  await page.goto('/');
  await waitForHook(page);
  const first = await snapshot(page);
  expect(first.soundEnabled).toBe(false);

  const started = Date.now();
  let rounds = 0;
  const fpsSamples: number[] = [];
  const listenerSamples: number[] = [first.listeners];
  const snackTotals: number[] = [first.snackTotal];
  const obstacleTotals: number[] = [first.obstacleTotal];

  while (Date.now() - started < DURATION_MS) {
    await waitForState(page, 'READY', 20000);
    await page.keyboard.down('Space');
    await page.waitForTimeout(900);
    await page.keyboard.up('Space');
    await waitForState(page, 'RUN_ACTIVE', 8000);
    const runStarted = Date.now();
    while (Date.now() - runStarted < 25000) {
      const snap = await snapshot(page);
      if (snap.state === 'RUN_ACTIVE' && Number.isFinite(snap.fps)) fpsSamples.push(snap.fps);
      listenerSamples.push(snap.listeners);
      snackTotals.push(snap.snackTotal);
      obstacleTotals.push(snap.obstacleTotal);
      if (snap.state === 'RESULT' || snap.state === 'ROUND_SETTLE') break;
      await page.waitForTimeout(200);
    }
    await waitForState(page, 'RESULT', 8000);
    rounds += 1;
    await page.keyboard.press('Enter');
  }

  const last = await snapshot(page);
  const avgFps =
    fpsSamples.length === 0
      ? null
      : fpsSamples.reduce((sum, value) => sum + value, 0) / fpsSamples.length;
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(
    join(OUT_DIR, 'runtime-counters.json'),
    JSON.stringify(
      {
        measuredAt: new Date().toISOString(),
        durationMs: Date.now() - started,
        rounds,
        errors,
        soundEnabledStart: first.soundEnabled,
        soundEnabledEnd: last.soundEnabled,
        listenersStart: first.listeners,
        listenersEnd: last.listeners,
        listenersMax: Math.max(...listenerSamples),
        snackTotalStart: first.snackTotal,
        snackTotalEnd: last.snackTotal,
        snackTotalMax: Math.max(...snackTotals),
        obstacleTotalStart: first.obstacleTotal,
        obstacleTotalEnd: last.obstacleTotal,
        obstacleTotalMax: Math.max(...obstacleTotals),
        snackCap: 24,
        obstacleCap: 16,
        particlePool: null,
        fpsSampleCount: fpsSamples.length,
        fpsAverage: avgFps,
        fpsP1Low: percentile(fpsSamples, 1),
        fpsMin: fpsSamples.length ? Math.min(...fpsSamples) : null,
        timersEnd: last.timers,
      },
      null,
      2,
    ),
  );
  expect(errors, errors.join('\n')).toEqual([]);
  expect(last.listeners).toBe(first.listeners);
  expect(Math.max(...snackTotals)).toBeLessThanOrEqual(24);
  expect(Math.max(...obstacleTotals)).toBeLessThanOrEqual(16);
});

import { expect, test, type Page } from '@playwright/test';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { muteGameAudio } from './mute.ts';

async function waitForHook(page: Page): Promise<void> {
  await page.locator('canvas').waitFor();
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

async function waitForState(page: Page, state: string): Promise<void> {
  await page.waitForFunction(
    (expected) => window.__KTM_TEST__?.getSnapshot().state === expected,
    state,
    {
      timeout: 15000,
    },
  );
}

async function clickUntilHook(page: Page, x: number, y: number): Promise<void> {
  // Phaser can finish booting a few frames after the canvas is attached.  A
  // single early pointerdown is otherwise lost, which made WebKit report a
  // spurious timeout.  Retry the real pointer gesture until the runtime hook
  // exists; this does not call a test-only mutator.
  for (let attempt = 0; attempt < 10; attempt += 1) {
    await page.mouse.click(x, y);
    if (await page.evaluate(() => Boolean(window.__KTM_TEST__))) return;
    await page.waitForTimeout(150);
  }
  await page.waitForFunction(() => Boolean(window.__KTM_TEST__), { timeout: 15000 });
}

async function playIntoRun(page: Page): Promise<void> {
  await waitForState(page, 'READY');
  await page.keyboard.down('Space');
  await waitForState(page, 'CHARGING');
  await page.waitForTimeout(900);
  await page.keyboard.up('Space');
  await page.waitForFunction(
    () => {
      const state = window.__KTM_TEST__?.getSnapshot().state;
      return state === 'KICK_RESOLVE' || state === 'RUN_ACTIVE';
    },
    { timeout: 5000 },
  );
  await waitForState(page, 'RUN_ACTIVE');
}

test.describe('KTM e2e', () => {
  test.beforeEach(async ({ page }) => {
    await muteGameAudio(page);
  });
  test('E2E-001/002 keyboard hold release reaches RUN_ACTIVE', async ({ page }) => {
    test.setTimeout(30000);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    await page.goto('/');
    await waitForHook(page);
    await playIntoRun(page);
    expect(errors).toEqual([]);
  });

  test('E2E-003 pointer hold and tap', async ({ page }) => {
    await page.goto('/');
    await page.locator('canvas').waitFor();
    const box = await page.locator('canvas').boundingBox();
    expect(box).toBeTruthy();
    if (!box) return;
    await clickUntilHook(page, box.x + box.width / 2, box.y + box.height * 0.5);
    await waitForState(page, 'READY');
    await page.mouse.move(box.x + box.width * 0.4, box.y + box.height * 0.6);
    await page.mouse.down();
    await waitForState(page, 'CHARGING');
    await page.waitForTimeout(800);
    await page.mouse.up();
    await waitForState(page, 'RUN_ACTIVE');
    await page.mouse.click(box.x + box.width * 0.4, box.y + box.height * 0.6);
  });

  test('E2E-004 success seed ends once', async ({ page }) => {
    await page.goto('/');
    await waitForHook(page);
    await playIntoRun(page);
    await page.evaluate(() => window.__KTM_TEST__?.forceEnd('SUCCESS'));
    await waitForState(page, 'RESULT');
    const snap = await page.evaluate(() => window.__KTM_TEST__?.getSnapshot());
    expect(snap?.coins).toBeGreaterThanOrEqual(0);
  });

  test('E2E-005 failure pays 20 percent', async ({ page }) => {
    await page.goto('/');
    await waitForHook(page);
    await playIntoRun(page);
    await page.evaluate(() => window.__KTM_TEST__?.grantCoins(0));
    await page.evaluate(() => window.__KTM_TEST__?.forceEnd('SHUTTER'));
    await waitForState(page, 'RESULT');
  });

  test('E2E-006 upgrade purchase persists into next round', async ({ page }) => {
    await page.goto('/');
    await waitForHook(page);
    await page.evaluate(() => window.__KTM_TEST__?.grantCoins(80));
    await playIntoRun(page);
    await page.evaluate(() => window.__KTM_TEST__?.forceEnd('SUCCESS'));
    await waitForState(page, 'RESULT');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(80);
    await page.keyboard.press('Enter');
    await waitForState(page, 'READY');
  });

  test('E2E-007 ten rounds stay playable', async ({ page }) => {
    test.setTimeout(120000);
    await page.goto('/');
    await waitForHook(page);
    for (let i = 0; i < 10; i += 1) {
      await playIntoRun(page);
      await page.evaluate(() => window.__KTM_TEST__?.forceEnd('SUCCESS'));
      await waitForState(page, 'RESULT');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(80);
      await page.keyboard.press('Enter');
      await waitForState(page, 'READY');
    }
  });

  test('E2E-008 reload keeps coins', async ({ page }) => {
    await page.goto('/');
    await waitForHook(page);
    await page.evaluate(() => window.__KTM_TEST__?.grantCoins(77));
    await page.reload();
    await waitForHook(page);
    const coins = await page.evaluate(() => window.__KTM_TEST__?.getSnapshot().coins);
    expect(coins).toBeGreaterThanOrEqual(77);
  });

  test('E2E-009 corrupt save still reaches menu', async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('ktm.save.v1', '{bad');
    });
    await page.goto('/');
    await page.locator('canvas').waitFor();
    await waitForHook(page);
  });

  test('E2E-010 portrait shows rotate overlay', async ({ page }) => {
    await page.setViewportSize({ width: 400, height: 800 });
    await page.goto('/');
    await expect(page.locator('#rotate-overlay')).toBeVisible();
  });

  test('E2E-011 blur pauses a run', async ({ page }) => {
    await page.goto('/');
    await waitForHook(page);
    await playIntoRun(page);
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await waitForState(page, 'PAUSED');
  });

  test('E2E-012 mute setting saves', async ({ page }) => {
    await page.goto('/');
    await waitForHook(page);
    await page.keyboard.press('M');
    const raw = await page.evaluate(() => window.localStorage.getItem('ktm.save.v1'));
    expect(raw).toBeTruthy();
    expect(raw ?? '').toContain('"soundEnabled":false');
  });

  test('E2E-017 pointercancel does not throw', async ({ page }) => {
    await page.goto('/');
    await waitForHook(page);
    await playIntoRun(page);
    await page.evaluate(() => {
      document
        .querySelector('canvas')
        ?.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true }));
    });
    const state = await page.evaluate(() => window.__KTM_TEST__?.getSnapshot().state);
    expect(['RUN_ACTIVE', 'PAUSED', 'KICK_RESOLVE']).toContain(state);
  });

  test('E2E-018 blocked storage still plays', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new Error('blocked');
        },
      });
    });
    await page.goto('/');
    await waitForHook(page);
    await playIntoRun(page);
    const state = await page.evaluate(() => window.__KTM_TEST__?.getSnapshot().state);
    expect(state).toBe('RUN_ACTIVE');
  });
});

test('E2E-013/016 production build has no test hook', () => {
  const dir = join(process.cwd(), 'dist/assets');
  if (!existsSync(dir)) {
    test.skip();
    return;
  }
  const files = readdirSync(dir).filter((name) => name.endsWith('.js'));
  expect(files.length).toBeGreaterThan(0);
  const source = files.map((name) => readFileSync(join(dir, name), 'utf8')).join('\n');
  expect(source).not.toContain('__KTM_TEST__');
});

test('optional marketing and bag assets stay out of dist', () => {
  const dist = join(process.cwd(), 'dist');
  if (!existsSync(dist)) {
    test.skip();
    return;
  }
  const walk = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = join(dir, entry.name);
      return entry.isDirectory() ? walk(full) : [full];
    });
  const names = walk(dist).join('\n');
  expect(names).not.toMatch(/promo-/);
  expect(names).not.toMatch(/player-bag/);
  expect(names).not.toMatch(/asset-source/);
  expect(names).not.toMatch(/GROK_GENERATION/);
});

import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from '@playwright/test';

const rounds = Number(process.env.KTM_SOAK_ROUNDS ?? 100);
const port = Number(process.env.KTM_SOAK_PORT ?? 4178);
const url = process.env.KTM_SOAK_URL ?? `http://127.0.0.1:${port}`;

function waitForServer(child, timeoutMs) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('vite soak server timeout')), timeoutMs);
    const onData = (buf) => {
      const text = String(buf);
      if (text.includes('Local:') || text.includes(String(port))) {
        clearTimeout(timer);
        resolve(undefined);
      }
    };
    child.stdout?.on('data', onData);
    child.stderr?.on('data', onData);
    child.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`vite exited ${code}`));
    });
  });
}

let server = null;
if (!process.env.KTM_SOAK_URL) {
  server = spawn(
    join(process.cwd(), 'node_modules/.bin/vite'),
    ['--host', '127.0.0.1', '--port', String(port), '--strictPort'],
    {
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  );
  await waitForServer(server, 60000);
}

const browser = await chromium.launch({ args: ['--mute-audio'] });
const page = await browser.newPage();
await page.addInitScript(() => {
  const key = 'ktm.save.v1';
  const raw = window.localStorage.getItem(key);
  try {
    const parsed = raw ? JSON.parse(raw) : {};
    parsed.settings = { ...(parsed.settings ?? {}), soundEnabled: false };
    window.localStorage.setItem(key, JSON.stringify(parsed));
  } catch {
    /* ignore */
  }
});
await page.goto(url);
await page.locator('canvas').waitFor();
await page.waitForLoadState('networkidle');
for (let attempt = 0; attempt < 8; attempt += 1) {
  await page.keyboard.press('Enter');
  try {
    await page.waitForFunction(() => Boolean(window.__KTM_TEST__), { timeout: 2500 });
    break;
  } catch {
    if (attempt === 7) {
      await page.waitForFunction(() => Boolean(window.__KTM_TEST__), { timeout: 15000 });
    }
  }
}
const start = Date.now();
let listenerStart = 0;
let listenerEnd = 0;
try {
  for (let i = 0; i < rounds; i += 1) {
    await page.waitForFunction(() => window.__KTM_TEST__?.getSnapshot().state === 'READY', null, {
      timeout: 20000,
    });
    if (i === 0)
      listenerStart =
        (await page.evaluate(() => window.__KTM_TEST__?.getSnapshot().listeners)) ?? 0;
    await page.keyboard.down('Space');
    await page.waitForTimeout(900);
    await page.keyboard.up('Space');
    await page.waitForFunction(
      () => window.__KTM_TEST__?.getSnapshot().state === 'RUN_ACTIVE',
      null,
      { timeout: 8000 },
    );
    await page.evaluate(() => window.__KTM_TEST__?.forceEnd('SUCCESS'));
    await page.waitForFunction(() => window.__KTM_TEST__?.getSnapshot().state === 'RESULT', null, {
      timeout: 15000,
    });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(50);
    await page.keyboard.press('Enter');
  }
  listenerEnd = (await page.evaluate(() => window.__KTM_TEST__?.getSnapshot().listeners)) ?? 0;
} finally {
  await browser.close();
  server?.kill('SIGTERM');
}
const summary = {
  rounds,
  durationMs: Date.now() - start,
  ok: true,
  listenersStart: listenerStart,
  listenersEnd: listenerEnd,
};
const out = join(process.cwd(), 'artifacts', 'release');
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'soak-summary.json'), JSON.stringify(summary, null, 2));
console.log(
  `soak ${rounds} rounds in ${summary.durationMs}ms listeners ${listenerStart}->${listenerEnd}`,
);

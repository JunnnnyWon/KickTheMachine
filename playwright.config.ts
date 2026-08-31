import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  testIgnore:
    /production\.spec\.ts|baseline-runtime\.spec\.ts|visual\.spec\.ts|playability-soak\.spec\.ts/,
  timeout: 45000,
  fullyParallel: true,
  // Running seven real-time Phaser canvases on the same host can starve each
  // page below 10 FPS and turn timing assertions into host-load assertions.
  // Two workers keep both engines exercised concurrently without slowing the
  // game clock below the supported playability envelope.
  workers: 2,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions: {
      args: ['--mute-audio'],
    },
  },
  webServer: {
    command: 'npm run dev -- --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: { args: ['--mute-audio'] },
      },
    },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});

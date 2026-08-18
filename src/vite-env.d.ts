/// <reference types="vite/client" />

export {};

declare global {
  const __APP_VERSION__: string;
  const __GIT_SHA__: string;
  const __KTM_ENABLE_TEST_HOOKS__: boolean;

  interface Window {
    __KTM_TEST__?: {
      getSnapshot(): Readonly<{
        state: string;
        seed: number;
        playerX: number;
        shutterGap: number;
        weight: number;
        coins: number;
      }>;
      forceEnd(reason: 'SUCCESS' | 'SHUTTER'): void;
      grantCoins(amount: number): void;
      setSeed(seed: number): void;
    };
  }
}

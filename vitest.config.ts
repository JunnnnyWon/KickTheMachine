import { defineConfig } from 'vitest/config';

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify('1.3.0'),
    __GIT_SHA__: JSON.stringify('test'),
    __KTM_ENABLE_TEST_HOOKS__: JSON.stringify(true),
  },
  test: {
    environment: 'node',
    include: ['src/tests/**/*.test.ts'],
  },
});

import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => ({
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify('1.0.0'),
    __GIT_SHA__: JSON.stringify(process.env['VITE_GIT_SHA'] ?? 'dev'),
    __KTM_ENABLE_TEST_HOOKS__: JSON.stringify(mode !== 'production'),
  },
  server: {
    host: '0.0.0.0',
  },
  preview: {
    host: '0.0.0.0',
  },
}));

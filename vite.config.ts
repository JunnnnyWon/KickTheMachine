import { defineConfig, type Plugin } from 'vite';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';

function stagingAssetPlugin(): Plugin {
  const buildRoot = resolve(process.env.KTM_ASSET_BUILD_ROOT ?? 'artifacts/asset-build/art-v2-r2');
  const mime: Record<string, string> = {
    '.webp': 'image/webp',
    '.json': 'application/json',
  };
  return {
    name: 'ktm-art-staging-preview',
    configureServer(server) {
      server.middlewares.use('/__ktm_asset_staging__', (request, response, next) => {
        const requestPath = decodeURIComponent((request.url ?? '').split('?')[0] ?? '');
        const match = requestPath.match(
          /^\/assets\/images\/(player|world|ui|vfx|background)\/(.+\.(?:webp|json))$/,
        );
        if (!match) {
          next();
          return;
        }
        const [, area, file] = match;
        const mappedArea = area === 'background' ? 'background' : 'atlases';
        const mappedFile = area === 'background' ? file : file;
        const candidate = join(buildRoot, mappedArea, mappedFile);
        if (!existsSync(candidate)) {
          next();
          return;
        }
        response.statusCode = 200;
        response.setHeader('Content-Type', mime[extname(candidate)] ?? 'application/octet-stream');
        response.end(readFileSync(candidate));
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify('1.3.0'),
    __GIT_SHA__: JSON.stringify(process.env['VITE_GIT_SHA'] ?? 'dev'),
    __KTM_ENABLE_TEST_HOOKS__: JSON.stringify(mode !== 'production'),
  },
  plugins: [mode === 'production' ? undefined : stagingAssetPlugin()].filter(Boolean) as Plugin[],
  server: {
    host: '0.0.0.0',
  },
  preview: {
    host: '0.0.0.0',
  },
}));

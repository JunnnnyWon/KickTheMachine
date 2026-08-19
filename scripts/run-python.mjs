import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
if (args.length === 0) {
  console.error('usage: node scripts/run-python.mjs <script.py> [...args]');
  process.exit(1);
}
const result = spawnSync('python3', args, {
  stdio: 'inherit',
  cwd: root,
  env: {
    ...process.env,
    PYTHONPATH: resolve(root, 'scripts/asset-pipeline'),
  },
});
if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}
process.exit(result.status ?? 1);

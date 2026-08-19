import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, relative } from 'node:path';
import { gzipSync } from 'node:zlib';

const ROOT = process.cwd();
const DIST = join(ROOT, 'dist');
const SRC = join(ROOT, 'src');
const OUT = join(ROOT, 'artifacts', 'baseline');

function walk(dir) {
  /** @type {string[]} */
  const files = [];
  if (!existsSync(dir)) return files;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else files.push(full);
  }
  return files;
}

function gzipSize(buf) {
  return gzipSync(buf).length;
}

function scanPlaceholders() {
  const files = walk(SRC).filter((file) => file.endsWith('.ts'));
  /** @type {Array<{ file: string, line: number, text: string }>} */
  const hits = [];
  const needles = [
    'createPlaceholder',
    'placeholderSpecs',
    'createAllPlaceholderTextures',
    'procedural',
  ];
  for (const file of files) {
    const lines = readFileSync(file, 'utf8').split('\n');
    lines.forEach((text, index) => {
      if (needles.some((needle) => text.includes(needle))) {
        hits.push({
          file: relative(ROOT, file),
          line: index + 1,
          text: text.trim(),
        });
      }
    });
  }
  return hits;
}

function distInventory() {
  if (!existsSync(DIST)) {
    throw new Error('dist/ is missing. Run npm run build first.');
  }
  const files = walk(DIST).filter((file) => !file.endsWith('.gitkeep'));
  const imageExt = new Set(['.png', '.webp', '.jpg', '.jpeg', '.gif', '.svg']);
  const audioExt = new Set(['.mp3', '.m4a', '.ogg', '.wav']);
  /** @type {Array<{ path: string, bytes: number, gzipBytes: number, kind: string }>} */
  const records = [];
  let jsGzip = 0;
  let imageBytes = 0;
  let audioBytes = 0;
  let totalBytes = 0;
  let totalGzip = 0;
  for (const file of files) {
    const buf = readFileSync(file);
    const gz = gzipSize(buf);
    const ext = extname(file).toLowerCase();
    let kind = 'other';
    if (ext === '.js') {
      kind = 'js';
      jsGzip += gz;
    } else if (ext === '.css') kind = 'css';
    else if (ext === '.html') kind = 'html';
    else if (imageExt.has(ext)) {
      kind = 'image';
      imageBytes += buf.length;
    } else if (audioExt.has(ext)) {
      kind = 'audio';
      audioBytes += buf.length;
    }
    totalBytes += buf.length;
    totalGzip += gz;
    records.push({
      path: relative(DIST, file),
      bytes: buf.length,
      gzipBytes: gz,
      kind,
    });
  }
  return {
    files: records,
    totals: {
      fileCount: records.length,
      bytes: totalBytes,
      gzipBytes: totalGzip,
      jsGzipBytes: jsGzip,
      imageBytes,
      audioBytes,
    },
  };
}

function gitSha() {
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  } catch {
    return 'unknown';
  }
}

function tagName() {
  try {
    return execFileSync('git', ['describe', '--tags', '--exact-match'], {
      encoding: 'utf8',
    }).trim();
  } catch {
    return null;
  }
}

mkdirSync(OUT, { recursive: true });

const inventory = distInventory();
const placeholders = scanPlaceholders();
const hookInJs = inventory.files
  .filter((file) => file.kind === 'js')
  .some((file) => readFileSync(join(DIST, file.path), 'utf8').includes('__KTM_TEST__'));

const bundle = {
  measuredAt: new Date().toISOString(),
  gitSha: gitSha(),
  tag: tagName(),
  node: process.version,
  inventory,
  productionContainsTestHook: hookInJs,
  placeholderScan: placeholders,
};
writeFileSync(join(OUT, 'bundle-sizes.json'), JSON.stringify(bundle, null, 2));

if (process.env.KTM_SKIP_RUNTIME !== '1') {
  execFileSync('npx', ['playwright', 'test', '-c', 'playwright.baseline.config.ts'], {
    stdio: 'inherit',
    cwd: ROOT,
  });
}

console.log(`Wrote ${join(OUT, 'bundle-sizes.json')}`);
console.log(
  `JS gzip ${inventory.totals.jsGzipBytes} bytes; dist gzip ${inventory.totals.gzipBytes} bytes`,
);
console.log(`Placeholder scan hits: ${placeholders.length}`);

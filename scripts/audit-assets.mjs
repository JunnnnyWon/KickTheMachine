import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';
import { gzipSync } from 'node:zlib';

const ROOT = process.cwd();
const ASSET_ROOT = join(ROOT, 'public', 'assets');
const LICENSE = join(ROOT, 'ASSET_LICENSES.md');

function walk(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

const manifest = JSON.parse(readFileSync(join(ASSET_ROOT, 'manifest.json'), 'utf8'));
const declared = new Set([...manifest.images, ...manifest.audio, 'manifest.json']);
const errors = [];

for (const rel of declared) {
  if (rel === 'manifest.json') continue;
  const full = join(ASSET_ROOT, rel);
  if (!existsSync(full)) errors.push(`missing ${rel}`);
}

const files = walk(ASSET_ROOT).filter((file) => !file.endsWith('.gitkeep'));
for (const file of files) {
  const rel = relative(ASSET_ROOT, file).replaceAll('\\', '/');
  if (rel !== rel.toLowerCase()) errors.push(`non-lowercase path ${rel}`);
  if (!declared.has(rel) && rel !== 'manifest.json') errors.push(`unused file ${rel}`);
  if (['.png', '.webp', '.jpg'].includes(extname(file).toLowerCase())) {
    const buf = readFileSync(file);
    if (buf[0] === 0x89 && buf[1] === 0x50) {
      const w = buf.readUInt32BE(16);
      const h = buf.readUInt32BE(20);
      if (w > 2048 || h > 2048) errors.push(`oversized ${rel} ${w}x${h}`);
    }
  }
  if (rel.includes('promo') || rel.includes('marketing') || rel.includes('player-bag')) {
    errors.push(`optional/marketing file in runtime ${rel}`);
  }
}

let gzipTotal = 0;
for (const file of files) gzipTotal += gzipSync(readFileSync(file)).length;
if (gzipTotal > 8 * 1024 * 1024) errors.push(`gzip assets ${gzipTotal} exceed 8MB`);

const license = existsSync(LICENSE) ? readFileSync(LICENSE, 'utf8') : '';
for (const rel of [...manifest.images, ...manifest.audio]) {
  if (!license.includes(rel) && !license.includes(rel.split('/').pop() ?? '')) {
    errors.push(`license missing for ${rel}`);
  }
}

const boot = readFileSync(join(ROOT, 'src/scenes/BootScene.ts'), 'utf8');
if (boot.includes('createAllPlaceholderTextures')) {
  errors.push('BootScene still creates all placeholders on the normal path');
}

const atlases = [
  ['player', 44],
  ['world', 33],
  ['ui', 12],
  ['vfx', 6],
];
for (const [name, count] of atlases) {
  const jsonPath = join(ASSET_ROOT, 'images', name, `${name}-atlas.json`);
  const atlas = JSON.parse(readFileSync(jsonPath, 'utf8'));
  const keys = Object.keys(atlas.frames ?? {});
  if (keys.length !== count) errors.push(`${name} atlas frames ${keys.length} != ${count}`);
  for (const frame of Object.values(atlas.frames ?? {})) {
    if (frame.rotated || frame.trimmed) errors.push(`${name} atlas has rotated/trimmed frame`);
  }
}

const game = readFileSync(join(ROOT, 'src/scenes/GameScene.ts'), 'utf8');
if (game.includes('animationcomplete')) {
  errors.push('GameScene must not listen to animationcomplete');
}

if (errors.length > 0) {
  console.error(errors.map((item) => `- ${item}`).join('\n'));
  process.exit(1);
}
console.log(`audit:assets ok; gzip ~${gzipTotal} bytes; files ${files.length}`);

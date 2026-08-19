import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { deflateSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'public', 'assets');
const SKIP_IMAGES = existsSync(join(ROOT, 'artifacts/asset-build/asset-lock.json'));
if (SKIP_IMAGES) {
  console.log('Skipping raster generation; grok asset lock is present.');
}

const C = {
  navy: [0x17, 0x36, 0x5d, 255],
  blue: [0x4f, 0x81, 0xbd, 255],
  gold: [0xf2, 0xc8, 0x11, 255],
  red: [0xef, 0x44, 0x44, 255],
  white: [0xf8, 0xfa, 0xfc, 255],
  ink: [0x1f, 0x29, 0x37, 255],
  skin: [0xe8, 0xc4, 0xa0, 255],
  orange: [0xc4, 0x5c, 0x26, 255],
  green: [0x2e, 0x8b, 0x57, 255],
  shelf: [0x3d, 0x2c, 0x22, 255],
  clear: [0, 0, 0, 0],
};

const SNACKS = [
  ['gum_pack', C.white, 'circle'],
  ['cola_can', C.red, 'circle'],
  ['chips_bag', C.gold, 'circle'],
  ['choco_bar', C.orange, 'circle'],
  ['cookie_box', C.blue, 'circle'],
  ['energy_can', C.blue, 'diamond'],
  ['donut_box', C.blue, 'diamond'],
  ['icecream_cup', C.blue, 'diamond'],
  ['golden_chips', [0x70, 0x30, 0xa0, 255], 'star'],
  ['mystery_snack', [0x70, 0x30, 0xa0, 255], 'star'],
  ['diamond_soda', C.gold, 'crown'],
  ['jackpot_crate', C.gold, 'crown'],
];

const OBSTACLES = [
  ['can', 48, 30],
  ['puddle', 110, 18],
  ['box', 82, 72],
  ['sign', 64, 96],
  ['cart', 108, 92],
];

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j += 1) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const t = Buffer.from(type);
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const crcBuf = Buffer.concat([t, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(crcBuf));
  return Buffer.concat([len, crcBuf, crc]);
}

function encodePng(width, height, rgba) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (width * 4 + 1)] = 0;
    Buffer.from(rgba.buffer, rgba.byteOffset + y * width * 4, width * 4).copy(
      raw,
      y * (width * 4 + 1) + 1,
    );
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function canvas(w, h, fill = C.clear) {
  const data = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i += 1) data.set(fill, i * 4);
  return { w, h, data };
}

function setPx(img, x, y, color) {
  if (x < 0 || y < 0 || x >= img.w || y >= img.h) return;
  img.data.set(color, (y * img.w + x) * 4);
}

function fillRect(img, x, y, w, h, color) {
  const x0 = Math.max(0, Math.floor(x));
  const y0 = Math.max(0, Math.floor(y));
  const x1 = Math.min(img.w, Math.ceil(x + w));
  const y1 = Math.min(img.h, Math.ceil(y + h));
  for (let yy = y0; yy < y1; yy += 1) {
    for (let xx = x0; xx < x1; xx += 1) setPx(img, xx, yy, color);
  }
}

function fillCircle(img, cx, cy, r, color) {
  const rr = r * r;
  for (let y = -r; y <= r; y += 1) {
    for (let x = -r; x <= r; x += 1) {
      if (x * x + y * y <= rr) setPx(img, cx + x, cy + y, color);
    }
  }
}

function strokeRect(img, x, y, w, h, color, t = 2) {
  fillRect(img, x, y, w, t, color);
  fillRect(img, x, y + h - t, w, t, color);
  fillRect(img, x, y, t, h, color);
  fillRect(img, x + w - t, y, t, h, color);
}

function drawPlayer(state, frame) {
  const img = canvas(96, 128);
  const bob = state === 'run' ? (frame % 2 === 0 ? -2 : 2) : 0;
  const kick = state === 'kick' ? frame * 3 : 0;
  const squat = state === 'charge' ? 6 + (frame % 3) : state === 'jump' ? -10 : 0;
  const bodyY = 40 + squat + bob;
  fillCircle(img, 48, 28 + bob, 12, C.skin);
  fillRect(img, 36, bodyY, 24, 40, C.blue);
  fillRect(img, 38, bodyY + 8, 8, 28, C.navy);
  const leg = state === 'run' ? (frame % 4) * 3 - 4 : 0;
  fillRect(img, 38 - leg, bodyY + 38, 8, 28, C.ink);
  fillRect(img, 50 + leg, bodyY + 38, 8, 28, C.ink);
  fillRect(img, 28 - kick, bodyY + 6, 10, 8, C.skin);
  fillRect(img, 58 + kick, bodyY + 6, 10, 8, C.skin);
  if (state === 'stumble') fillRect(img, 20, 20, 56, 8, C.red);
  if (state === 'win') fillRect(img, 40, 8, 16, 8, C.gold);
  if (state === 'caught') fillRect(img, 8, 0, 80, 12, C.red);
  strokeRect(img, 1, 1, 94, 126, C.ink, 2);
  return img;
}

function drawMachine(state) {
  const img = canvas(192, 256);
  fillRect(img, 16, 8, 160, 240, C.orange);
  fillRect(img, 32, 28, 128, 140, state === 'empty' ? C.ink : C.navy);
  fillRect(img, 40, 180, 112, 40, C.ink);
  if (state === 'charging' || state === 'impact') fillRect(img, 48, 48, 96, 16, C.gold);
  if (state === 'damaged') fillRect(img, 24, 40, 20, 80, C.red);
  if (state === 'impact') fillRect(img, 70, 70, 52, 52, C.white);
  strokeRect(img, 16, 8, 160, 240, C.ink, 3);
  return img;
}

function drawShutter(state) {
  const img = canvas(80, 720);
  const color =
    state === 'catch'
      ? C.red
      : state === 'danger'
        ? C.orange
        : state === 'warning'
          ? C.gold
          : C.navy;
  fillRect(img, 8, 0, 64, 720, color);
  for (let y = 0; y < 720; y += 24) fillRect(img, 8, y, 64, 2, C.ink);
  strokeRect(img, 8, 0, 64, 720, C.ink, 3);
  return img;
}

function drawSnack(color, icon) {
  const img = canvas(48, 48);
  fillRect(img, 4, 4, 40, 40, color);
  strokeRect(img, 4, 4, 40, 40, C.ink, 3);
  if (icon === 'circle') fillCircle(img, 24, 24, 8, C.white);
  if (icon === 'diamond') {
    fillRect(img, 20, 12, 8, 24, C.white);
    fillRect(img, 12, 20, 24, 8, C.white);
  }
  if (icon === 'star' || icon === 'crown') {
    fillRect(img, 22, 10, 4, 28, C.gold);
    fillRect(img, 10, 22, 28, 4, C.gold);
  }
  return img;
}

function drawObstacle(w, h, triggered) {
  const img = canvas(w, h);
  fillRect(img, 0, 0, w, h, triggered ? [0x6b, 0x72, 0x80, 255] : [0x9c, 0xa3, 0xaf, 255]);
  strokeRect(img, 0, 0, w, h, triggered ? C.ink : C.red, 3);
  if (!triggered) fillRect(img, 4, 4, 8, 8, C.red);
  return img;
}

function drawIcon(kind) {
  const img = canvas(64, 64);
  fillRect(img, 4, 4, 56, 56, C.white);
  strokeRect(img, 4, 4, 56, 56, C.ink, 3);
  if (kind === 'pause') {
    fillRect(img, 20, 16, 8, 32, C.navy);
    fillRect(img, 36, 16, 8, 32, C.navy);
  } else if (kind === 'mute') {
    fillRect(img, 16, 24, 20, 16, C.navy);
    fillRect(img, 40, 18, 8, 28, C.red);
  } else if (kind === 'sound') {
    fillRect(img, 16, 24, 16, 16, C.navy);
    fillRect(img, 36, 16, 4, 32, C.blue);
  } else if (kind === 'motion') {
    fillRect(img, 16, 30, 32, 6, C.blue);
  } else if (kind === 'value') {
    fillRect(img, 20, 16, 24, 32, C.gold);
  } else if (kind === 'load') {
    fillRect(img, 18, 12, 28, 40, C.orange);
  } else {
    fillRect(img, 16, 16, 32, 32, C.red);
  }
  return img;
}

function drawVfx(kind) {
  const img = canvas(48, 48);
  if (kind === 'dust') fillCircle(img, 24, 24, 10, [0x9c, 0xa3, 0xaf, 180]);
  if (kind === 'spark') fillRect(img, 22, 4, 4, 40, C.gold);
  if (kind === 'ring') strokeRect(img, 6, 6, 36, 36, C.gold, 4);
  if (kind === 'star') {
    fillRect(img, 22, 6, 4, 36, C.gold);
    fillRect(img, 6, 22, 36, 4, C.gold);
  }
  if (kind === 'crown') fillRect(img, 8, 20, 32, 16, C.gold);
  if (kind === 'warning') fillRect(img, 20, 8, 8, 32, C.red);
  return img;
}

function pack(frames, sheetW) {
  let x = 0;
  let y = 0;
  let rowH = 0;
  let maxX = 0;
  const placed = [];
  for (const frame of frames) {
    if (x + frame.img.w > sheetW) {
      x = 0;
      y += rowH;
      rowH = 0;
    }
    placed.push({ ...frame, x, y });
    x += frame.img.w;
    rowH = Math.max(rowH, frame.img.h);
    maxX = Math.max(maxX, x);
  }
  const width = Math.max(1, maxX);
  const height = y + rowH;
  const sheet = canvas(width, height);
  const jsonFrames = {};
  for (const frame of placed) {
    for (let yy = 0; yy < frame.img.h; yy += 1) {
      for (let xx = 0; xx < frame.img.w; xx += 1) {
        const i = (yy * frame.img.w + xx) * 4;
        setPx(sheet, frame.x + xx, frame.y + yy, frame.img.data.slice(i, i + 4));
      }
    }
    jsonFrames[frame.name] = {
      frame: { x: frame.x, y: frame.y, w: frame.img.w, h: frame.img.h },
      rotated: false,
      trimmed: false,
      spriteSourceSize: { x: 0, y: 0, w: frame.img.w, h: frame.img.h },
      sourceSize: { w: frame.img.w, h: frame.img.h },
      pivot: { x: 0.5, y: 1 },
    };
  }
  return {
    sheet,
    json: { frames: jsonFrames, meta: { size: { w: width, h: height }, scale: '1' } },
  };
}

function writePng(path, img) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, encodePng(img.w, img.h, img.data));
}

function writeAtlas(pngPath, jsonPath, frames, sheetW) {
  const packed = pack(frames, sheetW);
  writePng(pngPath, packed.sheet);
  mkdirSync(dirname(jsonPath), { recursive: true });
  packed.json.meta.image = pngPath.split('/').pop();
  writeFileSync(jsonPath, JSON.stringify(packed.json));
}

function writeWav(path, samples, sampleRate = 44100) {
  const data = Buffer.alloc(samples.length * 2);
  for (let i = 0; i < samples.length; i += 1) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    data.writeInt16LE(Math.round(v * 32000), i * 2);
  }
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, Buffer.concat([header, data]));
}

function tone(freq, ms, vol = 0.4) {
  const sr = 44100;
  const n = Math.floor((sr * ms) / 1000);
  const samples = new Float32Array(n);
  for (let i = 0; i < n; i += 1) {
    const env = Math.min(1, i / 200) * Math.min(1, (n - i) / 400);
    samples[i] = Math.sin((2 * Math.PI * freq * i) / sr) * vol * env;
  }
  return samples;
}

function concat(parts) {
  let len = 0;
  for (const part of parts) len += part.length;
  const out = new Float32Array(len);
  let o = 0;
  for (const part of parts) {
    out.set(part, o);
    o += part.length;
  }
  return out;
}

const playerStates = [
  ['idle', 4],
  ['charge', 6],
  ['kick', 6],
  ['run', 8],
  ['jump', 3],
  ['stumble', 5],
  ['win', 6],
  ['caught', 6],
];

const playerFrames = [];
for (const [state, count] of playerStates) {
  for (let i = 0; i < count; i += 1) {
    playerFrames.push({ name: `player-${state}-${i}`, img: drawPlayer(state, i) });
  }
}

const worldFrames = [
  { name: 'machine-idle', img: drawMachine('idle') },
  { name: 'machine-charging', img: drawMachine('charging') },
  { name: 'machine-impact', img: drawMachine('impact') },
  { name: 'machine-damaged', img: drawMachine('damaged') },
  { name: 'machine-empty', img: drawMachine('empty') },
  { name: 'shutter-far', img: drawShutter('far') },
  { name: 'shutter-warning', img: drawShutter('warning') },
  { name: 'shutter-danger', img: drawShutter('danger') },
  { name: 'shutter-catch', img: drawShutter('catch') },
  {
    name: 'exit-idle',
    img: (() => {
      const img = canvas(48, 160);
      fillRect(img, 0, 0, 48, 160, C.green);
      strokeRect(img, 0, 0, 48, 160, C.ink, 3);
      fillRect(img, 16, 60, 16, 80, C.ink);
      return img;
    })(),
  },
  {
    name: 'exit-open',
    img: (() => {
      const img = canvas(48, 160);
      fillRect(img, 0, 0, 48, 160, C.gold);
      strokeRect(img, 0, 0, 48, 160, C.ink, 3);
      return img;
    })(),
  },
  {
    name: 'ground-tile',
    img: (() => {
      const img = canvas(64, 64);
      fillRect(img, 0, 0, 64, 64, C.shelf);
      strokeRect(img, 0, 0, 64, 64, C.ink, 2);
      return img;
    })(),
  },
];
for (const [id, color, icon] of SNACKS) {
  worldFrames.push({ name: `snack-${id}`, img: drawSnack(color, icon) });
}
for (const [id, w, h] of OBSTACLES) {
  worldFrames.push({ name: `obstacle-${id}-active`, img: drawObstacle(w, h, false) });
  worldFrames.push({ name: `obstacle-${id}-triggered`, img: drawObstacle(w, h, true) });
}

const uiFrames = ['pause', 'mute', 'sound', 'motion', 'value', 'load', 'danger'].map((kind) => ({
  name: `icon-${kind}`,
  img: drawIcon(kind),
}));
const vfxFrames = ['dust', 'spark', 'ring', 'star', 'crown', 'warning'].map((kind) => ({
  name: `vfx-${kind}`,
  img: drawVfx(kind),
}));

if (!SKIP_IMAGES) {
  writeAtlas(
    join(OUT, 'images/player/player-atlas.png'),
    join(OUT, 'images/player/player-atlas.json'),
    playerFrames,
    768,
  );
  writeAtlas(
    join(OUT, 'images/world/world-atlas.png'),
    join(OUT, 'images/world/world-atlas.json'),
    worldFrames,
    1024,
  );
  writeAtlas(
    join(OUT, 'images/ui/ui-atlas.png'),
    join(OUT, 'images/ui/ui-atlas.json'),
    uiFrames,
    256,
  );
  writeAtlas(
    join(OUT, 'images/vfx/vfx-atlas.png'),
    join(OUT, 'images/vfx/vfx-atlas.json'),
    vfxFrames,
    256,
  );
}

function bg(kind) {
  const img = canvas(
    256,
    720,
    kind === 'far' ? C.navy : kind === 'mid' ? [0x2a, 0x1c, 0x16, 255] : C.clear,
  );
  if (kind === 'far') {
    for (let i = 0; i < 8; i += 1) fillRect(img, 20 + i * 28, 80 + (i % 3) * 40, 16, 200, C.ink);
  }
  if (kind === 'mid') {
    for (let i = 0; i < 5; i += 1) fillRect(img, 10 + i * 50, 240, 40, 280, C.shelf);
  }
  if (kind === 'near') {
    fillRect(img, 0, 640, 256, 80, [0x4a, 0x38, 0x28, 180]);
    for (let i = 0; i < 8; i += 1) fillRect(img, i * 32, 660, 2, 40, C.ink);
  }
  return img;
}
if (!SKIP_IMAGES) {
  writePng(join(OUT, 'images/background/bg-far.png'), bg('far'));
  writePng(join(OUT, 'images/background/bg-mid.png'), bg('mid'));
  writePng(join(OUT, 'images/background/bg-near.png'), bg('near'));
}

const sfx = {
  'charge-loop': tone(180, 400, 0.25),
  'perfect-ding': tone(880, 180, 0.35),
  'kick-hit': concat([tone(140, 80, 0.5), tone(90, 120, 0.4)]),
  'alarm-loop': tone(220, 500, 0.2),
  jump: tone(420, 120, 0.3),
  'collect-common': tone(520, 90, 0.28),
  'collect-rare': tone(640, 110, 0.3),
  'collect-epic': tone(760, 140, 0.32),
  'collect-legendary': concat([tone(920, 80, 0.35), tone(1200, 120, 0.3)]),
  stumble: tone(110, 180, 0.4),
  'shutter-pulse': tone(160, 140, 0.28),
  success: concat([tone(660, 120, 0.35), tone(880, 180, 0.3)]),
  'fail-slam': tone(70, 280, 0.55),
  'ui-click': tone(500, 80, 0.25),
};

const audioDir = join(OUT, 'audio');
mkdirSync(audioDir, { recursive: true });
for (const [name, samples] of Object.entries(sfx)) {
  const wav = join(audioDir, `${name}.wav`);
  const mp3 = join(audioDir, `${name}.mp3`);
  writeWav(wav, samples);
  const result = spawnSync(
    'ffmpeg',
    ['-y', '-i', wav, '-codec:a', 'libmp3lame', '-q:a', '6', '-ar', '44100', mp3],
    { stdio: 'pipe' },
  );
  if (result.status !== 0) {
    throw new Error(`ffmpeg failed for ${name}: ${result.stderr?.toString() ?? 'unknown'}`);
  }
  unlinkSync(wav);
}

const manifest = {
  images: SKIP_IMAGES
    ? [
        'images/player/player-atlas.webp',
        'images/player/player-atlas.json',
        'images/world/world-atlas.webp',
        'images/world/world-atlas.json',
        'images/ui/ui-atlas.webp',
        'images/ui/ui-atlas.json',
        'images/vfx/vfx-atlas.webp',
        'images/vfx/vfx-atlas.json',
        'images/background/bg-far.webp',
        'images/background/bg-mid.webp',
        'images/background/bg-near.webp',
      ]
    : [
        'images/player/player-atlas.png',
        'images/player/player-atlas.json',
        'images/world/world-atlas.png',
        'images/world/world-atlas.json',
        'images/ui/ui-atlas.png',
        'images/ui/ui-atlas.json',
        'images/vfx/vfx-atlas.png',
        'images/vfx/vfx-atlas.json',
        'images/background/bg-far.png',
        'images/background/bg-mid.png',
        'images/background/bg-near.png',
      ],
  audio: Object.keys(sfx).map((name) => `audio/${name}.mp3`),
};
writeFileSync(join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log('Wrote production assets under public/assets');

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

const ROOT = process.cwd();
const SOURCE = join(ROOT, 'artifacts/asset-source/grok-v1');
const CSV = join(SOURCE, 'metadata/manifest/asset_manifest.csv');
const SELECTED = join(SOURCE, 'selected');
const OUT_JSON = join(ROOT, 'artifacts/asset-build/intake-summary.json');
const REPORT = join(ROOT, 'docs/reports/ASSET_INTAKE_REPORT.md');
const BLOCKERS = join(ROOT, 'docs/reports/ASSET_BLOCKERS.md');

function parseCsv(text) {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter(Boolean);
  const headers = splitCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const cells = splitCsvLine(line);
    const row = {};
    headers.forEach((h, i) => {
      row[h] = cells[i] ?? '';
    });
    return row;
  });
}

function splitCsvLine(line) {
  const out = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  out.push(cur);
  return out;
}

function sha256(file) {
  return createHash('sha256').update(readFileSync(file)).digest('hex');
}

function walk(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

function pngSize(file) {
  const buf = readFileSync(file);
  if (buf[0] !== 0x89 || buf[1] !== 0x50) return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

const rows = parseCsv(readFileSync(CSV, 'utf8'));
const required = rows.filter((r) => r.required.toLowerCase() === 'true');
const optional = rows.filter((r) => r.required.toLowerCase() !== 'true');
const selectedFiles = readdirSync(SELECTED).filter((n) => n.endsWith('.png'));
const selectedSet = new Set(selectedFiles);

const errors = [];
const warnings = [];
const mapped = [];
const missingRequired = [];
const missingOptional = [];

const ids = new Map();
const jobs = new Map();
const keys = new Map();
const lower = new Map();

for (const row of rows) {
  const id = row.asset_id;
  const job = row.job_id;
  const key = row.phaser_key;
  if (ids.has(id)) errors.push(`duplicate asset_id ${id}`);
  ids.set(id, row);
  if (jobs.has(job)) errors.push(`duplicate job_id ${job}`);
  jobs.set(job, row);
  if (key && key !== 'none') {
    if (keys.has(key)) errors.push(`duplicate phaser_key ${key}`);
    keys.set(key, row);
  }
  const file = `${id}.png`;
  const lowerName = file.toLowerCase();
  if (lower.has(lowerName) && lower.get(lowerName) !== file) {
    errors.push(`case conflict ${lower.get(lowerName)} vs ${file}`);
  }
  lower.set(lowerName, file);
  const present = selectedSet.has(file);
  const entry = {
    assetId: id,
    jobId: job,
    required: row.required.toLowerCase() === 'true',
    phaserKey: key,
    atlas: row.atlas,
    width: Number(row.final_width),
    height: Number(row.final_height),
    sourceFile: `artifacts/asset-source/grok-v1/selected/${file}`,
    present,
    sourceSha256: present ? sha256(join(SELECTED, file)) : null,
    sourceSize: present ? pngSize(join(SELECTED, file)) : null,
    model: 'xAI Grok Imagine (image_gen / image_edit)',
    generatedAt: '2026-08-19',
    promptRecord: `artifacts/asset-source/grok-v1/prompts/individual/${job}_${id}.txt`,
    licenseBasis: 'generated-xai-grok-imagine; commercial confirmation PENDING',
    humanApprovedBy: 'PENDING',
    humanApprovedAt: '',
    qaStatus: 'PENDING',
  };
  if (!present) {
    if (entry.required) missingRequired.push(entry);
    else missingOptional.push(entry);
  } else mapped.push(entry);
}

const extraSelected = selectedFiles.filter((name) => !ids.has(name.replace(/\.png$/, '')));
const checksumFile = join(SOURCE, 'checksums-source.sha256');
const checksumLines = existsSync(checksumFile)
  ? readFileSync(checksumFile, 'utf8').trim().split('\n').length
  : 0;

if (required.length !== 98) errors.push(`manifest required count ${required.length} != 98`);
if (optional.length !== 7) errors.push(`manifest optional count ${optional.length} != 7`);
if (missingRequired.length) {
  for (const item of missingRequired)
    errors.push(`missing required ${item.assetId} (${item.jobId})`);
}

const sampledNoWatermark = [
  'player-idle-00',
  'player-kick-03',
  'machine-idle',
  'shutter-far',
  'snack-cola-can',
  'snack-jackpot-crate',
  'obstacle-box-active',
  'background-far',
  'ui-load',
  'promo-app-icon',
];
warnings.push(
  'OCR unavailable; watermark/brand/readable-text status for unsampled files is UNKNOWN pending human contact-sheet review.',
);
warnings.push(
  'ui-load.png matches ui-icon-master (backpack glyph), not a distinct LOAD meter icon. Present and mapped; visual QA PENDING.',
);
warnings.push(
  'Commercial use of xAI Grok Imagine outputs is PENDING human confirmation of current xAI terms. Provenance is recorded, not stamped approved.',
);

mkdirSync(join(ROOT, 'artifacts/asset-build'), { recursive: true });
mkdirSync(join(ROOT, 'docs/reports'), { recursive: true });

const summary = {
  ticket: 'KTM-034',
  sourceRoot: 'artifacts/asset-source/grok-v1',
  baselineCommit: '1b685928d73d37ae0ba6d487e3a1c90d44e65517',
  baselineTag: 'v1.1.0',
  manifestRows: rows.length,
  required: required.length,
  optional: optional.length,
  selectedPngCount: selectedFiles.length,
  mappedRequired: mapped.filter((e) => e.required).length,
  mappedOptional: mapped.filter((e) => !e.required).length,
  missingRequired: missingRequired.map((e) => e.assetId),
  missingOptional: missingOptional.map((e) => e.assetId),
  extraSelected,
  checksumFileCount: checksumLines,
  errors,
  warnings,
  assets: mapped.concat(missingRequired, missingOptional),
};

writeFileSync(OUT_JSON, `${JSON.stringify(summary, null, 2)}\n`);

const blockerBody =
  errors.length === 0
    ? `# ASSET_BLOCKERS

No KTM-034 file-mapping blockers. Required 98/98 selected files exist and map 1:1 to manifest asset IDs.

Open HUMAN APPROVAL items (not auto-cleared):

- Visual contact-sheet approval (watermark/brand/readable text on all 98, not only sampled frames)
- Commercial-use confirmation of xAI Grok Imagine terms
- ui-load icon is a backpack copy of ui-icon-master
`
    : `# ASSET_BLOCKERS

${errors.map((e) => `- ${e}`).join('\n')}
`;

writeFileSync(BLOCKERS, blockerBody);

const report = `# ASSET_INTAKE_REPORT

Ticket: KTM-034  
Date: 2026-08-19  
Baseline tag: \`v1.1.0\` (\`1b68592\`)  
Source freeze: \`artifacts/asset-source/grok-v1/\`  
Checksums: \`artifacts/asset-source/grok-v1/checksums-source.sha256\` (${checksumLines} files)

## Counts

| Class | Manifest | Selected present |
| --- | ---: | ---: |
| Required | ${required.length} | ${mapped.filter((e) => e.required).length} |
| Optional | ${optional.length} | ${mapped.filter((e) => !e.required).length} |
| Extra selected (masters, not runtime) | — | ${extraSelected.length} (${extraSelected.join(', ')}) |
| Drop-folder selected PNG | — | ${selectedFiles.length} |

## Mapping

- Required unmapped: ${missingRequired.length}
- Optional unmapped: ${missingOptional.length}
- Duplicate asset_id / job_id / phaser_key: ${errors.filter((e) => e.startsWith('duplicate')).length}
- Case conflicts: ${errors.filter((e) => e.includes('case')).length}

Snack domain IDs use underscore (\`gum_pack\`); Grok \`asset_id\` / Phaser keys use kebab (\`snack-gum-pack\` / \`snack:gum-pack\`). Mapping is exact (underscore → hyphen), not fuzzy.

## Provenance

- Generator: xAI Grok Imagine (\`image_gen\` / \`image_edit\`), session 2026-08-19
- Prompt records: \`artifacts/asset-source/grok-v1/prompts/\`
- Job index: \`artifacts/asset-source/grok-v1/prompts/GROK_GENERATION_JOBS.jsonl\`
- References: team session masters under \`metadata/references/\` (not third-party packs)
- License field in manifest: \`generated-xai-grok-imagine\`
- Commercial-use confirmation: **PENDING** (HUMAN APPROVAL). Recorded, not invented.

## Visual sample (Codex inspected, not a human sign-off)

Inspected selected frames: ${sampledNoWatermark.join(', ')}.

No Grok watermark, signature, or readable brand/package lettering was visible on those samples. Chroma-green isolation backgrounds are expected and are not watermarks. Remaining frames: **UNKNOWN** without OCR / human contact sheets.

Known session notes (not auto-rejected): shutter-far is a hanging panel; exit includes surrounding wall; \`ui-load\` copies the backpack master; snack 8×8 ahash collisions in the package validator.

## HUMAN APPROVAL

| Item | Status | Approver | Date |
| --- | --- | --- | --- |
| Contact-sheet visual pass | PENDING | — | — |
| xAI commercial terms | PENDING | — | — |
| Optional bag overlay (not in v1.2.0 runtime) | EXCLUDED | — | — |

Codex did not stamp approver names.

## Game source

KTM-034 does not modify \`src/\`. Freeze + reports + \`v1.1.0\` tag / \`phase3/grok-asset-integration\` branch only.

## Errors

${errors.length ? errors.map((e) => `- ${e}`).join('\n') : '- none'}

## Warnings

${warnings.map((w) => `- ${w}`).join('\n')}
`;

writeFileSync(REPORT, report);

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(
  `assets:intake ok required=${summary.mappedRequired}/98 optional=${summary.mappedOptional}/7 extra=${extraSelected.length} checksums=${checksumLines}`,
);

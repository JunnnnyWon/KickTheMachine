import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

const ROOT = process.cwd();
function flagValue(flag, fallback) {
  const index = process.argv.indexOf(flag);
  if (index >= 0 && process.argv[index + 1]) return process.argv[index + 1];
  const inline = process.argv.find((value) => value.startsWith(`${flag}=`));
  return inline ? inline.slice(flag.length + 1) : fallback;
}
const ASSET_VERSION = process.env.KTM_ASSET_VERSION ?? flagValue('--asset-version', 'art-v2');
const BUILD_ROOT =
  process.env.KTM_ASSET_BUILD_ROOT ?? flagValue('--build-root', 'artifacts/asset-build');
const SOURCE = join(ROOT, 'artifacts/asset-source', ASSET_VERSION);
const CSV = join(SOURCE, 'metadata/manifest/asset_manifest.csv');
const SELECTED = join(SOURCE, 'selected');
const OUT_JSON = join(ROOT, BUILD_ROOT, 'intake-summary.json');
const REPORT = join(ROOT, 'docs/reports/ASSET_INTAKE_REPORT.md');
const BLOCKERS = join(ROOT, 'docs/reports/ASSET_BLOCKERS.md');
const isArtV2 = ASSET_VERSION.startsWith('art-v2');
const isArtV2R2 = ASSET_VERSION === 'art-v2-r2';
const ticket = isArtV2R2 ? 'KTM-060 / KTM-062-064' : isArtV2 ? 'KTM-050 / KTM-054' : 'KTM-034';
const generatedAt = isArtV2 ? '2026-08-21' : '2026-08-19';
const baselineTag = isArtV2 ? 'v1.2.0' : 'v1.1.0';
const baselineCommit = isArtV2
  ? '34f655123de27312f4f7664b24c67dc85bac942c'
  : '1b685928d73d37ae0ba6d487e3a1c90d44e65517';
const generatorLabel = isArtV2R2
  ? 'Banli gpt-image-2 first; imagegen fallback only after the recorded R2 retry gate'
  : isArtV2
    ? 'Banli gpt-image-2 first; built-in imagegen only for the recorded near-layer fallback'
    : 'xAI Grok Imagine (image_gen / image_edit)';
const licenseLabel = isArtV2
  ? 'generated-banli-gpt-image-2-or-imagegen; commercial confirmation PENDING'
  : 'generated-xai-grok-imagine';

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
    sourceFile: `artifacts/asset-source/${ASSET_VERSION}/selected/${file}`,
    present,
    sourceSha256: present ? sha256(join(SELECTED, file)) : null,
    sourceSize: present ? pngSize(join(SELECTED, file)) : null,
    model: isArtV2
      ? row.provider === 'imagegen'
        ? 'built-in imagegen / gpt-image-2'
        : 'Banli gpt-image-2'
      : 'xAI Grok Imagine (image_gen / image_edit)',
    generatedAt,
    promptRecord: `artifacts/asset-source/${ASSET_VERSION}/prompts/${job}_${id}.txt`,
    licenseBasis: licenseLabel,
    humanApprovedBy: 'PENDING',
    humanApprovedAt: '',
    qaStatus: row.qaStatus || row.qa_status || 'PENDING',
    provider: row.provider || 'PENDING',
    attempt: Number(row.attempt || 0),
    inputHashes: row.inputHashes || '[]',
    operation: row.operation || 'pending',
    rawOutputHash: row.rawOutputHash || '',
    normalizedOutputHash: row.normalizedOutputHash || '',
    poseSpecHash: row.poseSpecHash || '',
    derivation: row.derivation || 'none',
    failureReason: row.failureReason || '',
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
  ...(isArtV2 ? [] : ['promo-app-icon']),
];
if (isArtV2R2) sampledNoWatermark.length = 0;
warnings.push(
  isArtV2R2
    ? 'R2 has no selected runtime frames yet; all 98 required rows remain blocked pending master and motion approval.'
    : 'OCR unavailable; watermark/brand/readable-text status for unsampled files is UNKNOWN pending human contact-sheet review.',
);
if (!isArtV2) {
  warnings.push(
    'ui-load.png matches ui-icon-master (backpack glyph), not a distinct LOAD meter icon. Present and mapped; visual QA PENDING.',
  );
}
warnings.push(
  isArtV2
    ? 'Commercial use of Banli/imagegen outputs is PENDING human confirmation of applicable terms. Provenance is recorded, not stamped approved.'
    : 'Commercial use of xAI Grok Imagine outputs is PENDING human confirmation of current xAI terms. Provenance is recorded, not stamped approved.',
);

mkdirSync(join(ROOT, BUILD_ROOT), { recursive: true });
mkdirSync(join(ROOT, 'docs/reports'), { recursive: true });

const summary = {
  assetVersion: ASSET_VERSION,
  buildRoot: BUILD_ROOT,
  ticket,
  sourceRoot: `artifacts/asset-source/${ASSET_VERSION}`,
  baselineCommit,
  baselineTag,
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

const r2PilotBlockers = isArtV2R2
  ? `
## Pilot/master blockers

- Banli and imagegen were prompted for 2048×1152 world boards, but every raw world-board provider output is 1672×941. Local resize is packaging-only; accepting an upscale requires human direction.
- All three Banli world boards failed QA. The corrected imagegen world-board and three-strip environment fallbacks are review candidates and remain HUMAN REVIEW PENDING.
- Banli and imagegen player-master draft/correction attempts all failed the adult 4–4.5-head proportion contract. Player master status is BLOCKED_QUALITY and run/kick generation is forbidden.
- Banli environment correction hit the technical retry limit; the corrected imagegen three-strip fallback remains HUMAN REVIEW PENDING. Corrected vending and UI/VFX pilots also remain HUMAN REVIEW PENDING.
- No master, motion pose board, or runtime frame has HUMAN APPROVAL.
`
  : '';

const blockerBody =
  errors.length === 0
    ? `# ASSET_BLOCKERS

No ${ticket} file-mapping blockers. Required 98/98 selected files exist and map 1:1 to manifest asset IDs.

Open HUMAN APPROVAL items (not auto-cleared):

- Visual contact-sheet approval (watermark/brand/readable text on all 98, not only sampled frames)
- Commercial-use confirmation for the selected generated-image providers
- Human visual review of all 98 frames and contact sheets
`
    : `# ASSET_BLOCKERS

R1 status: **REJECTED**. R2 status: **BLOCKED — HUMAN APPROVAL PENDING**.
No R1 frame is auto-promoted into R2 and no placeholder is permitted.

${errors.map((e) => `- ${e}`).join('\n')}
${r2PilotBlockers}
`;

writeFileSync(BLOCKERS, blockerBody);

const visualSample = isArtV2R2
  ? 'No R2 runtime frame is selected yet; master pilots were inspected separately and remain HUMAN REVIEW PENDING.'
  : `Inspected selected frames: ${sampledNoWatermark.join(', ')}.\n\nNo watermark, signature, or readable brand/package lettering was visible on those samples. Chroma-green isolation backgrounds are expected and are not watermarks. Remaining frames: **UNKNOWN** without OCR / human contact sheets.`;

const knownSessionNotes = isArtV2R2
  ? 'Banli and imagegen world-board raw outputs are 1672×941 despite a 2048×1152 request. No local resize is treated as provider generation or approval.'
  : 'shutter-far is a hanging panel; exit includes surrounding wall; snack 8×8 ahash is used as a warning heuristic only.';

const report = `# ASSET_INTAKE_REPORT

Ticket: ${ticket}
Date: ${generatedAt}
Baseline tag: \`${baselineTag}\` (\`${baselineCommit.slice(0, 7)}\`)
Source freeze: \`artifacts/asset-source/${ASSET_VERSION}/\`
Checksums: \`artifacts/asset-source/${ASSET_VERSION}/checksums-source.sha256\` (${checksumLines} files)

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

Snack domain IDs use underscore (\`gum_pack\`); manifest \`asset_id\` / Phaser keys use kebab (\`snack-gum-pack\` / \`snack:gum-pack\`). Mapping is exact (underscore → hyphen), not fuzzy.

## Provenance

- Generator: ${generatorLabel}, session ${generatedAt}
- Prompt records: \`artifacts/asset-source/${ASSET_VERSION}/prompts/\`
- Generation ledger: \`artifacts/asset-source/${ASSET_VERSION}/generation-ledger.json\`
- References: team session masters under \`metadata/references/\` (not third-party packs)
- License field in manifest: \`${licenseLabel}\`
- Commercial-use confirmation: **PENDING** (HUMAN APPROVAL). Recorded, not invented.

## Visual sample (Codex inspected, not a human sign-off)

${visualSample}

Known session notes (not auto-rejected): ${knownSessionNotes}

## HUMAN APPROVAL

| Item | Status | Approver | Date |
| --- | --- | --- | --- |
| Contact-sheet visual pass | PENDING | — | — |
| Generated-image commercial terms | PENDING | — | — |
| Optional bag overlay (not in v1.3.0 runtime) | EXCLUDED | — | — |

Codex did not stamp approver names.

## Game source

${isArtV2 ? 'Art V2 runtime integration preserves gameplay rules, physics constants, save schema, and input contracts.' : 'KTM-034 does not modify `src/`. Freeze + reports + `v1.1.0` tag / `phase3/grok-asset-integration` branch only.'}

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

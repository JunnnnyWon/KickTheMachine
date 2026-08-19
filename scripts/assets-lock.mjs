import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const INTAKE = join(ROOT, 'artifacts/asset-build/intake-summary.json');
const LOCK = join(ROOT, 'artifacts/asset-build/asset-lock.json');
const CHECKSUMS = join(ROOT, 'artifacts/asset-source/grok-v1/checksums-source.sha256');

if (!existsSync(INTAKE)) {
  console.error('Run npm run assets:intake first');
  process.exit(1);
}

const intake = JSON.parse(readFileSync(INTAKE, 'utf8'));
const required = intake.assets.filter((a) => a.required);
const optional = intake.assets.filter((a) => !a.required);
const unmapped = required.filter((a) => !a.present);
if (unmapped.length) {
  console.error(`required unmapped: ${unmapped.map((a) => a.assetId).join(', ')}`);
  process.exit(1);
}

const lock = {
  assetVersion: 'grok-v1',
  baselineTag: 'v1.1.0',
  baselineCommit: intake.baselineCommit,
  sourceChecksumsSha256: createHash('sha256').update(readFileSync(CHECKSUMS)).digest('hex'),
  createdAt: '2026-08-19',
  humanApproval: {
    status: 'PENDING',
    approvedBy: '',
    approvedAt: '',
    notes: 'Codex must not stamp contact-sheet or commercial-terms approval.',
  },
  counts: {
    required: required.length,
    optional: optional.length,
    extraSelected: intake.extraSelected,
  },
  snackIdMap: Object.fromEntries(
    [
      'gum_pack',
      'cola_can',
      'chips_bag',
      'choco_bar',
      'cookie_box',
      'energy_can',
      'donut_box',
      'icecream_cup',
      'golden_chips',
      'mystery_snack',
      'diamond_soda',
      'jackpot_crate',
    ].map((id) => [id, `snack:${id.replaceAll('_', '-')}`]),
  ),
  assets: intake.assets.map((a) => ({
    assetId: a.assetId,
    jobId: a.jobId,
    required: a.required,
    phaserKey: a.phaserKey,
    atlas: a.atlas,
    sourceSha256: a.sourceSha256,
    qaStatus: a.qaStatus,
    humanApprovedBy: a.humanApprovedBy,
  })),
};

mkdirSync(join(ROOT, 'artifacts/asset-build'), { recursive: true });
writeFileSync(LOCK, `${JSON.stringify(lock, null, 2)}\n`);
console.log(`asset-lock.json required=${required.length} optional=${optional.length} unmapped=0`);

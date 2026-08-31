import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
function flagValue(flag, fallback) {
  const index = process.argv.indexOf(flag);
  if (index >= 0 && process.argv[index + 1]) return process.argv[index + 1];
  const inline = process.argv.find((value) => value.startsWith(`${flag}=`));
  return inline ? inline.slice(flag.length + 1) : fallback;
}
const ASSET_VERSION = process.env.KTM_ASSET_VERSION ?? flagValue('--asset-version', 'art-v2');
const isArtV2 = ASSET_VERSION.startsWith('art-v2');
const BUILD_ROOT =
  process.env.KTM_ASSET_BUILD_ROOT ?? flagValue('--build-root', 'artifacts/asset-build');
const INTAKE = join(ROOT, BUILD_ROOT, 'intake-summary.json');
const LOCK = join(ROOT, BUILD_ROOT, 'asset-lock.json');
const CHECKSUMS = join(ROOT, 'artifacts/asset-source', ASSET_VERSION, 'checksums-source.sha256');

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
  assetVersion: ASSET_VERSION,
  baselineTag: intake.baselineTag ?? (isArtV2 ? 'v1.2.0' : 'v1.1.0'),
  baselineCommit: intake.baselineCommit,
  sourceChecksumsSha256: createHash('sha256').update(readFileSync(CHECKSUMS)).digest('hex'),
  createdAt: isArtV2 ? '2026-08-21' : '2026-08-19',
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
    operation: a.operation,
    rawOutputHash: a.rawOutputHash,
    normalizedOutputHash: a.normalizedOutputHash,
    poseSpecHash: a.poseSpecHash,
    derivation: a.derivation,
    failureReason: a.failureReason,
    provider: a.provider,
    model: a.model,
    attempt: a.attempt,
    qaStatus: a.qaStatus,
    humanApprovedBy: a.humanApprovedBy,
  })),
};

mkdirSync(join(ROOT, BUILD_ROOT), { recursive: true });
writeFileSync(LOCK, `${JSON.stringify(lock, null, 2)}\n`);
console.log(`asset-lock.json required=${required.length} optional=${optional.length} unmapped=0`);

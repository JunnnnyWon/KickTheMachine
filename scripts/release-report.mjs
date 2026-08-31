import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const sha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const branch = execFileSync('git', ['branch', '--show-current'], { encoding: 'utf8' }).trim();
const workingTreeDirty =
  execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' }).trim().length > 0;
const packageJson = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8'));
const report = {
  measuredAt: new Date().toISOString(),
  gitSha: sha,
  branch,
  workingTreeDirty,
  version: packageJson.version,
  assetVersion: process.env.KTM_ASSET_VERSION ?? 'art-v2',
  releaseChannel: 'local-rc',
  publicUrl: 'https://kickthemachine.junnnny.kr',
  deploymentPerformed: false,
  productionHook: false,
};
const out = join(process.cwd(), 'artifacts', 'release');
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'release-report.json'), `${JSON.stringify(report, null, 2)}\n`);
const baseline = existsSync(join(process.cwd(), 'artifacts/baseline/bundle-sizes.json'))
  ? JSON.parse(readFileSync(join(process.cwd(), 'artifacts/baseline/bundle-sizes.json'), 'utf8'))
  : null;
writeFileSync(
  join(out, 'perf-summary.json'),
  `${JSON.stringify({ gitSha: sha, baselineBundle: baseline?.inventory?.totals ?? null }, null, 2)}\n`,
);
console.log(`Wrote ${join(out, 'release-report.json')}`);

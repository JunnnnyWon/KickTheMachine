import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const sha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const report = {
  measuredAt: new Date().toISOString(),
  gitSha: sha,
  version: '1.2.0',
  publicUrl: 'https://kickthemachine.junnnny.kr',
  productionHook: false,
};
const out = join(process.cwd(), 'artifacts', 'release');
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'release-report.json'), JSON.stringify(report, null, 2));
const baseline = existsSync(join(process.cwd(), 'artifacts/baseline/bundle-sizes.json'))
  ? JSON.parse(readFileSync(join(process.cwd(), 'artifacts/baseline/bundle-sizes.json'), 'utf8'))
  : null;
writeFileSync(
  join(out, 'perf-summary.json'),
  JSON.stringify({ gitSha: sha, baselineBundle: baseline?.inventory?.totals ?? null }, null, 2),
);
console.log(`Wrote ${join(out, 'release-report.json')}`);

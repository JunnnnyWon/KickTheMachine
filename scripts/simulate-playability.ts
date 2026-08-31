import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PATTERNS } from '../src/data/patterns.ts';
import { PLAYER_START_X } from '../src/data/constants.ts';
import { generateLayout } from '../src/systems/PatternSpawner.ts';
import { analyzePlayability } from '../src/systems/PlayabilityAnalysis.ts';

const speeds = [180, 260, 330];
const goldenSeeds = JSON.parse(
  readFileSync(join(process.cwd(), 'tests/fixtures/golden-seeds.json'), 'utf8'),
) as Array<{ id: string; seed: number; shift: number }>;
const failures: Array<{ scope: string; speed: number; reason?: string }> = [];
const rows: Array<Record<string, unknown>> = [];

for (const pattern of PATTERNS) {
  const obstacles = pattern.obstacles.map((obstacle) => ({
    obstacleId: obstacle.id,
    worldX: PLAYER_START_X - obstacle.d,
  }));
  for (const speed of speeds) {
    const result = analyzePlayability(obstacles, speed);
    rows.push({ scope: pattern.id, speed, feasible: result.feasible, jumps: result.jumpStartsMs });
    if (!result.feasible) failures.push({ scope: pattern.id, speed, reason: result.reason });
  }
}

for (const fixture of goldenSeeds) {
  const layout = generateLayout({
    seed: fixture.seed,
    shift: fixture.shift as 1 | 2 | 3 | 4 | 5,
    luck: 0,
    count: 8,
    firstRound: false,
    perfect: false,
  });
  for (const speed of speeds) {
    const result = analyzePlayability(
      layout.obstacles.map((obstacle) => ({
        obstacleId: obstacle.obstacleId as 'can' | 'puddle' | 'box' | 'sign' | 'cart',
        worldX: obstacle.worldX,
      })),
      speed,
    );
    rows.push({ scope: fixture.id, speed, feasible: result.feasible, jumps: result.jumpStartsMs });
    if (!result.feasible) failures.push({ scope: fixture.id, speed, reason: result.reason });
  }
}

const output = join(process.cwd(), 'artifacts', 'playability');
mkdirSync(output, { recursive: true });
writeFileSync(
  join(output, 'playability-summary.json'),
  JSON.stringify(
    { speeds, patterns: PATTERNS.length, goldenSeeds: goldenSeeds.length, rows, failures },
    null,
    2,
  ),
);
console.log(
  JSON.stringify({
    patterns: PATTERNS.length,
    goldenSeeds: goldenSeeds.length,
    checks: rows.length,
    failures: failures.length,
  }),
);
if (failures.length > 0) process.exit(1);

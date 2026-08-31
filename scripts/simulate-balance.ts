import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { generateLayout } from '../src/systems/PatternSpawner.ts';
import { resolveKick } from '../src/systems/KickSystem.ts';
import { settleRound } from '../src/systems/UpgradeSystem.ts';
import { computeRunSpeed } from '../src/systems/speed.ts';
import { shutterSpeed } from '../src/systems/ShutterSystem.ts';
import { ScoreWeightSystem } from '../src/systems/ScoreWeightSystem.ts';
import { CollisionResolver } from '../src/systems/CollisionResolver.ts';
import { judgeObstacleCrossing } from '../src/systems/ObstacleJudge.ts';
import { analyzePlayability } from '../src/systems/PlayabilityAnalysis.ts';
import {
  EXIT_X,
  GRAVITY_Y,
  GROUND_Y,
  JUMP_VELOCITY,
  PLAYER_START_X,
  RUN_TIMEOUT_MS,
  SHUTTER_CAPTURE_GAP,
  SHUTTER_START_X,
} from '../src/data/constants.ts';
import { OBSTACLE_BY_ID } from '../src/data/obstacles.ts';
import { SeededRng } from '../src/core/SeededRng.ts';
import type { ShiftLevel, SnackId } from '../src/types/game.ts';

const args = process.argv.slice(2);
const seedCount = Number(args[args.indexOf('--seeds') + 1] ?? 2000);
const shifts = (args[args.indexOf('--shifts') + 1] ?? '1,2,3,4,5')
  .split(',')
  .map((value) => Number(value) as ShiftLevel);

type Profile = 'CAUTIOUS' | 'NORMAL' | 'GREEDY';

function chargeMs(profile: Profile): number {
  if (profile === 'CAUTIOUS') return 700;
  if (profile === 'GREEDY') return 1080;
  return 900;
}

function collectChance(profile: Profile, band: string, load: number, shift: ShiftLevel): number {
  if (profile === 'CAUTIOUS') return band === 'ground' || band === 'low' ? 0.7 : 0.12;
  if (profile === 'GREEDY') return 0.95;
  if (shift >= 4 && load > 0.45) return 0.22;
  if (band === 'premium') return 0.32;
  if (band === 'high') return 0.5;
  return 0.78;
}

function simulate(seed: number, shift: ShiftLevel, profile: Profile) {
  const kick = resolveKick(chargeMs(profile), 0);
  const layout = generateLayout({
    seed,
    shift,
    luck: 0,
    count: kick.count,
    firstRound: false,
    perfect: kick.rating === 'PERFECT',
  });
  const rng = new SeededRng(seed ^ 0x9e3779b9);
  const scores = new ScoreWeightSystem();
  scores.reset(0);
  const hits = new CollisionResolver();
  let x = PLAYER_START_X;
  let shutterX = SHUTTER_START_X;
  let t = 0;
  const dt = 16;
  const routeSpeed = computeRunSpeed({
    shoesLevel: 0,
    bagLevel: 0,
    totalWeight: 0,
    stumbleMultiplier: 1,
  });
  const route = analyzePlayability(layout.obstacles, routeSpeed);
  let nextJump = 0;
  let footY = GROUND_Y;
  let velocityY = 0;
  let previousX = x;
  let previousFootY = footY;
  const snackDone = new Set<string>();
  const obstacleDone = new Set<string>();
  while (t < RUN_TIMEOUT_MS) {
    t += dt;
    const speed = computeRunSpeed({
      shoesLevel: 0,
      bagLevel: 0,
      totalWeight: scores.totalWeight(),
      stumbleMultiplier: hits.stumbleMultiplier(t),
    });
    const wasGrounded = footY >= 609.999 && velocityY >= 0;
    if (
      wasGrounded &&
      route.jumpStartsMs[nextJump] !== undefined &&
      t >= route.jumpStartsMs[nextJump]!
    ) {
      velocityY = JUMP_VELOCITY;
      nextJump += 1;
    }
    previousX = x;
    previousFootY = footY;
    x -= speed * (dt / 1000);
    velocityY += GRAVITY_Y * (dt / 1000);
    footY += velocityY * (dt / 1000);
    if (footY >= GROUND_Y) {
      footY = GROUND_Y;
      velocityY = 0;
    }
    shutterX -= shutterSpeed(shift, t / 1000) * (dt / 1000);
    const load = scores.totalWeight() / 9;
    for (const snack of layout.snacks) {
      if (snackDone.has(snack.instanceId)) continue;
      if (Math.abs(x - snack.worldX) > 36) continue;
      if (rng.next() > collectChance(profile, snack.band, load, shift)) {
        snackDone.add(snack.instanceId);
        continue;
      }
      scores.collect({ instanceId: snack.instanceId, snackId: snack.snackId as SnackId, nowMs: t });
      snackDone.add(snack.instanceId);
    }
    for (const obstacle of layout.obstacles) {
      if (obstacleDone.has(obstacle.instanceId)) continue;
      const definition = OBSTACLE_BY_ID[obstacle.obstacleId];
      if (!definition) continue;
      const crossing = judgeObstacleCrossing({
        previousX,
        currentX: x,
        obstacleX: obstacle.worldX,
        previousFootY,
        currentFootY: footY,
        obstacleId: obstacle.obstacleId,
        sensorHeight: definition.sensorHeight,
      });
      if (!crossing.crossed) continue;
      obstacleDone.add(obstacle.instanceId);
      if (crossing.outcome === 'HIT') {
        hits.resolve({
          instanceId: obstacle.instanceId,
          obstacleId: obstacle.obstacleId,
          nowMs: t,
          airborne: crossing.airborne,
          scores,
        });
      }
    }
    if (x <= EXIT_X) break;
    if (shutterX - x <= SHUTTER_CAPTURE_GAP) break;
  }
  const reason =
    x <= EXIT_X ? 'SUCCESS' : shutterX - x <= SHUTTER_CAPTURE_GAP ? 'SHUTTER' : 'TIMEOUT';
  const result = settleRound({
    reason,
    seed,
    shift,
    kickRating: kick.rating,
    runTimeMs: t,
    potentialValue: scores.potentialValue(),
    totalWeight: scores.totalWeight(),
    collectedCount: scores.records.length,
    rarityCounts: scores.rarityCounts(),
    obstacleHits: hits.hitCount,
    bagFullCount: scores.bagRejects,
    shutterGapAtEnd: shutterX - x,
    hasWonOnce: true,
  });
  return { ...result, t, collectedCount: scores.records.length };
}

const profiles: Profile[] = ['CAUTIOUS', 'NORMAL', 'GREEDY'];
const rows = [];
const failing = [];
const times: number[] = [];
for (const shift of shifts) {
  for (const profile of profiles) {
    let wins = 0;
    let coins = 0;
    let time = 0;
    let collected = 0;
    let greedyWinCoins = 0;
    let greedyWinN = 0;
    for (let seed = 1; seed <= seedCount; seed += 1) {
      const result = simulate(seed * 17 + shift, shift, profile);
      if (result.success) {
        wins += 1;
        if (profile === 'GREEDY') {
          greedyWinCoins += result.coinsEarned;
          greedyWinN += 1;
        }
      } else {
        failing.push({ seed, shift, profile, reason: result.reason });
      }
      coins += result.coinsEarned;
      time += result.t;
      collected += result.collectedCount;
      if (profile === 'NORMAL') times.push(result.t);
    }
    rows.push({
      shift,
      profile,
      seeds: seedCount,
      successRate: wins / seedCount,
      avgCoins: coins / seedCount,
      avgTimeMs: time / seedCount,
      avgCollected: collected / seedCount,
      greedyWinAvgCoins: greedyWinN ? greedyWinCoins / greedyWinN : 0,
    });
  }
}

const targets: Record<number, [number, number]> = {
  1: [0.65, 0.85],
  2: [0.55, 0.75],
  3: [0.45, 0.65],
  4: [0.3, 0.5],
  5: [0.2, 0.4],
};

const checks: string[] = [];
for (const shift of shifts) {
  const cautious = rows.find((row) => row.shift === shift && row.profile === 'CAUTIOUS');
  const normal = rows.find((row) => row.shift === shift && row.profile === 'NORMAL');
  const greedy = rows.find((row) => row.shift === shift && row.profile === 'GREEDY');
  if (!cautious || !normal || !greedy) continue;
  const [lo, hi] = targets[shift] ?? [0, 1];
  if (normal.successRate < lo || normal.successRate > hi) {
    checks.push(`Shift ${shift} NORMAL ${normal.successRate.toFixed(3)} outside ${lo}-${hi}`);
  }
  if (cautious.successRate < normal.successRate) {
    checks.push(`Shift ${shift} CAUTIOUS < NORMAL`);
  }
  if (greedy.successRate > normal.successRate) {
    checks.push(`Shift ${shift} GREEDY success higher than NORMAL`);
  }
}

const sortedTimes = [...times].sort((a, b) => a - b);
const p95 = sortedTimes[Math.floor(sortedTimes.length * 0.95)] ?? 0;

const out = join(process.cwd(), 'artifacts', 'balance');
mkdirSync(join(out, 'distributions'), { recursive: true });
writeFileSync(
  join(out, 'balance-summary.json'),
  JSON.stringify({ rows, seedCount, checks, p95 }, null, 2),
);
writeFileSync(
  join(out, 'balance-summary.csv'),
  ['shift,profile,successRate,avgCoins,avgTimeMs,avgCollected']
    .concat(
      rows.map(
        (row) =>
          `${row.shift},${row.profile},${row.successRate.toFixed(4)},${row.avgCoins.toFixed(2)},${row.avgTimeMs.toFixed(0)},${row.avgCollected.toFixed(2)}`,
      ),
    )
    .join('\n'),
);
writeFileSync(join(out, 'failing-seeds.json'), JSON.stringify(failing.slice(0, 500), null, 2));
writeFileSync(
  join(out, 'distributions', 'normal-times.json'),
  JSON.stringify({ p95, count: times.length }, null, 2),
);
console.log(JSON.stringify({ rows, checks, p95 }, null, 2));

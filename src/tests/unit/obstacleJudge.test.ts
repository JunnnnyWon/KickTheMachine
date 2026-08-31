import { describe, expect, it } from 'vitest';
import { judgeObstacleCrossing } from '../../systems/ObstacleJudge.ts';

describe('judgeObstacleCrossing', () => {
  it('interpolates the foot at the centre crossing', () => {
    const result = judgeObstacleCrossing({
      previousX: 100,
      currentX: 0,
      obstacleX: 50,
      previousFootY: 610,
      currentFootY: 500,
      obstacleId: 'box',
      sensorHeight: 72,
    });
    expect(result.crossed).toBe(true);
    expect(result.crossingRatio).toBeCloseTo(0.5);
    expect(result.footY).toBeCloseTo(555);
    expect(result.clearance).toBeCloseTo(55);
    expect(result.outcome).toBe('HIT');
  });

  it('clears a tall obstacle when clearance reaches the authored sensor height', () => {
    const result = judgeObstacleCrossing({
      previousX: 120,
      currentX: 20,
      obstacleX: 60,
      previousFootY: 610,
      currentFootY: 455,
      obstacleId: 'cart',
      sensorHeight: 92,
    });
    expect(result.outcome).toBe('AVOIDED');
    expect(result.clearance).toBe(93);
  });

  it('uses airborne state for puddles', () => {
    const airborne = judgeObstacleCrossing({
      previousX: 100,
      currentX: 0,
      obstacleX: 50,
      previousFootY: 610,
      currentFootY: 500,
      obstacleId: 'puddle',
      sensorHeight: 18,
    });
    const grounded = judgeObstacleCrossing({
      ...airborne,
      previousX: 100,
      currentX: 0,
      obstacleX: 50,
      previousFootY: 610,
      currentFootY: 610,
      obstacleId: 'puddle',
      sensorHeight: 18,
    });
    expect(airborne.outcome).toBe('AVOIDED');
    expect(grounded.outcome).toBe('HIT');
  });

  it('does not judge a non-crossing sample', () => {
    const result = judgeObstacleCrossing({
      previousX: 40,
      currentX: 80,
      obstacleX: 50,
      previousFootY: 610,
      currentFootY: 610,
      obstacleId: 'can',
      sensorHeight: 30,
    });
    expect(result.crossed).toBe(false);
    expect(result.outcome).toBe('PENDING');
  });

  it('lets a crouch pass overhead hazards and hits when standing', () => {
    const standing = judgeObstacleCrossing({
      previousX: 100,
      currentX: 0,
      obstacleX: 50,
      previousFootY: 610,
      currentFootY: 610,
      obstacleId: 'cart',
      sensorHeight: 92,
      overhead: true,
      sliding: false,
    });
    const crouching = judgeObstacleCrossing({
      previousX: 100,
      currentX: 0,
      obstacleX: 50,
      previousFootY: 610,
      currentFootY: 610,
      obstacleId: 'cart',
      sensorHeight: 92,
      overhead: true,
      sliding: true,
    });
    expect(standing.outcome).toBe('HIT');
    expect(crouching.outcome).toBe('AVOIDED');
  });

  it('skips a crossing during dash', () => {
    const result = judgeObstacleCrossing({
      previousX: 100,
      currentX: 0,
      obstacleX: 50,
      previousFootY: 610,
      currentFootY: 610,
      obstacleId: 'box',
      sensorHeight: 72,
      dashing: true,
    });
    expect(result.outcome).toBe('AVOIDED');
  });
});

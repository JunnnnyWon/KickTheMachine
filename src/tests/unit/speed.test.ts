import { describe, expect, it } from 'vitest';
import { computeRunSpeed } from '../../systems/speed.ts';
import { JumpModel } from '../../systems/JumpModel.ts';

describe('UT-007 speed monotonicity', () => {
  it('never increases as weight rises and stays in 180-330', () => {
    for (let shoes = 0; shoes <= 4; shoes += 1) {
      for (let bag = 0; bag <= 4; bag += 1) {
        let previous = Number.POSITIVE_INFINITY;
        for (let weight = 0; weight <= 20; weight += 0.1) {
          const speed = computeRunSpeed({
            shoesLevel: shoes,
            bagLevel: bag,
            totalWeight: weight,
            stumbleMultiplier: 1,
          });
          expect(speed).toBeGreaterThanOrEqual(180);
          expect(speed).toBeLessThanOrEqual(330);
          expect(speed).toBeLessThanOrEqual(previous + 1e-9);
          previous = speed;
        }
      }
    }
  });
});

describe('UT-008 bag level', () => {
  it('does not reduce speed at the same absolute weight when bag level rises', () => {
    for (let weight = 0; weight <= 17; weight += 0.5) {
      let previous = 0;
      for (let bag = 0; bag <= 4; bag += 1) {
        const speed = computeRunSpeed({
          shoesLevel: 0,
          bagLevel: bag,
          totalWeight: weight,
          stumbleMultiplier: 1,
        });
        expect(speed).toBeGreaterThanOrEqual(previous);
        previous = speed;
      }
    }
  });
});

describe('jump model', () => {
  it('allows one air jump, blocks a third jump, and resets on landing', () => {
    const jump = new JumpModel();
    expect(jump.requestJump(0)).toBe(true);
    expect(jump.setGrounded(false, 10)).toBe(false);
    expect(jump.requestJump(20)).toBe(true);
    expect(jump.requestJump(30)).toBe(false);
    jump.clearBuffers();
    expect(jump.setGrounded(true, 140)).toBe(false);
    expect(jump.requestJump(150)).toBe(true);
    expect(jump.setGrounded(false, 155)).toBe(false);
    expect(jump.requestJump(160)).toBe(true);
    expect(jump.requestJump(170)).toBe(false);
  });

  it('preserves coyote time as the first jump', () => {
    const jump = new JumpModel();
    expect(jump.setGrounded(false, 20)).toBe(false);
    expect(jump.requestJump(80)).toBe(true);
    expect(jump.requestJump(90)).toBe(true);
    expect(jump.requestJump(100)).toBe(false);
  });
});

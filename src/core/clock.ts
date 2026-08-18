export interface Clock {
  nowMs(): number;
}

export const systemClock: Clock = {
  nowMs(): number {
    return performance.now();
  },
};

export class FakeClock implements Clock {
  private value = 0;

  nowMs(): number {
    return this.value;
  }

  set(ms: number): void {
    this.value = ms;
  }

  advance(ms: number): void {
    this.value += ms;
  }
}

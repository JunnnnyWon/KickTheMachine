export class SeededRng {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0;
  }

  /** Inclusive unit interval using Mulberry32. */
  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  nextInt(maxExclusive: number): number {
    if (maxExclusive <= 0) {
      return 0;
    }
    return Math.floor(this.next() * maxExclusive);
  }

  pick<T>(items: readonly T[]): T {
    if (items.length === 0) {
      throw new Error('SeededRng.pick requires a non-empty list');
    }
    const index = this.nextInt(items.length);
    const item = items[index];
    if (item === undefined) {
      const fallback = items[0];
      if (fallback === undefined) {
        throw new Error('SeededRng.pick fallback failed');
      }
      return fallback;
    }
    return item;
  }

  shuffle<T>(items: readonly T[]): T[] {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = this.nextInt(i + 1);
      const left = copy[i];
      const right = copy[j];
      if (left === undefined || right === undefined) {
        continue;
      }
      copy[i] = right;
      copy[j] = left;
    }
    return copy;
  }

  nextWeightedIndex(weights: readonly number[]): number {
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    if (total <= 0 || weights.length === 0) {
      return 0;
    }
    let cursor = this.next() * total;
    for (let i = 0; i < weights.length; i += 1) {
      const weight = weights[i] ?? 0;
      cursor -= weight;
      if (cursor < 0) {
        return i;
      }
    }
    return weights.length - 1;
  }
}

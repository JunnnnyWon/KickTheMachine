export class Pool<T> {
  private readonly inactive: T[] = [];
  private readonly active = new Set<T>();

  constructor(
    private readonly factory: () => T,
    private readonly max: number,
    private readonly onAcquire: (item: T) => void,
    private readonly onRelease: (item: T) => void,
  ) {}

  acquire(): T {
    const item = this.inactive.pop() ?? this.factory();
    this.active.add(item);
    this.onAcquire(item);
    return item;
  }

  release(item: T): void {
    if (!this.active.delete(item)) return;
    this.onRelease(item);
    if (this.active.size + this.inactive.length < this.max) {
      this.inactive.push(item);
    }
  }

  releaseAll(): void {
    for (const item of [...this.active]) {
      this.release(item);
    }
  }

  get activeCount(): number {
    return this.active.size;
  }

  get totalCount(): number {
    return this.active.size + this.inactive.length;
  }
}

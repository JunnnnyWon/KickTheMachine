export class TypedEventBus<M> {
  private readonly handlers = new Map<keyof M, Set<(payload: never) => void>>();

  on<K extends keyof M>(event: K, handler: (payload: M[K]) => void): () => void {
    let set = this.handlers.get(event);
    if (!set) {
      set = new Set();
      this.handlers.set(event, set);
    }
    const wrapped = handler as (payload: never) => void;
    set.add(wrapped);
    return () => {
      set.delete(wrapped);
    };
  }

  emit<K extends keyof M>(event: K, payload: M[K]): void {
    const set = this.handlers.get(event);
    if (!set) return;
    for (const handler of set) {
      handler(payload as never);
    }
  }

  removeAll(): void {
    this.handlers.clear();
  }

  listenerCount(event?: keyof M): number {
    if (event !== undefined) {
      return this.handlers.get(event)?.size ?? 0;
    }
    let total = 0;
    for (const set of this.handlers.values()) {
      total += set.size;
    }
    return total;
  }
}

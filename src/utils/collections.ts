export function hasUniqueIds<T extends { id: string }>(items: readonly T[]): boolean {
  const ids = items.map((item) => item.id);
  return new Set(ids).size === ids.length;
}

export function indexById<K extends string, T extends { id: K }>(
  items: readonly T[],
): Record<K, T> {
  const result = {} as Record<K, T>;
  for (const item of items) {
    result[item.id] = item;
  }
  return result;
}

export function sum(values: readonly number[]): number {
  let total = 0;
  for (const value of values) {
    total += value;
  }
  return total;
}

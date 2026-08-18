/** FNV-1a 32-bit. Deterministic string hash for round seeds. */
export function hash32(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function toHex8(value: number): string {
  return (value >>> 0).toString(16).padStart(8, '0').slice(-8);
}

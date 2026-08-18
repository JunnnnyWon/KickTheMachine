import type { InputSource } from '../types/game.ts';

export interface SemanticInput {
  primaryDown: { source: InputSource; atMs: number };
  primaryUp: { source: InputSource; atMs: number };
}

type Owner = { source: InputSource; id: number | 'key' };

export class InputRouter {
  private owner: Owner | null = null;

  get isHeld(): boolean {
    return this.owner !== null;
  }

  reset(): void {
    this.owner = null;
  }

  down(
    source: InputSource,
    atMs: number,
    id: number | 'key',
    options: { repeat?: boolean; ui?: boolean } = {},
  ): SemanticInput['primaryDown'] | null {
    if (options.repeat || options.ui) return null;
    if (this.owner) return null;
    this.owner = { source, id };
    return { source, atMs };
  }

  up(source: InputSource, atMs: number, id: number | 'key'): SemanticInput['primaryUp'] | null {
    if (!this.owner || this.owner.id !== id) return null;
    this.owner = null;
    return { source, atMs };
  }

  cancel(atMs: number): SemanticInput['primaryUp'] | null {
    if (!this.owner) return null;
    const source = this.owner.source;
    this.owner = null;
    return { source, atMs };
  }
}

export function isJumpLocked(
  nowMs: number,
  runStartedAtMs: number | null,
  lockMs: number,
): boolean {
  if (runStartedAtMs === null) return true;
  return nowMs < runStartedAtMs + lockMs;
}

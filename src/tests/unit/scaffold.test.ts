import { describe, expect, it } from 'vitest';
import { APP_VERSION } from '../../app/buildInfo.ts';

describe('KTM-001 scaffold', () => {
  it('exposes the pinned app version', () => {
    expect(APP_VERSION).toBe('1.1.0');
  });
});

import { describe, expect, it } from 'vitest';
import { mapStorageError } from './storageError';

describe('mapStorageError', () => {
  it.each([
    ['QuotaExceededError', 'quota-exceeded'],
    ['ConstraintError', 'conflict'],
    ['SecurityError', 'unavailable'],
    ['InvalidStateError', 'unavailable'],
    ['VersionError', 'corrupt'],
  ] as const)('maps %s to %s', (name, code) => {
    expect(mapStorageError(new DOMException('test', name))).toMatchObject({
      code,
    });
  });
});

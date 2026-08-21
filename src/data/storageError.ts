export type StorageErrorCode =
  | 'unavailable'
  | 'quota-exceeded'
  | 'blocked-upgrade'
  | 'conflict'
  | 'corrupt'
  | 'unknown';

export class StorageError extends Error {
  constructor(
    public readonly code: StorageErrorCode,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = 'StorageError';
  }
}

export function mapStorageError(error: unknown): StorageError {
  if (error instanceof StorageError) return error;
  const name =
    error instanceof DOMException || error instanceof Error ? error.name : '';
  const codes: Record<string, StorageErrorCode> = {
    QuotaExceededError: 'quota-exceeded',
    ConstraintError: 'conflict',
    InvalidStateError: 'unavailable',
    SecurityError: 'unavailable',
    NotSupportedError: 'unavailable',
    DataError: 'corrupt',
    VersionError: 'corrupt',
  };
  return new StorageError(
    codes[name] ?? 'unknown',
    'Browser storage operation failed.',
    {
      cause: error,
    },
  );
}

export const ROUTINE_TITLE_LIMIT = 80;

export function countGraphemes(value: string): number {
  if ('Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter(undefined, {
      granularity: 'grapheme',
    });
    return [...segmenter.segment(value)].length;
  }

  return Array.from(value).length;
}

export function normalizeRoutineTitle(value: string): string {
  return value.trim();
}

export function validateRoutineTitle(value: string): string | undefined {
  const normalized = normalizeRoutineTitle(value);
  if (!normalized) return 'Enter a routine name.';
  if (countGraphemes(normalized) > ROUTINE_TITLE_LIMIT) {
    return `Keep the name to ${ROUTINE_TITLE_LIMIT} characters or fewer.`;
  }
  return undefined;
}

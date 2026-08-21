import { describe, expect, it } from 'vitest';
import {
  countGraphemes,
  normalizeRoutineTitle,
  validateRoutineTitle,
} from './title';

describe('routine title', () => {
  it('trims surrounding Unicode whitespace without changing content', () => {
    expect(normalizeRoutineTitle('  Water the 🪴  ')).toBe('Water the 🪴');
    expect(validateRoutineTitle(' \t\n ')).toBe('Enter a routine name.');
  });

  it('counts user-perceived characters and enforces the 80 character limit', () => {
    expect(countGraphemes('👨‍👩‍👧‍👦')).toBe(1);
    expect(validateRoutineTitle('a'.repeat(80))).toBeUndefined();
    expect(validateRoutineTitle('a'.repeat(81))).toBe(
      'Keep the name to 80 characters or fewer.',
    );
  });
});

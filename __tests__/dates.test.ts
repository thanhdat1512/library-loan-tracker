import { describe, expect, it } from 'vitest';
import { addDays, daysBetween, formatDisplay, isValidDate, toYMD } from '../src/utils/dates';

describe('isValidDate', () => {
  it.each(['2026-12-13', '2028-02-29', '2026-01-01'])('accepts %s', (s) => {
    expect(isValidDate(s)).toBe(true);
  });
  it.each(['2026-02-31', '2027-02-29', 'abc', '', '2026-13-01', '2026-00-10', '2026-1-1', '13/12/2026', '2026-12-32'])(
    'rejects %j',
    (s) => {
      expect(isValidDate(s)).toBe(false);
    },
  );
});

describe('date arithmetic', () => {
  it('daysBetween is signed', () => {
    expect(daysBetween('2026-12-10', '2026-12-13')).toBe(3);
    expect(daysBetween('2026-12-13', '2026-12-10')).toBe(-3);
    expect(daysBetween('2026-12-13', '2026-12-13')).toBe(0);
  });
  it('addDays crosses month and year boundaries', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  });
  it('toYMD and formatDisplay', () => {
    expect(toYMD(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(formatDisplay('2026-01-05')).toBe('05/01/2026');
  });
});

import { describe, expect, it } from 'vitest';
import { parseLoans } from '../src/storage/loanStorage';

const good = { id: 'l1', bookId: 'b01', borrower: 'An', loanedOn: '2026-12-01', dueOn: '2026-12-15', returnedOn: null };

describe('parseLoans (persistence round-trip and corruption)', () => {
  it('round-trips valid data', () => {
    expect(parseLoans(JSON.stringify([good]))).toEqual([good]);
  });
  it.each([null, '', 'not json', '{"a":1}', '42', 'null'])('returns [] for %j', (raw) => {
    expect(parseLoans(raw)).toEqual([]);
  });
  it('drops malformed entries but keeps valid ones', () => {
    const bad = { ...good, id: 'l2', dueOn: '2026-02-31' };
    expect(parseLoans(JSON.stringify([bad, good, 5, null]))).toEqual([good]);
  });
  it('ignores a second active loan for the same book', () => {
    const dup = { ...good, id: 'l2' };
    expect(parseLoans(JSON.stringify([good, dup]))).toEqual([good]);
  });
  it('keeps returned history alongside an active loan', () => {
    const old = { ...good, id: 'l0', returnedOn: '2026-11-30' };
    expect(parseLoans(JSON.stringify([old, good]))).toHaveLength(2);
  });
});

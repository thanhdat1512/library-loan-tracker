import { describe, expect, it } from 'vitest';
import { BOOKS } from '../src/data/books';
import { withStatus } from '../src/logic/loans';
import { filterBooks } from '../src/logic/search';
import type { Loan } from '../src/types';

const TODAY = '2026-12-11';
const loans: Loan[] = [
  { id: 'l1', bookId: 'b02', borrower: 'An', loanedOn: '2026-11-20', dueOn: '2026-12-01', returnedOn: null },
  { id: 'l2', bookId: 'b03', borrower: 'Binh', loanedOn: '2026-12-10', dueOn: '2026-12-24', returnedOn: null },
];
const items = withStatus(BOOKS, loans, TODAY);

describe('filterBooks', () => {
  it('empty query returns all', () => {
    expect(filterBooks(items, '', 'all')).toHaveLength(BOOKS.length);
  });
  it('matches title case-insensitively', () => {
    const r = filterBooks(items, 'LANTERN', 'all');
    expect(r.map((x) => x.book.id)).toEqual(expect.arrayContaining(['b01', 'b14']));
  });
  it('matches author and ignores extra spaces', () => {
    expect(filterBooks(items, '  mira   alden ', 'all').map((x) => x.book.id)).toEqual(['b01']);
  });
  it('matches category', () => {
    expect(filterBooks(items, 'cooking', 'all')).toHaveLength(3);
  });
  it('returns nothing for no match', () => {
    expect(filterBooks(items, 'zzzzqq', 'all')).toEqual([]);
  });
  it('filters by status', () => {
    expect(filterBooks(items, '', 'overdue').map((x) => x.book.id)).toEqual(['b02']);
    expect(filterBooks(items, '', 'onLoan').map((x) => x.book.id)).toEqual(['b03']);
    expect(filterBooks(items, '', 'available')).toHaveLength(BOOKS.length - 2);
  });
});

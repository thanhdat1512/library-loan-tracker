import { describe, expect, it } from 'vitest';
import { BOOKS } from '../src/data/books';
import {
  createLoan, findActiveLoan, getBookStatus, overdueDays, returnLoan, validateLoanInput, withStatus,
} from '../src/logic/loans';
import type { Loan } from '../src/types';

const TODAY = '2026-12-11';
const loan = (over: Partial<Loan> = {}): Loan => ({
  id: 'l1', bookId: 'b01', borrower: 'An', loanedOn: '2026-12-01', dueOn: '2026-12-15', returnedOn: null, ...over,
});

describe('catalogue', () => {
  it('has unique ids', () => {
    expect(new Set(BOOKS.map((b) => b.id)).size).toBe(BOOKS.length);
  });
});

describe('overdue', () => {
  it('due yesterday is overdue by 1 day', () => {
    expect(overdueDays(loan({ dueOn: '2026-12-10' }), TODAY)).toBe(1);
  });
  it('due today is NOT overdue', () => {
    expect(overdueDays(loan({ dueOn: TODAY }), TODAY)).toBe(0);
  });
  it('returned loans are never overdue', () => {
    expect(overdueDays(loan({ dueOn: '2026-12-01', returnedOn: '2026-12-05' }), TODAY)).toBe(0);
  });
});

describe('createLoan', () => {
  it('available -> on loan', () => {
    const res = createLoan([], 'b01', '  An   Nguyen ', '2026-12-20', TODAY);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.value).toHaveLength(1);
    expect(res.value[0]).toMatchObject({ borrower: 'An Nguyen', loanedOn: TODAY, returnedOn: null });
    expect(getBookStatus(res.value, 'b01', TODAY)).toBe('onLoan');
  });

  it('prevents a duplicate active loan', () => {
    const res = createLoan([loan()], 'b01', 'Binh', '2026-12-20', TODAY);
    expect(res).toEqual({ ok: false, error: 'This book is already on loan.' });
  });

  it('allows loaning again after return', () => {
    const returned = loan({ returnedOn: '2026-12-05' });
    expect(createLoan([returned], 'b01', 'Binh', '2026-12-20', TODAY).ok).toBe(true);
  });

  it.each([
    ['empty name', '', '2026-12-20'],
    ['blank name', '   ', '2026-12-20'],
    ['non-date', 'An', 'abc'],
    ['empty date', 'An', ''],
    ['impossible date', 'An', '2026-02-31'],
    ['month 13', 'An', '2026-13-01'],
    ['past date', 'An', '2026-12-10'],
    ['too far ahead', 'An', '2027-06-01'],
  ])('rejects %s', (_label, name, due) => {
    expect(createLoan([], 'b01', name, due, TODAY).ok).toBe(false);
  });

  it('accepts due today and the 60-day limit', () => {
    expect(validateLoanInput([], 'b01', 'An', TODAY, TODAY).ok).toBe(true);
    expect(validateLoanInput([], 'b01', 'An', '2027-02-09', TODAY).ok).toBe(true);
    expect(validateLoanInput([], 'b01', 'An', '2027-02-10', TODAY).ok).toBe(false);
  });

  it('does not mutate the input array', () => {
    const before: readonly Loan[] = [];
    createLoan(before, 'b01', 'An', '2026-12-20', TODAY);
    expect(before).toHaveLength(0);
  });
});

describe('returnLoan', () => {
  it('on loan -> available', () => {
    const res = returnLoan([loan()], 'l1', TODAY);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.value[0].returnedOn).toBe(TODAY);
    expect(findActiveLoan(res.value, 'b01')).toBeUndefined();
    expect(getBookStatus(res.value, 'b01', TODAY)).toBe('available');
  });
  it('rejects double return and unknown id', () => {
    expect(returnLoan([loan({ returnedOn: '2026-12-05' })], 'l1', TODAY).ok).toBe(false);
    expect(returnLoan([loan()], 'nope', TODAY).ok).toBe(false);
  });
});

describe('status', () => {
  it('reports overdue and joins with books', () => {
    const loans = [loan({ dueOn: '2026-12-08' })];
    expect(getBookStatus(loans, 'b01', TODAY)).toBe('overdue');
    const row = withStatus(BOOKS, loans, TODAY).find((r) => r.book.id === 'b01');
    expect(row).toMatchObject({ status: 'overdue', overdueBy: 3 });
  });
});

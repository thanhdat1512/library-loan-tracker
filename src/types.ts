export type Book = {
  readonly id: string;
  readonly title: string;
  readonly author: string;
  readonly category: string;
};

/** Dates are stored as local calendar dates: 'YYYY-MM-DD'. */
export type Loan = {
  readonly id: string;
  readonly bookId: string;
  readonly borrower: string;
  readonly loanedOn: string;
  readonly dueOn: string;
  /** null means the loan is still active. */
  readonly returnedOn: string | null;
};

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

export type BookStatus = 'available' | 'onLoan' | 'overdue';

export type StatusFilter = 'all' | BookStatus;

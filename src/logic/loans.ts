import type { Book, BookStatus, Loan, Result } from '../types';
import { addDays, daysBetween, isValidDate, todayStr } from '../utils/dates';

export const MAX_LOAN_DAYS = 60;
export const DEFAULT_LOAN_DAYS = 14;
export const MAX_BORROWER_LENGTH = 60;

let idCounter = 0;
function newId(): string {
  idCounter += 1;
  return `${Date.now().toString(36)}-${idCounter}-${Math.random().toString(36).slice(2, 8)}`;
}

export function findActiveLoan(loans: readonly Loan[], bookId: string): Loan | undefined {
  return loans.find((l) => l.bookId === bookId && l.returnedOn === null);
}

/** Overdue is derived from dates, never stored. Due today is NOT overdue. */
export function overdueDays(loan: Loan, today: string = todayStr()): number {
  if (loan.returnedOn !== null) return 0;
  return Math.max(0, daysBetween(loan.dueOn, today));
}

export function getBookStatus(
  loans: readonly Loan[],
  bookId: string,
  today: string = todayStr(),
): BookStatus {
  const active = findActiveLoan(loans, bookId);
  if (!active) return 'available';
  return overdueDays(active, today) > 0 ? 'overdue' : 'onLoan';
}

export function validateLoanInput(
  loans: readonly Loan[],
  bookId: string,
  borrower: string,
  dueOn: string,
  today: string = todayStr(),
): Result<{ borrower: string; dueOn: string }> {
  if (findActiveLoan(loans, bookId)) {
    return { ok: false, error: 'This book is already on loan.' };
  }
  const name = borrower.trim().replace(/\s+/g, ' ');
  if (name.length === 0) return { ok: false, error: 'Please enter the borrower name.' };
  if (name.length > MAX_BORROWER_LENGTH) {
    return { ok: false, error: `Borrower name must be at most ${MAX_BORROWER_LENGTH} characters.` };
  }
  const due = dueOn.trim();
  if (!isValidDate(due)) {
    return { ok: false, error: 'Invalid due date. Use a real date as YYYY-MM-DD.' };
  }
  if (due < today) return { ok: false, error: 'Due date cannot be in the past.' };
  if (daysBetween(today, due) > MAX_LOAN_DAYS) {
    return { ok: false, error: `Loans can be at most ${MAX_LOAN_DAYS} days.` };
  }
  return { ok: true, value: { borrower: name, dueOn: due } };
}

/** Pure: returns the new loans array on success, never mutates the input. */
export function createLoan(
  loans: readonly Loan[],
  bookId: string,
  borrower: string,
  dueOn: string,
  today: string = todayStr(),
): Result<readonly Loan[]> {
  const checked = validateLoanInput(loans, bookId, borrower, dueOn, today);
  if (!checked.ok) return checked;
  const loan: Loan = {
    id: newId(),
    bookId,
    borrower: checked.value.borrower,
    loanedOn: today,
    dueOn: checked.value.dueOn,
    returnedOn: null,
  };
  return { ok: true, value: [...loans, loan] };
}

export function returnLoan(
  loans: readonly Loan[],
  loanId: string,
  today: string = todayStr(),
): Result<readonly Loan[]> {
  const target = loans.find((l) => l.id === loanId);
  if (!target) return { ok: false, error: 'Loan not found.' };
  if (target.returnedOn !== null) return { ok: false, error: 'This book was already returned.' };
  return {
    ok: true,
    value: loans.map((l) => (l.id === loanId ? { ...l, returnedOn: today } : l)),
  };
}

export function defaultDueDate(today: string = todayStr()): string {
  return addDays(today, DEFAULT_LOAN_DAYS);
}

export type BookWithStatus = {
  readonly book: Book;
  readonly status: BookStatus;
  readonly loan: Loan | undefined;
  readonly overdueBy: number;
};

export function withStatus(
  books: readonly Book[],
  loans: readonly Loan[],
  today: string = todayStr(),
): BookWithStatus[] {
  return books.map((book) => {
    const loan = findActiveLoan(loans, book.id);
    return {
      book,
      loan,
      status: getBookStatus(loans, book.id, today),
      overdueBy: loan ? overdueDays(loan, today) : 0,
    };
  });
}

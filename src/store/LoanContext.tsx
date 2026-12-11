import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { Loan, Result } from '../types';
import { createLoan, returnLoan } from '../logic/loans';
import { loadLoans, saveLoans } from '../storage/loanStorage';

type LoanContextValue = {
  loans: readonly Loan[];
  /** false until stored data has been read: never write before this is true. */
  hydrated: boolean;
  saveError: string | null;
  today: string;
  borrowBook: (bookId: string, borrower: string, dueOn: string) => Result<null>;
  giveBack: (loanId: string) => Result<null>;
};

const LoanContext = createContext<LoanContextValue | null>(null);

export function LoanProvider({ children, today }: { children: React.ReactNode; today: string }) {
  const [loans, setLoans] = useState<readonly Loan[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  // Mirror of state so rapid double taps still see the latest loans synchronously.
  const latest = useRef<readonly Loan[]>([]);

  useEffect(() => {
    let alive = true;
    loadLoans().then((stored) => {
      if (!alive) return;
      latest.current = stored;
      setLoans(stored);
      setHydrated(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveLoans(loans).then(
      () => setSaveError(null),
      () => setSaveError('Could not save changes on this device.'),
    );
  }, [loans, hydrated]);

  const borrowBook = useCallback(
    (bookId: string, borrower: string, dueOn: string): Result<null> => {
      const res = createLoan(latest.current, bookId, borrower, dueOn, today);
      if (!res.ok) return res;
      latest.current = res.value;
      setLoans(res.value);
      return { ok: true, value: null };
    },
    [today],
  );

  const giveBack = useCallback(
    (loanId: string): Result<null> => {
      const res = returnLoan(latest.current, loanId, today);
      if (!res.ok) return res;
      latest.current = res.value;
      setLoans(res.value);
      return { ok: true, value: null };
    },
    [today],
  );

  const value = useMemo(
    () => ({ loans, hydrated, saveError, today, borrowBook, giveBack }),
    [loans, hydrated, saveError, today, borrowBook, giveBack],
  );
  return <LoanContext.Provider value={value}>{children}</LoanContext.Provider>;
}

export function useLoans(): LoanContextValue {
  const ctx = useContext(LoanContext);
  if (!ctx) throw new Error('useLoans must be used inside <LoanProvider>');
  return ctx;
}

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Loan } from '../types';
import { isValidDate } from '../utils/dates';

export const STORAGE_KEY = 'library-loans:v1';

function isLoan(x: unknown): x is Loan {
  if (typeof x !== 'object' || x === null) return false;
  const o = x as Record<string, unknown>;
  return (
    typeof o.id === 'string' &&
    typeof o.bookId === 'string' &&
    typeof o.borrower === 'string' &&
    typeof o.loanedOn === 'string' && isValidDate(o.loanedOn) &&
    typeof o.dueOn === 'string' && isValidDate(o.dueOn) &&
    (o.returnedOn === null || (typeof o.returnedOn === 'string' && isValidDate(o.returnedOn)))
  );
}

/**
 * Parse stored JSON defensively. Corrupt data never crashes the app:
 * malformed entries are dropped, and a second active loan for the same book is ignored.
 */
export function parseLoans(raw: string | null): Loan[] {
  if (!raw) return [];
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  const seenActive = new Set<string>();
  const out: Loan[] = [];
  for (const item of data) {
    if (!isLoan(item)) continue;
    if (item.returnedOn === null) {
      if (seenActive.has(item.bookId)) continue;
      seenActive.add(item.bookId);
    }
    out.push(item);
  }
  return out;
}

export async function loadLoans(): Promise<Loan[]> {
  try {
    return parseLoans(await AsyncStorage.getItem(STORAGE_KEY));
  } catch {
    return [];
  }
}

export async function saveLoans(loans: readonly Loan[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(loans));
}

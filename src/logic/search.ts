import type { StatusFilter } from '../types';
import type { BookWithStatus } from './loans';

function normalise(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** Case/accent-insensitive search over title, author and category, plus status filter. */
export function filterBooks(
  items: readonly BookWithStatus[],
  query: string,
  filter: StatusFilter,
): BookWithStatus[] {
  const q = normalise(query);
  return items.filter((it) => {
    if (filter !== 'all' && it.status !== filter) return false;
    if (q === '') return true;
    const hay = normalise(`${it.book.title} ${it.book.author} ${it.book.category}`);
    return q.split(' ').every((term) => hay.includes(term));
  });
}

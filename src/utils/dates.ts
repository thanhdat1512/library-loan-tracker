const MS_PER_DAY = 86_400_000;
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Format a Date as local 'YYYY-MM-DD'. */
export function toYMD(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function todayStr(now: Date = new Date()): string {
  return toYMD(now);
}

/** True only for real calendar dates in 'YYYY-MM-DD' form (rejects 2026-02-31). */
export function isValidDate(s: string): boolean {
  const match = DATE_RE.exec(s);
  if (!match) return false;
  const [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  if (y < 1900 || y > 2200) return false;
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

function toUtcDay(s: string): number {
  const [y, m, d] = s.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

/** Whole days from a to b (b - a). Uses UTC so daylight-saving shifts never matter. */
export function daysBetween(a: string, b: string): number {
  return Math.round((toUtcDay(b) - toUtcDay(a)) / MS_PER_DAY);
}

/** Returns a new 'YYYY-MM-DD' that is `days` after `s`. */
export function addDays(s: string, days: number): string {
  const [y, m, d] = s.split('-').map(Number);
  return toYMD(new Date(y, m - 1, d + days));
}

/** 'YYYY-MM-DD' -> 'DD/MM/YYYY' for display. */
export function formatDisplay(s: string): string {
  const [y, m, d] = s.split('-');
  return `${d}/${m}/${y}`;
}

export const MAX_SEARCHABLE_PAST_DAYS = 90;

export type DateErrorType = 'invalid_format' | 'too_old';

export interface ParsedDateResult {
  status: 'empty' | 'valid' | 'invalid';
  isoDate: string | null;
  displayDate: string | null;
}

export function formatDateSlash(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}/${month}/${day}`;
}

export function formatIsoToSlash(isoDate: string): string {
  return isoDate.replace(/-/g, '/');
}

function isValidCalendarDate(year: number, month: number, day: number): boolean {
  if (year < 1900 || year > 2100) return false;
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;

  const candidate = new Date(year, month - 1, day);
  return (
    candidate.getFullYear() === year &&
    candidate.getMonth() === month - 1 &&
    candidate.getDate() === day
  );
}

/**
 * Parses a user-entered date string in formats such as:
 * - YYYY/MM/DD (e.g. 2001/07/15)
 * - YYYY-MM-DD
 * - YYYY.MM.DD
 * - YYYYMMDD
 */
export function parseFlexibleDateInput(raw: string): ParsedDateResult {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return { status: 'empty', isoDate: null, displayDate: null };
  }

  let year: number;
  let month: number;
  let day: number;

  const separatedMatch = trimmed.match(
    /^(\d{4})\s*[/\-.]\s*(\d{1,2})\s*[/\-.]\s*(\d{1,2})$/,
  );
  const compactMatch = trimmed.match(/^(\d{4})(\d{2})(\d{2})$/);

  if (separatedMatch) {
    year = Number(separatedMatch[1]);
    month = Number(separatedMatch[2]);
    day = Number(separatedMatch[3]);
  } else if (compactMatch) {
    year = Number(compactMatch[1]);
    month = Number(compactMatch[2]);
    day = Number(compactMatch[3]);
  } else {
    return { status: 'invalid', isoDate: null, displayDate: null };
  }

  if (!isValidCalendarDate(year, month, day)) {
    return { status: 'invalid', isoDate: null, displayDate: null };
  }

  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return {
    status: 'valid',
    isoDate: `${year}-${mm}-${dd}`,
    displayDate: `${year}/${mm}/${dd}`,
  };
}

export function isDateBeforePastLimit(
  isoDate: string,
  referenceDate: Date = new Date(),
  maxPastDays: number = MAX_SEARCHABLE_PAST_DAYS,
): boolean {
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return false;

  const target = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
  );
  const cutoff = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate() - maxPastDays,
  );

  return target.getTime() < cutoff.getTime();
}

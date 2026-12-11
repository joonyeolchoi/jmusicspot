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

/**
 * Automatically inserts slashes as the user types or pastes digits without slashes
 * (e.g. "20221011" -> "2022/10/11"), while allowing manual slashes and Backspace.
 */
export function formatDateAutoSlash(nextRaw: string, prevRaw: string): string {
  const normalized = nextRaw
    .replace(/[-.]/g, '/')
    .replace(/[^\d/]/g, '')
    .replace(/\/{2,}/g, '/');

  if (nextRaw.length < prevRaw.length) {
    return normalized.slice(0, 10);
  }

  const parts = normalized.split('/');

  if (parts.length === 1) {
    const digits = parts[0].slice(0, 8);
    if (digits.length <= 4) {
      return normalized.endsWith('/') && digits.length === 4
        ? `${digits}/`
        : digits;
    }
    if (digits.length <= 6) {
      return `${digits.slice(0, 4)}/${digits.slice(4)}`;
    }
    return `${digits.slice(0, 4)}/${digits.slice(4, 6)}/${digits.slice(6, 8)}`;
  }

  if (parts.length === 2) {
    const year = parts[0].slice(0, 4);
    const rest = parts[1].slice(0, 4);
    if (normalized.endsWith('/') && rest.length >= 1 && rest.length <= 2) {
      return `${year}/${rest}/`;
    }
    if (rest.length > 2) {
      return `${year}/${rest.slice(0, 2)}/${rest.slice(2, 4)}`;
    }
    return `${year}/${rest}`;
  }

  const year = parts[0].slice(0, 4);
  const month = parts[1].slice(0, 2);
  const day = parts[2].slice(0, 2);
  return `${year}/${month}/${day}`;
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

export function getSearchableDateRange(
  referenceDate: Date = new Date(),
  maxPastDays: number = MAX_SEARCHABLE_PAST_DAYS,
): { startDate: Date; endDate: Date; startSlash: string; endSlash: string } {
  const endDate = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  );
  const startDate = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate() - maxPastDays,
  );
  return {
    startDate,
    endDate,
    startSlash: formatDateSlash(startDate),
    endSlash: formatDateSlash(endDate),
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
  const { startDate, endDate } = getSearchableDateRange(
    referenceDate,
    maxPastDays,
  );

  return (
    target.getTime() < startDate.getTime() ||
    target.getTime() > endDate.getTime()
  );
}

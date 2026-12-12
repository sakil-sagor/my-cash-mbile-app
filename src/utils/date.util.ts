/** Local calendar month start (00:00:00.000) as ISO string. */
export function getLocalMonthStart(reference = new Date()): string {
  const date = new Date(reference.getFullYear(), reference.getMonth(), 1);
  date.setHours(0, 0, 0, 0);
  return date.toISOString();
}

/** Local calendar month end (23:59:59.999) as ISO string. */
export function getLocalMonthEnd(reference = new Date()): string {
  const date = new Date(
    reference.getFullYear(),
    reference.getMonth() + 1,
    0,
    23,
    59,
    59,
    999,
  );
  return date.toISOString();
}

/** Local day start (00:00:00.000) as ISO string. */
export function getLocalDayStart(reference = new Date()): string {
  const date = new Date(reference);
  date.setHours(0, 0, 0, 0);
  return date.toISOString();
}

/** Local day end (23:59:59.999) as ISO string. */
export function getLocalDayEnd(reference = new Date()): string {
  const date = new Date(reference);
  date.setHours(23, 59, 59, 999);
  return date.toISOString();
}

/** Shift a date by N calendar months, preserving day-of-month when possible. */
export function shiftLocalMonth(reference: Date, deltaMonths: number): Date {
  return new Date(
    reference.getFullYear(),
    reference.getMonth() + deltaMonths,
    1,
  );
}

export function formatMonthYear(reference: Date): string {
  return reference.toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });
}

export function formatDisplayDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }

  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function toDateOnlyIso(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}T12:00:00.000Z`;
}

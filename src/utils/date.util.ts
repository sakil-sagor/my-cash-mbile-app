export const FINANCIAL_TIMEZONE = 'Europe/Madrid';

export interface CalendarDate {
  year: number;
  month: number;
  day: number;
}

interface ZonedParts extends CalendarDate {
  hour: number;
  minute: number;
  second: number;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function getZonedParts(
  instant: Date,
  timeZone: string = FINANCIAL_TIMEZONE,
): ZonedParts {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });

  const parts = formatter.formatToParts(instant);
  const read = (type: Intl.DateTimeFormatPartTypes): number => {
    const part = parts.find((item) => item.type === type);
    if (!part) {
      throw new Error(`Missing ${type} in timezone parts`);
    }
    return Number(part.value);
  };

  return {
    year: read('year'),
    month: read('month'),
    day: read('day'),
    hour: read('hour'),
    minute: read('minute'),
    second: read('second'),
  };
}

function getTimeZoneOffsetMs(instant: Date, timeZone: string): number {
  const zoned = getZonedParts(instant, timeZone);
  const asUtc = Date.UTC(
    zoned.year,
    zoned.month - 1,
    zoned.day,
    zoned.hour,
    zoned.minute,
    zoned.second,
  );
  return asUtc - instant.getTime();
}

export function zonedCivilTimeToUtc(
  date: CalendarDate,
  hour: number,
  minute: number,
  second: number,
  millisecond: number,
  timeZone: string = FINANCIAL_TIMEZONE,
): Date {
  const utcGuess = Date.UTC(
    date.year,
    date.month - 1,
    date.day,
    hour,
    minute,
    second,
    millisecond,
  );
  const firstPass = new Date(
    utcGuess - getTimeZoneOffsetMs(new Date(utcGuess), timeZone),
  );
  return new Date(utcGuess - getTimeZoneOffsetMs(firstPass, timeZone));
}

export function getMadridCalendarDate(instant: Date = new Date()): CalendarDate {
  const parts = getZonedParts(instant, FINANCIAL_TIMEZONE);
  return { year: parts.year, month: parts.month, day: parts.day };
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function madridStartOfDayUtc(date: CalendarDate): Date {
  return zonedCivilTimeToUtc(date, 0, 0, 0, 0);
}

export function madridEndOfDayUtc(date: CalendarDate): Date {
  const nextUtc = Date.UTC(date.year, date.month - 1, date.day + 1);
  const next = new Date(nextUtc);
  return new Date(
    madridStartOfDayUtc({
      year: next.getUTCFullYear(),
      month: next.getUTCMonth() + 1,
      day: next.getUTCDate(),
    }).getTime() - 1,
  );
}

export function madridPickerDate(date: CalendarDate): Date {
  return zonedCivilTimeToUtc(date, 12, 0, 0, 0);
}

export function getMadridTodayDate(now: Date = new Date()): Date {
  return madridPickerDate(getMadridCalendarDate(now));
}

/** Madrid calendar month start as ISO string. */
export function getMadridMonthStart(reference = new Date()): string {
  const madrid = getMadridCalendarDate(reference);
  return madridStartOfDayUtc({
    year: madrid.year,
    month: madrid.month,
    day: 1,
  }).toISOString();
}

/** Madrid calendar month end as ISO string. */
export function getMadridMonthEnd(reference = new Date()): string {
  const madrid = getMadridCalendarDate(reference);
  return madridEndOfDayUtc({
    year: madrid.year,
    month: madrid.month,
    day: daysInMonth(madrid.year, madrid.month),
  }).toISOString();
}

/** Madrid day start as ISO string. */
export function getMadridDayStart(reference = new Date()): string {
  return madridStartOfDayUtc(getMadridCalendarDate(reference)).toISOString();
}

/** Madrid day end as ISO string. */
export function getMadridDayEnd(reference = new Date()): string {
  return madridEndOfDayUtc(getMadridCalendarDate(reference)).toISOString();
}

/** Shift a Madrid calendar month, using the first day of the resulting month. */
export function shiftMadridMonth(reference: Date, deltaMonths: number): Date {
  const madrid = getMadridCalendarDate(reference);
  const totalMonths = madrid.year * 12 + (madrid.month - 1) + deltaMonths;
  const year = Math.floor(totalMonths / 12);
  const month = (totalMonths % 12) + 1;
  return madridPickerDate({ year, month, day: 1 });
}

export function startOfMadridMonth(reference = new Date()): Date {
  const madrid = getMadridCalendarDate(reference);
  return madridPickerDate({ year: madrid.year, month: madrid.month, day: 1 });
}

export function formatMonthYear(reference: Date): string {
  return reference.toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
    timeZone: FINANCIAL_TIMEZONE,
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
    timeZone: FINANCIAL_TIMEZONE,
  });
}

export function toDateOnlyIso(date: Date): string {
  const madrid = getMadridCalendarDate(date);
  return `${madrid.year}-${pad2(madrid.month)}-${pad2(madrid.day)}T12:00:00.000Z`;
}

/** @deprecated Use Madrid helpers. Kept as aliases during the timezone migration. */
export const getLocalMonthStart = getMadridMonthStart;
export const getLocalMonthEnd = getMadridMonthEnd;
export const getLocalDayStart = getMadridDayStart;
export const getLocalDayEnd = getMadridDayEnd;
export const shiftLocalMonth = shiftMadridMonth;

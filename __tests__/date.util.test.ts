import {
  formatDisplayDate,
  getMadridCalendarDate,
  getMadridMonthEnd,
  getMadridMonthStart,
  madridStartOfDayUtc,
  shiftMadridMonth,
  toDateOnlyIso,
} from '@/utils/date.util';

describe('Europe/Madrid date helpers', () => {
  it('maps a noon UTC instant to the same Madrid calendar day', () => {
    expect(getMadridCalendarDate(new Date('2026-12-27T12:00:00.000Z'))).toEqual({
      year: 2026,
      month: 12,
      day: 27,
    });
  });

  it('treats winter midnight in Madrid as the next calendar day', () => {
    expect(getMadridCalendarDate(new Date('2026-01-15T23:30:00.000Z'))).toEqual({
      year: 2026,
      month: 1,
      day: 16,
    });
  });

  it('keeps DST spring-forward noon timestamps on the intended Madrid date', () => {
    expect(getMadridCalendarDate(new Date('2026-03-29T12:00:00.000Z'))).toEqual({
      year: 2026,
      month: 3,
      day: 29,
    });
  });

  it('stores selected civil dates at noon UTC', () => {
    const picker = new Date('2026-12-20T12:00:00.000Z');
    expect(toDateOnlyIso(picker)).toBe('2026-12-20T12:00:00.000Z');
  });

  it('computes Madrid month bounds that stay on the Madrid calendar', () => {
    const start = getMadridMonthStart(new Date('2026-12-15T12:00:00.000Z'));
    const end = getMadridMonthEnd(new Date('2026-12-15T12:00:00.000Z'));

    expect(getMadridCalendarDate(new Date(start))).toEqual({
      year: 2026,
      month: 12,
      day: 1,
    });
    expect(getMadridCalendarDate(new Date(end))).toEqual({
      year: 2026,
      month: 12,
      day: 31,
    });
    expect(new Date(start).getTime()).toBe(
      madridStartOfDayUtc({ year: 2026, month: 12, day: 1 }).getTime(),
    );
  });

  it('shifts Madrid months without using device-local getters', () => {
    const shifted = shiftMadridMonth(new Date('2026-03-31T12:00:00.000Z'), -1);
    expect(getMadridCalendarDate(shifted)).toEqual({
      year: 2026,
      month: 2,
      day: 1,
    });
  });

  it('formats conflict dates with the Madrid calendar', () => {
    expect(formatDisplayDate('2026-11-15T12:00:00.000Z')).toMatch(/15/);
    expect(formatDisplayDate('2026-11-15T12:00:00.000Z')).toMatch(/2026/);
  });
});

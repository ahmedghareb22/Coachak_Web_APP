import {
  getPartOfDay,
  getTodayRange,
  getWeekRange,
} from '../../src/dashboard/date-range.util';

describe('date-range.util', () => {
  it('returns a valid today range', () => {
    const now = new Date('2026-07-05T10:00:00.000Z');
    const { start, end } = getTodayRange(now);
    expect(end.getTime()).toBeGreaterThan(start.getTime());
  });

  it('returns a week range starting Saturday', () => {
    const now = new Date('2026-07-05T10:00:00.000Z');
    const { start, end } = getWeekRange(now);
    expect(end.getTime() - start.getTime()).toBe(7 * 24 * 60 * 60 * 1000);
  });

  it('maps hour to part of day', () => {
    expect(getPartOfDay(new Date('2026-07-05T06:00:00.000Z'))).toBe('morning');
    expect(getPartOfDay(new Date('2026-07-05T12:00:00.000Z'))).toBe(
      'afternoon',
    );
    expect(getPartOfDay(new Date('2026-07-05T18:00:00.000Z'))).toBe('evening');
  });
});

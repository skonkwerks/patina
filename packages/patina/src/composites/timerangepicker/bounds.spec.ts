import { describe, expect, it } from 'vitest';

import { timeRangeBounds } from './bounds.js';

const HOUR = 3_600_000;

describe('timeRangeBounds', () => {
  it('reaches back from now by a relative range', () => {
    const now = Date.UTC(2026, 11, 29, 12);
    expect(
      timeRangeBounds(
        { type: 'relative', amount: 7, unit: 'day' },
        { timeZone: 'UTC', now },
      ),
    ).toEqual({ start: Date.UTC(2026, 11, 22, 12), end: now });
    expect(
      timeRangeBounds(
        { type: 'relative', amount: 3, unit: 'hour' },
        { timeZone: 'UTC', now },
      ),
    ).toEqual({ start: now - 3 * HOUR, end: now });
  });

  it('counts months on the calendar, to the last day of a shorter month', () => {
    const now = Date.UTC(2027, 2, 31, 10);
    expect(
      timeRangeBounds(
        { type: 'relative', amount: 1, unit: 'month' },
        { timeZone: 'UTC', now },
      ).start,
    ).toBe(Date.UTC(2027, 1, 28, 10));
  });

  it('counts a day across a clock change on the zone’s clock', () => {
    // Noon on March 8, 2026 in New York, hours after the clocks went forward: noon the day before
    // was 23 hours earlier.
    const now = Date.UTC(2026, 2, 8, 16);
    const { start } = timeRangeBounds(
      { type: 'relative', amount: 1, unit: 'day' },
      { now, timeZone: 'America/New_York' },
    );
    expect(start).toBe(Date.UTC(2026, 2, 7, 17));
    expect(now - start).toBe(23 * HOUR);
  });

  it('reads an absolute range of instants as they are', () => {
    expect(
      timeRangeBounds(
        {
          type: 'absolute',
          startDate: '2026-12-01T05:00:00.000Z',
          endDate: '2026-12-02T05:00:00.000Z',
        },
        { timeZone: 'UTC' },
      ),
    ).toEqual({
      start: Date.UTC(2026, 11, 1, 5),
      end: Date.UTC(2026, 11, 2, 5),
    });
  });

  it('runs a range of dates from midnight to the last moment of its end, in the zone', () => {
    const range = {
      type: 'absolute',
      startDate: '2026-12-01',
      endDate: '2026-12-07',
    } as const;
    expect(timeRangeBounds(range, { timeZone: 'UTC' })).toEqual({
      start: Date.UTC(2026, 11, 1),
      end: Date.UTC(2026, 11, 8) - 1,
    });
    expect(timeRangeBounds(range, { timeZone: 'America/New_York' })).toEqual({
      start: Date.UTC(2026, 11, 1, 5),
      end: Date.UTC(2026, 11, 8, 5) - 1,
    });
  });

  it('gives NaN for a string that is not an ISO date, or has no offset', () => {
    const { start, end } = timeRangeBounds(
      {
        type: 'absolute',
        startDate: '2026-12-01T00:00:00',
        endDate: '2026-13-45',
      },
      { timeZone: 'UTC' },
    );
    expect(start).toBeNaN();
    expect(end).toBeNaN();
  });
});

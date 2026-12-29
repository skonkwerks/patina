import { CalendarDate, CalendarDateTime } from '@internationalized/date';
import { describe, expect, it } from 'vitest';

import {
  customKey,
  endAt,
  pendingFrom,
  type PendingRange,
  pendingValue,
  withDays,
} from './pending.js';
import type { RelativeTimeOption } from './types.js';

const OPTIONS: readonly RelativeTimeOption[] = [
  { type: 'relative', key: '24h', amount: 24, unit: 'hour' },
  { type: 'relative', key: '7d', amount: 7, unit: 'day' },
];
const NEW_YORK = 'America/New_York';

describe('customKey', () => {
  it('is a key none of the options has', () => {
    expect(customKey(OPTIONS)).toBe('custom');
    const taken = (...keys: string[]): RelativeTimeOption[] =>
      keys.map((key) => ({ type: 'relative', key, amount: 1, unit: 'day' }));
    expect(customKey(taken('custom'))).toBe('custom-1');
    expect(customKey(taken('custom', 'custom-1'))).toBe('custom-2');
  });
});

describe('pendingFrom', () => {
  it('starts on the first kind offered and the first option', () => {
    expect(pendingFrom(null, OPTIONS, 'both', 'UTC')).toEqual({
      kind: 'relative',
      key: '24h',
      amount: null,
      unit: 'day',
      start: null,
      end: null,
    });
    expect(pendingFrom(null, OPTIONS, 'absolute', 'UTC').kind).toBe('absolute');
  });

  it('finds a relative value’s option by key, or by amount and unit', () => {
    const week = { type: 'relative', amount: 7, unit: 'day' } as const;
    expect(
      pendingFrom({ ...week, key: '7d' }, OPTIONS, 'both', 'UTC').key,
    ).toBe('7d');
    expect(pendingFrom(week, OPTIONS, 'both', 'UTC').key).toBe('7d');
    expect(
      pendingFrom(
        { type: 'relative', amount: 3, unit: 'hour' },
        OPTIONS,
        'both',
        'UTC',
      ),
    ).toMatchObject({ key: 'custom', amount: 3, unit: 'hour' });
  });

  it('opens on a kind the picker offers, whatever the value’s', () => {
    const week = { type: 'relative', amount: 7, unit: 'day' } as const;
    expect(pendingFrom(week, OPTIONS, 'absolute', 'UTC').kind).toBe('absolute');
  });

  it('reads an absolute value’s dates on the zone’s clock', () => {
    const pending = pendingFrom(
      {
        type: 'absolute',
        startDate: '2026-12-01T05:00:00.000Z',
        endDate: '2026-12-02',
      },
      OPTIONS,
      'both',
      NEW_YORK,
    );
    expect(pending.kind).toBe('absolute');
    expect(pending.start?.toString()).toBe('2026-12-01T00:00:00');
    expect(pending.end?.toString()).toBe('2026-12-02T00:00:00');
  });
});

const absolute = (
  start: CalendarDateTime | null,
  end: CalendarDateTime | null,
): PendingRange => ({
  kind: 'absolute',
  key: '24h',
  amount: null,
  unit: 'day',
  start,
  end,
});

describe('withDays', () => {
  const days = {
    start: new CalendarDate(2026, 12, 1),
    end: new CalendarDate(2026, 12, 7),
  };

  it('starts at midnight and ends at the end of its day when no time is set', () => {
    const { start, end } = withDays(absolute(null, null), days);
    expect(start?.toString()).toBe('2026-12-01T00:00:00');
    expect(end?.toString()).toBe('2026-12-07T23:59:59.999');
  });

  it('keeps the times already set', () => {
    const { start, end } = withDays(
      absolute(
        new CalendarDateTime(2026, 11, 3, 9, 30),
        new CalendarDateTime(2026, 11, 4, 17, 0),
      ),
      days,
    );
    expect(start?.toString()).toBe('2026-12-01T09:30:00');
    expect(end?.toString()).toBe('2026-12-07T17:00:00');
  });
});

describe('endAt', () => {
  it('ends the day at its last minute, and any other minute as it starts', () => {
    const picked = new CalendarDateTime(2026, 12, 7, 23, 59, 59, 999);
    expect(endAt(new CalendarDateTime(2026, 12, 7, 23, 59))).toEqual(picked);
    expect(endAt(picked.set({ hour: 17, minute: 0 })).toString()).toBe(
      '2026-12-07T17:00:00',
    );
  });
});

describe('pendingValue', () => {
  const relative = (key: string, amount: number | null): PendingRange => ({
    kind: 'relative',
    key,
    amount,
    unit: 'hour',
    start: null,
    end: null,
  });

  it('gives a chosen option with its key', () => {
    expect(pendingValue(relative('7d', null), OPTIONS, false, 'UTC')).toEqual({
      type: 'relative',
      key: '7d',
      amount: 7,
      unit: 'day',
    });
  });

  it('takes a custom amount only as a whole number of 1 or more', () => {
    expect(pendingValue(relative('custom', 3), OPTIONS, false, 'UTC')).toEqual({
      type: 'relative',
      amount: 3,
      unit: 'hour',
    });
    for (const amount of [null, 0, -2, 2.5]) {
      expect(
        pendingValue(relative('custom', amount), OPTIONS, false, 'UTC'),
      ).toBeNull();
    }
  });

  it('needs both dates, the start before the end', () => {
    const nine = new CalendarDateTime(2026, 12, 1, 9);
    const five = new CalendarDateTime(2026, 12, 1, 17);
    expect(
      pendingValue(absolute(nine, null), OPTIONS, false, 'UTC'),
    ).toBeNull();
    expect(
      pendingValue(absolute(five, nine), OPTIONS, false, 'UTC'),
    ).toBeNull();
    expect(
      pendingValue(absolute(nine, nine), OPTIONS, false, 'UTC'),
    ).toBeNull();
  });

  it('writes the dates in UTC from the zone’s clock', () => {
    expect(
      pendingValue(
        absolute(
          new CalendarDateTime(2026, 12, 1, 0),
          new CalendarDateTime(2026, 12, 1, 18, 30),
        ),
        OPTIONS,
        false,
        NEW_YORK,
      ),
    ).toEqual({
      type: 'absolute',
      startDate: '2026-12-01T05:00:00.000Z',
      endDate: '2026-12-01T23:30:00.000Z',
    });
  });

  it('writes calendar dates for dates only, one day being a range', () => {
    const first = new CalendarDateTime(2026, 12, 1, 0);
    const later = new CalendarDateTime(2026, 12, 1, 23, 59);
    expect(pendingValue(absolute(first, later), OPTIONS, true, 'UTC')).toEqual({
      type: 'absolute',
      startDate: '2026-12-01',
      endDate: '2026-12-01',
    });
    expect(
      pendingValue(
        absolute(new CalendarDateTime(2026, 12, 2, 0), first),
        OPTIONS,
        true,
        'UTC',
      ),
    ).toBeNull();
  });
});

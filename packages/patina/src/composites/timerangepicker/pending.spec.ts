import { CalendarDate, Time } from '@internationalized/date';
import { describe, expect, it } from 'vitest';

import {
  customKey,
  endTimeAt,
  isTimeReversed,
  pendingFrom,
  type PendingRange,
  pendingValue,
} from './pending.js';
import type { AbsoluteTimeRange, RelativeTimeOption } from './types.js';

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
      startDate: null,
      startTime: new Time(),
      endDate: null,
      endTime: new Time(23, 59, 59, 999),
      opened: null,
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
    expect(pending.startDate?.toString()).toBe('2026-12-01');
    expect(pending.startTime?.toString()).toBe('00:00:00');
    expect(pending.endDate?.toString()).toBe('2026-12-02');
    expect(pending.endTime?.toString()).toBe('00:00:00');
  });
});

/** The first days of December 2026. */
const day = (number: number) => new CalendarDate(2026, 12, number);

const absolute = (
  startDate: CalendarDate | null,
  startTime: Time | null,
  endDate: CalendarDate | null,
  endTime: Time | null,
): PendingRange => ({
  kind: 'absolute',
  key: '24h',
  amount: null,
  unit: 'day',
  startDate,
  startTime,
  endDate,
  endTime,
  opened: null,
});

describe('a range left as the picker opened on it', () => {
  const reapplied = (startDate: string, endDate: string) => {
    const value: AbsoluteTimeRange = { type: 'absolute', startDate, endDate };
    const pending = pendingFrom(value, OPTIONS, 'both', NEW_YORK);
    return [value, pendingValue(pending, OPTIONS, false, NEW_YORK)] as const;
  };

  it('keeps its seconds', () => {
    const [value, applied] = reapplied(
      '2026-12-01T14:00:10.000Z',
      '2026-12-01T14:00:40.000Z',
    );
    expect(applied).toEqual(value);
  });

  it('keeps its instants in the hour that comes twice when clocks go back', () => {
    // 1:45 AM, then 1:15 AM half an hour later.
    const [value, applied] = reapplied(
      '2026-11-01T05:45:00.000Z',
      '2026-11-01T06:15:00.000Z',
    );
    expect(applied).toEqual(value);
  });
});

describe('isTimeReversed', () => {
  it('judges the instants in the hour clocks skip', () => {
    // 2:45 AM does not exist on this day: it is 3:45 AM.
    const march = new CalendarDate(2026, 3, 8);
    const pending = absolute(march, new Time(2, 45), march, null);
    expect(isTimeReversed(pending, new Time(3, 15), NEW_YORK)).toBe(true);
    expect(isTimeReversed(pending, new Time(3, 15), 'UTC')).toBe(false);
  });
});

describe('endTimeAt', () => {
  it('ends the day at its last minute, and any other minute as it starts', () => {
    const last = new Time(23, 59, 59, 999);
    expect(endTimeAt(new Time(23, 59))).toEqual(last);
    expect(endTimeAt(last.set({ hour: 17, minute: 0 }))).toEqual(new Time(17));
  });
});

describe('pendingValue', () => {
  const relative = (key: string, amount: number | null): PendingRange => ({
    kind: 'relative',
    key,
    amount,
    unit: 'hour',
    startDate: null,
    startTime: null,
    endDate: null,
    endTime: null,
    opened: null,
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

  it('needs every date and time, the start before the end', () => {
    const [nine, five] = [new Time(9), new Time(17)];
    for (const pending of [
      absolute(day(1), nine, null, five),
      absolute(day(1), null, day(1), five),
      absolute(day(1), five, day(1), nine),
      absolute(day(1), nine, day(1), nine),
      absolute(day(2), nine, day(1), five),
    ]) {
      expect(pendingValue(pending, OPTIONS, false, 'UTC')).toBeNull();
    }
    expect(
      pendingValue(absolute(day(1), five, day(2), nine), OPTIONS, false, 'UTC'),
    ).toEqual({
      type: 'absolute',
      startDate: '2026-12-01T17:00:00.000Z',
      endDate: '2026-12-02T09:00:00.000Z',
    });
  });

  it('writes the dates in UTC from the zone’s clock', () => {
    expect(
      pendingValue(
        absolute(day(1), new Time(), day(1), new Time(18, 30)),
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
    expect(
      pendingValue(absolute(day(1), null, day(1), null), OPTIONS, true, 'UTC'),
    ).toEqual({
      type: 'absolute',
      startDate: '2026-12-01',
      endDate: '2026-12-01',
    });
    expect(
      pendingValue(absolute(day(2), null, day(1), null), OPTIONS, true, 'UTC'),
    ).toBeNull();
  });
});

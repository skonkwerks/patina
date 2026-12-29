import {
  type CalendarDate,
  type CalendarDateTime,
  Time,
  toCalendarDate,
  toCalendarDateTime,
  toZoned,
} from '@internationalized/date';

import { readDate } from './dates.js';
import type {
  RelativeTimeOption,
  TimeRange,
  TimeRangeKinds,
  TimeUnit,
} from './types.js';

/** The range being chosen in the open picker, before Apply makes it the value. */
export type PendingRange = Readonly<{
  kind: TimeRange['type'];
  /** The relative option chosen, by its key, or the custom range's key. */
  key: string;
  /** The custom range's amount; `null` while its field is empty. */
  amount: number | null;
  unit: TimeUnit;
  start: CalendarDateTime | null;
  end: CalendarDateTime | null;
}>;

/** A key for the custom range that none of the options has. */
export const customKey = (options: readonly RelativeTimeOption[]) => {
  const keys = new Set(options.map((option) => option.key));
  let key = 'custom';
  for (let n = 1; keys.has(key); n += 1) {
    key = `custom-${n}`;
  }
  return key;
};

/**
 * The picker's value as a range to change: its kind, if the picker offers it; its relative option,
 * found by key or, with none, by amount and unit, else the custom range; its dates, in the time
 * zone. With no value, the first kind offered and the first option.
 */
export const pendingFrom = (
  value: TimeRange | null,
  options: readonly RelativeTimeOption[],
  kinds: TimeRangeKinds,
  timeZone: string,
): PendingRange => {
  const custom = customKey(options);
  const offered = value !== null && (kinds === 'both' || kinds === value.type);
  const kind = offered
    ? value.type
    : kinds === 'absolute'
      ? 'absolute'
      : 'relative';
  if (value?.type === 'relative') {
    const option = options.find((candidate) =>
      value.key === undefined
        ? candidate.amount === value.amount && candidate.unit === value.unit
        : candidate.key === value.key,
    );
    return {
      kind,
      key: option?.key ?? custom,
      amount: value.amount,
      unit: value.unit,
      start: null,
      end: null,
    };
  }
  return {
    kind,
    key: options[0]?.key ?? custom,
    amount: null,
    unit: 'day',
    start: value === null ? null : readDate(value.startDate, timeZone),
    end: value === null ? null : readDate(value.endDate, timeZone),
  };
};

/** Whether a custom range's amount can be applied: a whole number of 1 or more. */
export const isAmount = (amount: number) =>
  Number.isInteger(amount) && amount >= 1;

/**
 * Whether a range's start comes too late for its end: dates only, on a later day; with times, at
 * or after the end.
 */
export const isReversed = (
  start: CalendarDateTime | null,
  end: CalendarDateTime,
  isDateOnly: boolean,
) =>
  start !== null &&
  (isDateOnly
    ? toCalendarDate(start).compare(toCalendarDate(end)) > 0
    : start.compare(end) >= 0);

/**
 * An end as typed, to the minute. A range includes its end, so the last minute of a day stands for
 * the end of that day, its last millisecond.
 */
export const endAt = (end: CalendarDateTime) =>
  end.set(
    end.hour === 23 && end.minute === 59
      ? { second: 59, millisecond: 999 }
      : { second: 0, millisecond: 0 },
  );

/**
 * The days a calendar picked, kept with the times already set; with none set, the start at
 * midnight and the end at the end of its day.
 */
export const withDays = (
  pending: PendingRange,
  days: Readonly<{ start: CalendarDate; end: CalendarDate }>,
): PendingRange => {
  const dayOf = ({ year, month, day }: CalendarDate) => ({ year, month, day });
  return {
    ...pending,
    start:
      pending.start?.set(dayOf(days.start)) ?? toCalendarDateTime(days.start),
    end:
      pending.end?.set(dayOf(days.end)) ??
      endAt(toCalendarDateTime(days.end, new Time(23, 59))),
  };
};

/**
 * The pending range as the picker's value, or `null` for one that cannot be applied, which its
 * fields say (`isAmount`, `isReversed`, a date missing). Dates are written in UTC
 * (`toAbsoluteString`), or as calendar dates when `isDateOnly`.
 */
export const pendingValue = (
  pending: PendingRange,
  options: readonly RelativeTimeOption[],
  isDateOnly: boolean,
  timeZone: string,
): TimeRange | null => {
  if (pending.kind === 'relative') {
    const option = options.find((candidate) => candidate.key === pending.key);
    if (option !== undefined) {
      const { key, amount, unit } = option;
      return { type: 'relative', key, amount, unit };
    }
    const { amount, unit } = pending;
    return amount !== null && isAmount(amount)
      ? { type: 'relative', amount, unit }
      : null;
  }
  const { start, end } = pending;
  if (start === null || end === null || isReversed(start, end, isDateOnly)) {
    return null;
  }
  const write = (date: CalendarDateTime) =>
    isDateOnly
      ? toCalendarDate(date).toString()
      : toZoned(date, timeZone).toAbsoluteString();
  return { type: 'absolute', startDate: write(start), endDate: write(end) };
};

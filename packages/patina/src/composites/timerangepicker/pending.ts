import {
  type CalendarDate,
  Time,
  toCalendarDate,
  toCalendarDateTime,
  toTime,
  toZoned,
} from '@internationalized/date';

import { readDate, readInstant } from './dates.js';
import type {
  AbsoluteTimeRange,
  RelativeTimeOption,
  TimeRange,
  TimeRangeKinds,
  TimeUnit,
} from './types.js';

/**
 * The range being chosen in the open picker, before Apply makes it the value. An absolute range's
 * days and times are apart, as its fields are. The times start filled in, at the first day's midnight
 * and the last day's end, so picking days is enough.
 */
export type PendingRange = Readonly<{
  kind: TimeRange['type'];
  /** The relative option chosen, by its key, or the custom range's key. */
  key: string;
  /** The custom range's amount; `null` while its field is empty. */
  amount: number | null;
  unit: TimeUnit;
  startDate: CalendarDate | null;
  startTime: Time | null;
  endDate: CalendarDate | null;
  endTime: Time | null;
  /** The absolute range the picker opened on, for an end that is left as it was. */
  opened: AbsoluteTimeRange | null;
}>;

/** The last time of a day, which stands for its end. */
const DAY_END = new Time(23, 59, 59, 999);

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
      startDate: null,
      startTime: new Time(),
      endDate: null,
      endTime: DAY_END,
      opened: null,
    };
  }
  const start = value === null ? null : readDate(value.startDate, timeZone);
  const end = value === null ? null : readDate(value.endDate, timeZone);
  return {
    kind,
    key: options[0]?.key ?? custom,
    amount: null,
    unit: 'day',
    startDate: start && toCalendarDate(start),
    startTime: start === null ? new Time() : toTime(start),
    endDate: end && toCalendarDate(end),
    endTime: end === null ? DAY_END : toTime(end),
    opened: value,
  };
};

/** Whether a custom range's amount can be applied: a whole number of 1 or more. */
export const isAmount = (amount: number) =>
  Number.isInteger(amount) && amount >= 1;

/** Whether an end date comes before the start's. One day may be a range. */
export const isDateReversed = (
  { startDate }: PendingRange,
  endDate: CalendarDate,
) => startDate !== null && startDate.compare(endDate) > 0;

/**
 * The instant of a day and time on the zone's clock. One left as the picker opened on it keeps the
 * instant it was read from: where clocks go back, one time on the clock is two instants.
 */
const instantOf = (
  date: CalendarDate,
  time: Time,
  opened: string | undefined,
  timeZone: string,
) => {
  const dateTime = toCalendarDateTime(date, time);
  const read = opened === undefined ? null : readDate(opened, timeZone);
  return opened !== undefined && read?.compare(dateTime) === 0
    ? readInstant(opened, timeZone)
    : toZoned(dateTime, timeZone).toDate().getTime();
};

/** Whether, on a range of one day, an end time is not after the start's, in the zone. */
export const isTimeReversed = (
  { startDate, startTime, endDate, opened }: PendingRange,
  endTime: Time,
  timeZone: string,
) =>
  startDate !== null &&
  endDate !== null &&
  startTime !== null &&
  startDate.compare(endDate) === 0 &&
  instantOf(startDate, startTime, opened?.startDate, timeZone) >=
    instantOf(endDate, endTime, opened?.endDate, timeZone);

/**
 * An end time as typed, to the minute. A range includes its end, so the last minute of a day stands
 * for the end of that day, its last millisecond.
 */
export const endTimeAt = (time: Time) =>
  time.set(
    time.hour === 23 && time.minute === 59
      ? { second: DAY_END.second, millisecond: DAY_END.millisecond }
      : { second: 0, millisecond: 0 },
  );

/**
 * The pending range as the picker's value, or `null` for one that cannot be applied, which its
 * fields say (`isAmount`, `isDateReversed`, `isTimeReversed`, a date or a time missing). Dates are written in UTC, or as calendar dates when `isDateOnly`.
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
  const { startDate, startTime, endDate, endTime, opened } = pending;
  if (
    startDate === null ||
    endDate === null ||
    isDateReversed(pending, endDate)
  ) {
    return null;
  }
  if (isDateOnly) {
    return {
      type: 'absolute',
      startDate: startDate.toString(),
      endDate: endDate.toString(),
    };
  }
  if (
    startTime === null ||
    endTime === null ||
    isTimeReversed(pending, endTime, timeZone)
  ) {
    return null;
  }
  const write = (date: CalendarDate, time: Time, from: string | undefined) =>
    new Date(instantOf(date, time, from, timeZone)).toISOString();
  return {
    type: 'absolute',
    startDate: write(startDate, startTime, opened?.startDate),
    endDate: write(endDate, endTime, opened?.endDate),
  };
};

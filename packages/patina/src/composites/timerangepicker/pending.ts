import {
  type CalendarDate,
  fromAbsolute,
  Time,
  toCalendarDate,
  toCalendarDateTime,
  toTime,
  toZoned,
} from '@internationalized/date';

import { readDate, readInstant } from './dates.js';
import type {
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
  /**
   * The start's instant, in milliseconds, while it is known: from the value, or from another zone's
   * clock. `null` once a person edits the start, whose instant its day and time then give. The clock
   * alone cannot say it where clocks go back, since one time there is two instants.
   */
  startAt: number | null;
  /** The end's instant, as `startAt`. */
  endAt: number | null;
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
      startAt: null,
      endAt: null,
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
    startAt: value && start && readInstant(value.startDate, timeZone),
    endAt: value && end && readInstant(value.endDate, timeZone),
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

/** An end's instant, in milliseconds: the known one, or its day and time on the zone's clock. */
const instantOf = (
  date: CalendarDate,
  time: Time,
  known: number | null,
  timeZone: string,
) =>
  known ?? toZoned(toCalendarDateTime(date, time), timeZone).toDate().getTime();

/**
 * The range on another zone's clock, at the same instants. An end with no date yet keeps its time,
 * which is no instant, so a range still starts at a midnight.
 */
export const inZone = (
  pending: PendingRange,
  from: string,
  to: string,
): PendingRange => {
  const moved = (
    date: CalendarDate | null,
    time: Time | null,
    known: number | null,
  ) => {
    if (date === null || time === null) {
      return { date, time, at: null };
    }
    const at = instantOf(date, time, known, from);
    const shown = fromAbsolute(at, to);
    return { date: toCalendarDate(shown), time: toTime(shown), at };
  };
  const start = moved(pending.startDate, pending.startTime, pending.startAt);
  const end = moved(pending.endDate, pending.endTime, pending.endAt);
  return {
    ...pending,
    startDate: start.date,
    startTime: start.time,
    startAt: start.at,
    endDate: end.date,
    endTime: end.time,
    endAt: end.at,
  };
};

/** Whether, on a range of one day, an end time is not after the start's, in the zone. */
export const isTimeReversed = (
  { startDate, startTime, startAt, endDate, endAt }: PendingRange,
  endTime: Time,
  timeZone: string,
) =>
  startDate !== null &&
  endDate !== null &&
  startTime !== null &&
  startDate.compare(endDate) === 0 &&
  instantOf(startDate, startTime, startAt, timeZone) >=
    instantOf(endDate, endTime, endAt, timeZone);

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
  const { startDate, startTime, endDate, endTime } = pending;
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
  const write = (date: CalendarDate, time: Time, known: number | null) =>
    new Date(instantOf(date, time, known, timeZone)).toISOString();
  return {
    type: 'absolute',
    startDate: write(startDate, startTime, pending.startAt),
    endDate: write(endDate, endTime, pending.endAt),
  };
};

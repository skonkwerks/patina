import {
  type CalendarDateTime,
  getLocalTimeZone,
  parseAbsolute,
  parseDate,
  toCalendarDateTime,
  toZoned,
} from '@internationalized/date';

import type { TimeUnit } from './types.js';

/** An ISO calendar date with no time, such as `2026-12-01`. */
export const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/** A time zone by its IANA name, with `local` for the person's own. */
export const zoneNamed = (timeZone: string) =>
  timeZone === 'local' ? getLocalTimeZone() : timeZone;

/** The field of a duration that counts each unit. */
export const UNIT_FIELD = {
  second: 'seconds',
  minute: 'minutes',
  hour: 'hours',
  day: 'days',
  week: 'weeks',
  month: 'months',
  year: 'years',
} as const satisfies Record<TimeUnit, string>;

/**
 * An ISO string as the date and time it shows in the time zone: a calendar date at midnight, or an
 * instant with its offset. `null` for a string that is neither.
 */
export const readDate = (
  text: string,
  timeZone: string,
): CalendarDateTime | null => {
  try {
    return DATE_ONLY.test(text)
      ? toCalendarDateTime(parseDate(text))
      : toCalendarDateTime(parseAbsolute(text, timeZone));
  } catch {
    return null;
  }
};

/**
 * The instant an ISO string names, in milliseconds since the epoch: a calendar date's midnight in
 * the time zone, `days` after it, or an instant with its offset. `NaN` for a string that is
 * neither, such as a time with no offset, which names no one instant.
 */
export const readInstant = (text: string, timeZone: string, days = 0) => {
  try {
    const date = DATE_ONLY.test(text)
      ? toZoned(parseDate(text).add({ days }), timeZone)
      : parseAbsolute(text, timeZone);
    return date.toDate().getTime();
  } catch {
    return Number.NaN;
  }
};

import { fromAbsolute } from '@internationalized/date';

import { DATE_ONLY, readInstant, UNIT_FIELD, zoneNamed } from './dates.js';
import type { TimeRange } from './types.js';

/**
 * A range's start and end, in milliseconds since the epoch, both in the range: a chart's `xAxis`
 * `min` and `max`, and the points with `x >= start && x <= end`.
 */
export type TimeRangeBounds = Readonly<{ start: number; end: number }>;

/**
 * Where a range starts and ends, for a chart's `xAxis` (`min: start, max: end`) and the page's
 * query. A relative range ends `now` and reaches back on the time zone's calendar, so the last
 * month from March 31 starts on the last day of February, and a day across a clock change is 23
 * or 25 hours. An absolute range of dates runs from its start date's midnight to the last
 * millisecond of its end date, in the time zone, which is the picker's own `timeZone`: an IANA name, or
 * `local` for the person's. A string
 * that is neither an ISO date nor an ISO time with its offset gives `NaN`.
 */
export const timeRangeBounds = (
  range: TimeRange,
  {
    timeZone: zone,
    now = Date.now(),
  }: Readonly<{ timeZone: string; now?: number }>,
): TimeRangeBounds => {
  const timeZone = zoneNamed(zone);
  if (range.type === 'relative') {
    const start = fromAbsolute(now, timeZone).subtract({
      [UNIT_FIELD[range.unit]]: range.amount,
    });
    return { start: start.toDate().getTime(), end: now };
  }
  const { startDate, endDate } = range;
  return {
    start: readInstant(startDate, timeZone),
    end: DATE_ONLY.test(endDate)
      ? readInstant(endDate, timeZone, 1) - 1
      : readInstant(endDate, timeZone),
  };
};

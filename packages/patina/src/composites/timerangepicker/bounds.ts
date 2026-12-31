import { fromAbsolute } from '@internationalized/date';

import { DATE_ONLY, readInstant, UNIT_FIELD, zoneNamed } from './dates.js';
import type { TimeRange } from './types.js';

/** The start and end of a range, both inclusive. */
export type TimeRangeBounds = Readonly<{
  /** The start, in milliseconds since the Unix epoch. */
  start: number;
  /** The end, in milliseconds since the Unix epoch. */
  end: number;
}>;

/**
 * Converts a range to its start and end times, such as for the `min` and `max` of a chart's `xAxis`
 * and for a query. A relative range ends at `now` and is calculated on the calendar of `timeZone`,
 * including clock changes. A range of dates covers both days in full. Returns `NaN` for a string
 * that is not an ISO date, or an ISO time with an offset.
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

import {
  type CalendarDate,
  DateFormatter,
  getLocalTimeZone,
  type Time,
  toCalendarDateTime,
  today,
} from '@internationalized/date';

import { SITE_LOCALE } from '../../../lib/locale.js';

/** A range of days, as the range picker and the range calendar give it. */
export type Range = { start: CalendarDate; end: CalendarDate };

/** The width of one field on the page. */
export const FIELD = 'w-72';

const longDate = new DateFormatter(SITE_LOCALE, { dateStyle: 'long' });
const shortTime = new DateFormatter(SITE_LOCALE, { timeStyle: 'short' });

/** A date in words, such as "November 18, 2026". */
export const spoken = (date: CalendarDate) =>
  longDate.format(date.toDate(getLocalTimeZone()));

/** A time of today in words, such as "9:30 AM". */
export const spokenTime = (time: Time) =>
  shortTime.format(
    toCalendarDateTime(today(getLocalTimeZone()), time).toDate(
      getLocalTimeZone(),
    ),
  );

/** A range in words, such as "November 18, 2026 to November 21, 2026". */
export const spokenRange = (range: Range | null) =>
  range === null
    ? 'No dates chosen'
    : `${spoken(range.start)} to ${spoken(range.end)}`;

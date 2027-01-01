import { withPlainSpaces } from '../../internal/datetext.js';
import { DATE_ONLY, readInstant } from './dates.js';
import type {
  AbsoluteTimeRange,
  RelativeTimeRange,
  TimeUnit,
} from './types.js';

/** A number of units in the locale's words, such as "7 days". */
export const durationText = (amount: number, unit: TimeUnit, locale: string) =>
  new Intl.NumberFormat(locale, {
    style: 'unit',
    unit,
    unitDisplay: 'long',
  }).format(amount);

/** A unit's word in the locale, as the amount makes it, such as "days" for 7. */
export const unitText = (unit: TimeUnit, amount: number, locale: string) =>
  new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'long' })
    .formatToParts(amount)
    .find((part) => part.type === 'unit')?.value ?? unit;

/** A relative range in words, such as "Last 7 days": the app's `lastText` around the duration. */
export const relativeText = (
  { amount, unit }: Pick<RelativeTimeRange, 'amount' | 'unit'>,
  locale: string,
  lastText: (duration: string) => string,
) => lastText(durationText(amount, unit, locale));

/**
 * An absolute range in the locale's words: dates alone for calendar dates, or dates and times in
 * the time zone, named. A string that is not an ISO date is shown as it is, through `rangeText`.
 */
export const absoluteText = (
  { startDate, endDate }: AbsoluteTimeRange,
  locale: string,
  timeZone: string,
  rangeText: (start: string, end: string) => string,
) => {
  const isDateOnly = DATE_ONLY.test(startDate) && DATE_ONLY.test(endDate);
  // A calendar date is read as midnight in UTC and written in UTC, so it keeps its day.
  const at = (text: string) => readInstant(text, isDateOnly ? 'UTC' : timeZone);
  const [start, end] = [at(startDate), at(endDate)];
  if (Number.isNaN(start) || Number.isNaN(end)) {
    return rangeText(startDate, endDate);
  }
  const format = new Intl.DateTimeFormat(
    locale,
    isDateOnly
      ? { dateStyle: 'medium', timeZone: 'UTC' }
      : {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: 'numeric',
          minute: '2-digit',
          timeZone,
          timeZoneName: 'short',
        },
  );
  return withPlainSpaces(format.formatRange(start, end));
};

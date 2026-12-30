/** A unit a relative range counts back in. */
export type TimeUnit =
  'second' | 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year';

/**
 * A range that ends now and reaches back `amount` `unit`s, such as the last 7 days. `key` names the
 * option it was chosen from, if it was one of the picker's `relativeOptions`.
 */
export type RelativeTimeRange = Readonly<{
  type: 'relative';
  amount: number;
  unit: TimeUnit;
  key?: string;
}>;

/**
 * A range between two fixed times, as ISO 8601 strings: instants always in UTC, whichever clock the
 * times were typed on
 * (`2026-12-01T00:00:00.000Z`), or calendar dates (`2026-12-01`) when the picker takes dates only
 * (`isDateOnly`), the end date included.
 */
export type AbsoluteTimeRange = Readonly<{
  type: 'absolute';
  startDate: string;
  endDate: string;
}>;

/** A time range: relative to now, or between two fixed times. Cloudscape's `DateRangePicker` value. */
export type TimeRange = RelativeTimeRange | AbsoluteTimeRange;

/** A relative range the picker offers by name, such as the last 24 hours. */
export type RelativeTimeOption = Readonly<{
  type: 'relative';
  key: string;
  amount: number;
  unit: TimeUnit;
}>;

/** Which kinds of range the picker offers: both, with a choice between them, or one alone. */
export type TimeRangeKinds = 'both' | 'relative' | 'absolute';

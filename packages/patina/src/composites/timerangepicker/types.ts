/** The unit of a relative range. */
export type TimeUnit =
  'second' | 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year';

/** A range that ends at the current time, such as the last 7 days. */
export type RelativeTimeRange = Readonly<{
  /** Identifies a relative range. */
  type: 'relative';
  /** The number of units before the current time. */
  amount: number;
  /** The unit of `amount`. */
  unit: TimeUnit;
  /** The `key` of the option in `relativeOptions`. Not set for a custom range. */
  key?: string;
}>;

/** A range between two fixed times. */
export type AbsoluteTimeRange = Readonly<{
  /** Identifies an absolute range. */
  type: 'absolute';
  /**
   * The start as an ISO 8601 string: a UTC time, such as `2026-12-01T00:00:00.000Z`, or a date,
   * such as `2026-12-01`, with `isDateOnly`.
   */
  startDate: string;
  /** The end, in the same format as `startDate`. An end date is included in the range. */
  endDate: string;
}>;

/** A relative or absolute time range. The object is serializable as JSON. */
export type TimeRange = RelativeTimeRange | AbsoluteTimeRange;

/** A predefined relative range. */
export type RelativeTimeOption = Readonly<{
  /** Identifies a relative range. */
  type: 'relative';
  /** A unique identifier, stored in the value. */
  key: string;
  /** The number of units before the current time. */
  amount: number;
  /** The unit of `amount`. */
  unit: TimeUnit;
}>;

/** The types of range that the user can select. */
export type TimeRangeKinds = 'both' | 'relative' | 'absolute';

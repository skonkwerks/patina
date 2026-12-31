import { scaleLinear, scaleLog, scaleTime, scaleUtc } from 'd3-scale';

/** An hour in milliseconds: a time axis' least room and least column slot. */
const HOUR = 60 * 60 * 1000;

/**
 * How an axis spreads its values: `linear` (in proportion), `logarithmic` (each power of ten the
 * same length), `datetime` (time, in milliseconds since 1970) or `category` (one band per
 * category, its values the categories' indexes).
 */
export type AxisType = 'linear' | 'logarithmic' | 'datetime' | 'category';

/** Where a time axis sets its ticks: at the hours and days of UTC, or of the reader's own zone. */
export type TimeZone = 'UTC' | 'local';

/**
 * An axis' scale, which turns a value into a distance along the axis and back. d3's scales stay
 * behind it, so no d3 type reaches a component's props.
 */
export type Scale = Readonly<{
  type: AxisType;
  /** The values at the axis' start and end. */
  domain: readonly [number, number];
  /** The distance along the axis, in pixels, of a value. */
  at: (value: number) => number;
  /** The value at a distance along the axis. */
  valueAt: (distance: number) => number;
  /** Round values to mark along the axis, about `count` of them. */
  ticks: (count: number) => readonly number[];
  /** Whether a value can be drawn on the axis: a logarithmic axis has no place for zero or less. */
  holds: (value: number) => boolean;
}>;

type ScaleInput = Readonly<{
  type: AxisType;
  domain: readonly [number, number];
  /**
   * The axis' length in pixels; a vertical axis' values run from its foot, so pass `[height, 0]`.
   */
  range: readonly [number, number];
  timeZone?: TimeZone;
}>;

/** Every k-th of the values, k as small as keeps them to about `count`, the first always kept. */
const thin = (values: readonly number[], count: number) => {
  const every = Math.max(1, Math.ceil(values.length / Math.max(1, count)));
  return values.filter((_, index) => index % every === 0);
};

/**
 * A positive value's first digit: 1 for 1, 10 and 1000, 3 for 0.3 and 30. The small allowance
 * keeps a power of ten whose logarithm floating point leaves just under a whole number, such as
 * 1000's 2.9999999999999996, a power.
 */
const leadingDigit = (value: number) =>
  Math.round(value / 10 ** Math.floor(Math.log10(value) + 1e-9));

/** A category axis' ticks: one per category, thinned to every k-th when they are too many. */
const categoryTicks = (domain: readonly [number, number], count: number) => {
  // Categories start at 0; `Math.ceil(-0.5)` is -0, which would stand for the first.
  const first = Math.max(0, Math.ceil(domain[0]));
  const last = Math.floor(domain[1]);
  const all = last - first + 1;
  if (all <= 0) {
    return [];
  }
  const every = Math.max(1, Math.ceil(all / Math.max(1, count)));
  const ticks: number[] = [];
  for (let index = first; index <= last; index += every) {
    ticks.push(index);
  }
  return ticks;
};

/** An axis' scale, from its type, the values at its ends, and its length. */
export const makeScale = ({
  type,
  domain,
  range,
  timeZone = 'UTC',
}: ScaleInput): Scale => {
  const [start, end] = domain;
  if (type === 'logarithmic') {
    const scale = scaleLog().domain([start, end]).range([range[0], range[1]]);
    return {
      type,
      domain,
      at: (value) => scale(value),
      valueAt: (distance) => scale.invert(distance),
      // d3 offers every 1 to 9 of each power when there is room; an axis marks the powers alone,
      // and the 3 between them when each decade is long enough to hold it.
      ticks: (count) => {
        const all = scale.ticks();
        const powers = all.filter((tick) => leadingDigit(tick) === 1);
        if (powers.length < 2) {
          return thin(all, count);
        }
        if (count >= (powers.length - 1) * 2.5) {
          return all.filter((tick) => [1, 3].includes(leadingDigit(tick)));
        }
        return thin(powers, count);
      },
      holds: (value) => value > 0 && Number.isFinite(value),
    };
  }
  if (type === 'datetime') {
    const scale = (timeZone === 'UTC' ? scaleUtc() : scaleTime())
      .domain([start, end])
      .range([range[0], range[1]]);
    return {
      type,
      domain,
      at: (value) => scale(value),
      valueAt: (distance) => scale.invert(distance).getTime(),
      // d3's time steps are coarse (an hour, then three), so it may give half again as many ticks
      // as asked; past a quarter more, every other one (or every k-th) is kept, so labels never
      // crowd. The same coarse steps may leave one tick or none in a short axis, which says nothing
      // of its length: then a finer step is asked for, until two stand on it.
      ticks: (count) => {
        const asked = Math.max(1, count);
        let all = scale.ticks(asked).map((date) => date.getTime());
        for (
          let more = asked + 1;
          all.length < 2 && more <= asked + 8;
          more += 1
        ) {
          all = scale.ticks(more).map((date) => date.getTime());
        }
        return all.length > count * 1.25 ? thin(all, count) : all;
      },
      holds: Number.isFinite,
    };
  }
  const scale = scaleLinear().domain([start, end]).range([range[0], range[1]]);
  return {
    type,
    domain,
    at: (value) => scale(value),
    valueAt: (distance) => scale.invert(distance),
    ticks: (count) =>
      type === 'category'
        ? categoryTicks(domain, count)
        : scale.ticks(Math.max(1, count)),
    holds: Number.isFinite,
  };
};

type ValueDomainInput = Readonly<{
  type: 'linear' | 'logarithmic';
  /** Every value the axis must show: the series' values and the thresholds on it. */
  values: readonly number[];
  /** A series drawn from the axis' zero, such as a column or an area, keeps zero in view. */
  hasBaseline: boolean;
  /** The app's own ends, which win over the values'. */
  min?: number | undefined;
  max?: number | undefined;
  /** About how many ticks the axis shows, so its ends land on round values. */
  tickCount: number;
}>;

/**
 * The values at a value axis' ends: from the least to the greatest of its values, widened to round
 * values at its ticks, with zero kept in view where a series is drawn from it. An end the app sets
 * stays exactly where it set it. With no values, the axis runs from 0 to 1 (1 to 10 when
 * logarithmic), so an empty plot still has its frame.
 */
export const valueDomain = ({
  type,
  values,
  hasBaseline,
  min,
  max,
  tickCount,
}: ValueDomainInput): readonly [number, number] => {
  if (type === 'logarithmic') {
    const positive = values.filter(
      (value) => value > 0 && Number.isFinite(value),
    );
    const low = positive.length > 0 ? Math.min(...positive) : 1;
    const high = positive.length > 0 ? Math.max(...positive) : 10;
    const [niceLow, niceHigh] = scaleLog()
      .domain([low, high === low ? low * 10 : high])
      .nice()
      .domain();
    return [min ?? niceLow ?? low, max ?? niceHigh ?? high];
  }
  const finite = values.filter(Number.isFinite);
  let low = finite.length > 0 ? Math.min(...finite) : 0;
  let high = finite.length > 0 ? Math.max(...finite) : 1;
  if (hasBaseline) {
    low = Math.min(low, 0);
    high = Math.max(high, 0);
  }
  if (low === high) {
    // One value alone: give it room on both sides, or above zero when it is zero.
    const room = low === 0 ? 1 : Math.abs(low) / 2;
    low = hasBaseline && low >= 0 ? 0 : low - room;
    high += room;
  }
  const [niceLow, niceHigh] = scaleLinear()
    .domain([min ?? low, max ?? high])
    .nice(Math.max(1, tickCount))
    .domain();
  return [min ?? niceLow ?? low, max ?? niceHigh ?? high];
};

type PositionDomainInput = Readonly<{
  type: AxisType;
  /** Every x value of the series drawn. */
  positions: readonly number[];
  /** For a category axis: how many categories it has. */
  categoryCount?: number | undefined;
  /** Every x value a column stands at. */
  columns?: readonly number[] | undefined;
  /**
   * The width of one column's slot in x values when columns are drawn, so the first and last
   * columns stand whole inside the plot; 0 when no column is drawn.
   */
  slot: number;
  min?: number | undefined;
  max?: number | undefined;
}>;

/** The x axis' ends where the app sets none. */
const ownDomain = ({
  type,
  positions,
  categoryCount,
  slot,
}: PositionDomainInput): readonly [number, number] => {
  if (type === 'category') {
    const count = Math.max(
      categoryCount ?? 0,
      positions.length > 0 ? Math.max(...positions) + 1 : 0,
    );
    return [-0.5, Math.max(0, count) - 0.5];
  }
  const finite = positions.filter(Number.isFinite);
  if (finite.length === 0) {
    return [0, 1];
  }
  const low = Math.min(...finite);
  const high = Math.max(...finite);
  const half = slot / 2;
  if (low === high && half === 0) {
    // One point alone stands in the middle of the axis.
    const room = type === 'datetime' ? HOUR : Math.abs(low) / 2 || 1;
    return [low - room, high + room];
  }
  // Half a slot below a small value is zero or less, which a logarithmic axis cannot hold.
  return type === 'logarithmic' ? [low, high] : [low - half, high + half];
};

/**
 * The values at the x axis' ends: the first and last x of the series, widened by half a column's
 * slot when columns are drawn. A category axis runs half a band past its first and last categories,
 * so each category's band is centered on its tick. An end the app sets stays where it set it, unless
 * a column within the app's ends would cross it: then it widens as far as that column needs, clear of
 * the labels. A logarithmic axis is never widened.
 */
export const positionDomain = (
  input: PositionDomainInput,
): readonly [number, number] => {
  const { type, columns = [], slot, min, max } = input;
  const [low, high] = ownDomain(input);
  const within =
    type === 'logarithmic'
      ? []
      : columns.filter((at) => at >= (min ?? at) && at <= (max ?? at));
  // With no column within, these are the infinities that leave a set end as it is.
  const first = Math.min(...within) - slot / 2;
  const last = Math.max(...within) + slot / 2;
  return [
    min === undefined ? low : Math.min(min, first),
    max === undefined ? high : Math.max(max, last),
  ];
};

/**
 * The width of one column's slot, in x values: the least distance between two neighboring x values
 * of the column series, or the axis' whole span with one x alone. 0 when no column is drawn.
 */
export const columnSlot = (
  positions: readonly number[],
  type: AxisType,
): number => {
  if (positions.length === 0) {
    return 0;
  }
  if (type === 'category') {
    return 1;
  }
  const sorted = [...new Set(positions)].sort((a, b) => a - b);
  let least = Number.POSITIVE_INFINITY;
  for (let index = 1; index < sorted.length; index += 1) {
    const previous = sorted[index - 1];
    const current = sorted[index];
    if (previous !== undefined && current !== undefined) {
      least = Math.min(least, current - previous);
    }
  }
  if (Number.isFinite(least)) {
    return least;
  }
  return type === 'datetime' ? HOUR : 1;
};

/**
 * How far a zone's clock is ahead of UTC at a time, in milliseconds: none for UTC, and the
 * reader's own offset at that time for `local`, which changes with daylight saving time.
 */
export const zoneOffset =
  (timeZone: TimeZone) =>
  (time: number): number =>
    timeZone === 'UTC' ? 0 : -new Date(time).getTimezoneOffset() * 60_000;

/** The most ticks a step of the app's makes, however small the step. */
const MOST_TICKS = 1000;

/**
 * The ticks of an axis whose step the app sets (`tickInterval`): every multiple of the step
 * between the axis' ends, counted on the clock of the axis' zone (`offsetAt`), so a time axis of
 * days in the reader's zone ticks at each of its midnights, not at UTC's.
 */
export const stepTicks = ({
  domain: [start, end],
  interval,
  offsetAt = () => 0,
}: Readonly<{
  domain: readonly [number, number];
  interval: number;
  offsetAt?: ((time: number) => number) | undefined;
}>): readonly number[] => {
  // A time on the zone's clock back to the time itself, with the offset in force at that time.
  const fromClock = (clock: number) =>
    clock - offsetAt(clock - offsetAt(clock));
  const ticks: number[] = [];
  for (
    let clock = Math.ceil((start + offsetAt(start)) / interval) * interval;
    ticks.length < MOST_TICKS;
    clock += interval
  ) {
    const tick = fromClock(clock);
    if (tick > end) {
      break;
    }
    if (tick >= start) {
      ticks.push(tick);
    }
  }
  return ticks;
};

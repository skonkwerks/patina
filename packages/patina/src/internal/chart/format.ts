import { withPlainSpaces } from '../datetext.js';
import type { TimeZone } from './scale.js';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/**
 * How many decimals a tick needs to be written exactly, up to 6: 0.25 needs two, 5 none. The
 * allowance keeps floating point's 0.30000000000000004 at one.
 */
const decimalsOf = (value: number) => {
  for (let decimals = 0; decimals < 6; decimals += 1) {
    const scaled = value * 10 ** decimals;
    if (Math.abs(scaled - Math.round(scaled)) < 1e-6) {
      return decimals;
    }
  }
  return 6;
};

/**
 * The default label of a number axis' ticks: the locale's format, with as many decimals as the
 * ticks need to be written exactly (0.25 writes two, 5 none), and large values shortened the
 * locale's way ("12K", "1.5M") once they reach ten thousand.
 */
export const numberTickFormat = (locale: string, ticks: readonly number[]) => {
  const decimals = Math.max(0, ...ticks.map(decimalsOf));
  const largest = Math.max(0, ...ticks.map(Math.abs));
  const format = new Intl.NumberFormat(locale, {
    maximumFractionDigits: decimals,
    minimumFractionDigits: 0,
    ...(largest >= 10_000
      ? { notation: 'compact', maximumFractionDigits: 1 }
      : {}),
  });
  return (value: number) => format.format(value);
};

/** A number in full, the locale's way, as a tooltip shows it. */
export const numberValueFormat = (locale: string) => {
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  return (value: number) => format.format(value);
};

/** The time zone option Intl takes: UTC by name, or none for the reader's own. */
const zoneOption = (timeZone: TimeZone) =>
  timeZone === 'UTC' ? { timeZone: 'UTC' } : {};

/** Whether a time stands at midnight, or the first of a month, or of a year, in the zone. */
const startsUnit = (value: number, timeZone: TimeZone) => {
  const date = new Date(value);
  const utc = timeZone === 'UTC';
  const parts = {
    hours: utc ? date.getUTCHours() : date.getHours(),
    minutes: utc ? date.getUTCMinutes() : date.getMinutes(),
    day: utc ? date.getUTCDate() : date.getDate(),
    month: utc ? date.getUTCMonth() : date.getMonth(),
  };
  const day = parts.hours === 0 && parts.minutes === 0;
  return {
    day,
    month: day && parts.day === 1,
    year: day && parts.day === 1 && parts.month === 0,
  };
};

/**
 * The default label of a time axis' ticks, by the step between them, in the locale's words and the
 * axis' zone: minutes and seconds under a minute apart, hours and minutes under a day ("14:00"),
 * the day under a month ("Dec 28"), the month under a year ("Dec"), and the year beyond ("2026").
 * A tick that starts a larger unit says so: midnight among the hours writes its day, and the first
 * month of a year among the months writes its year, so the reader always knows which day and year
 * the axis is in. A tick alone has no step, and writes its day or its time.
 */
export const timeTickFormat = (
  locale: string,
  timeZone: TimeZone,
  ticks: readonly number[],
) => {
  let step = ticks.length < 2 ? HOUR : Number.POSITIVE_INFINITY;
  for (let index = 1; index < ticks.length; index += 1) {
    const previous = ticks[index - 1];
    const current = ticks[index];
    if (previous !== undefined && current !== undefined) {
      step = Math.min(step, current - previous);
    }
  }
  const zone = zoneOption(timeZone);
  const seconds = new Intl.DateTimeFormat(locale, {
    ...zone,
    minute: '2-digit',
    second: '2-digit',
  });
  const minutes = new Intl.DateTimeFormat(locale, {
    ...zone,
    hour: 'numeric',
    minute: '2-digit',
  });
  const days = new Intl.DateTimeFormat(locale, {
    ...zone,
    month: 'short',
    day: 'numeric',
  });
  const months = new Intl.DateTimeFormat(locale, { ...zone, month: 'short' });
  const years = new Intl.DateTimeFormat(locale, { ...zone, year: 'numeric' });
  return (value: number) => {
    const starts = startsUnit(value, timeZone);
    if (step < MINUTE) {
      return seconds.format(value);
    }
    if (step < DAY) {
      return starts.day
        ? days.format(value)
        : withPlainSpaces(minutes.format(value));
    }
    if (step < 28 * DAY) {
      return starts.year ? years.format(value) : days.format(value);
    }
    if (step < 365 * DAY) {
      return starts.year ? years.format(value) : months.format(value);
    }
    return years.format(value);
  };
};

/**
 * A time in full, as a tooltip's header shows it: the date, and the time of day unless every time
 * shown stands at midnight, in the axis' zone, which is named when it is UTC ("Dec 28, 2026, 14:00
 * UTC").
 */
export const timeValueFormat = (
  locale: string,
  timeZone: TimeZone,
  positions: readonly number[],
) => {
  const zone = zoneOption(timeZone);
  const daysOnly = positions.every((value) => startsUnit(value, timeZone).day);
  const format = new Intl.DateTimeFormat(locale, {
    ...zone,
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...(daysOnly ? {} : { hour: 'numeric', minute: '2-digit' }),
    ...(!daysOnly && timeZone === 'UTC' ? { timeZoneName: 'short' } : {}),
  });
  return (value: number) => withPlainSpaces(format.format(value));
};

/** A time in full to the second, or the millisecond: "Dec 28, 2026, 2:05:09 PM UTC". */
export const timeToSecondFormat = (
  locale: string,
  timeZone: TimeZone,
  hasMilliseconds = false,
) => {
  const format = new Intl.DateTimeFormat(locale, {
    ...zoneOption(timeZone),
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    ...(hasMilliseconds ? { fractionalSecondDigits: 3 as const } : {}),
    ...(timeZone === 'UTC' ? { timeZoneName: 'short' as const } : {}),
  });
  return (value: number) => withPlainSpaces(format.format(value));
};

/**
 * A time in full, as exact as tells the times shown apart: to the minute, with seconds where two of
 * them share a minute, and milliseconds where two share a second. It is one form for them all.
 */
export const exactTimeFormat = (
  locale: string,
  timeZone: TimeZone,
  /** The times shown, in order. */
  times: readonly number[],
) => {
  const share = (unit: number) =>
    times.some((time, index) => {
      const next = times[index + 1];
      return (
        next !== undefined &&
        Math.floor(time / unit) === Math.floor(next / unit)
      );
    });
  if (!share(MINUTE)) {
    return timeValueFormat(locale, timeZone, times);
  }
  return timeToSecondFormat(locale, timeZone, share(1000));
};

/**
 * A length of time in its two largest units, the locale's way: "45 sec", "1 min 30 sec", "2 hr 5
 * min". It is rounded to the second, or from an hour on to the minute, before it is split, so no
 * part is ever 60. A negative one is none.
 */
export const durationFormat = (locale: string) => {
  const unit = (name: 'hour' | 'minute' | 'second') => {
    const format = new Intl.NumberFormat(locale, {
      style: 'unit',
      unit: name,
      unitDisplay: 'short',
    });
    return (value: number) => withPlainSpaces(format.format(value));
  };
  const [hours, minutes, seconds] = [
    unit('hour'),
    unit('minute'),
    unit('second'),
  ];
  const list = new Intl.ListFormat(locale, { style: 'narrow', type: 'unit' });
  return (duration: number) => {
    const all = Math.round(Math.max(0, duration) / 1000);
    const [large, small, writeLarge, writeSmall] =
      all < 3600
        ? [Math.floor(all / 60), all % 60, minutes, seconds]
        : [
            Math.floor(Math.round(all / 60) / 60),
            Math.round(all / 60) % 60,
            hours,
            minutes,
          ];
    return list.format([
      ...(large > 0 ? [writeLarge(large)] : []),
      ...(small > 0 || large === 0 ? [writeSmall(small)] : []),
    ]);
  };
};

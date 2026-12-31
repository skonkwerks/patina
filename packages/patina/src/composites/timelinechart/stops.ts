import type { EventModel, RowModel, ThresholdModel } from './model.js';
import type { TimelineChartTick } from './types.js';

/** How near two marks stand, in pixels, to share a stop, and a pointer to be on one. */
const NEAR = 4;

/** A step of a row, or a mark on the events' row. */
export type Mark = Readonly<{ key: string; at: number }> &
  (
    | Readonly<{ kind: 'tick'; tick: TimelineChartTick; tickIndex: number }>
    | Readonly<{
        kind: 'event';
        series: EventModel;
        event: EventModel['events'][number]['data'];
      }>
    | Readonly<{ kind: 'threshold'; series: ThresholdModel }>
  );

/** Marks at one place, which the pointer and the keys reach as one. */
export type MarkStop = Readonly<{
  kind: 'tick' | 'event';
  /** Its first mark's key and time. */
  key: string;
  at: number;
  /** Where it stands among its row's stops. */
  place: number;
  marks: readonly Mark[];
}>;

/** A row's bar. */
export type SpanStop = Readonly<{
  kind: 'span';
  key: string;
  at: number;
  place: number;
}>;

export type Stop = MarkStop | SpanStop;

/** A row of the plot: the events', which stands first, or a span's. */
export type Band = Readonly<{
  /** The span's row; none for the events'. */
  row: RowModel | undefined;
  stops: readonly Stop[];
}>;

/** A stop, by its band's and its own place. */
export type StopPlace = Readonly<{ band: number; stop: number }>;

type Range = Readonly<{ from: number; to: number }>;

/**
 * A band's marks as stops: in order, each mark within 4 pixels of a stop's first joins it, so a
 * crowd of marks is cut into several and never runs into one. Marks at one time always share one.
 */
export const stopsOf = (
  marks: readonly Mark[],
  { from, to }: Range,
  pixelsPerMs: number,
): readonly MarkStop[] => {
  const stops: { first: Mark; marks: Mark[] }[] = [];
  const inRange = marks
    .filter(({ at }) => at >= from && at <= to)
    .sort((a, b) => a.at - b.at);
  for (const mark of inRange) {
    const last = stops.at(-1);
    if (
      last !== undefined &&
      (mark.at === last.first.at ||
        (mark.at - last.first.at) * pixelsPerMs <= NEAR)
    ) {
      last.marks.push(mark);
    } else {
      stops.push({ first: mark, marks: [mark] });
    }
  }
  return stops.map(({ first, marks: own }) => ({
    kind: first.kind === 'tick' ? 'tick' : 'event',
    key: first.key,
    at: first.at,
    place: first.at,
    marks: own,
  }));
};

export const spanKey = (row: RowModel) => `span:${row.id}`;

/** A row's stops: its bar, in place at its start, and its steps. */
export const rowBand = (
  row: RowModel,
  range: Range,
  pixelsPerMs: number,
): Band => {
  const span: SpanStop = {
    kind: 'span',
    key: spanKey(row),
    at: row.data.start,
    place: Number.isFinite(row.from)
      ? Math.min(range.to, Math.max(range.from, row.from))
      : range.from,
  };
  // A row with no bar has nothing for its steps to stand on.
  const ticks =
    row.data.ticks === undefined || !Number.isFinite(row.from)
      ? []
      : stopsOf(
          row.data.ticks.map((tick, tickIndex) => ({
            kind: 'tick',
            key: `tick:${row.id}:${String(tickIndex)}`,
            at: tick.at,
            tick,
            tickIndex,
          })),
          range,
          pixelsPerMs,
        );
  const before = ticks.filter((stop) => stop.place < span.place);
  return { row, stops: [...before, span, ...ticks.slice(before.length)] };
};

/** The stop with the least distance, the earlier of two alike. */
const nearest = (
  stops: readonly Stop[],
  distanceOf: (stop: Stop) => number,
) => {
  let found = -1;
  let least = Number.POSITIVE_INFINITY;
  for (const [index, stop] of stops.entries()) {
    const distance = distanceOf(stop);
    if (distance < least) {
      found = index;
      least = distance;
    }
  }
  return { index: found, distance: least };
};

/**
 * The stop of a band a pointer is on: marks within 4 pixels of it, or else the row's bar, wherever
 * the pointer is in the row, or the nearest event.
 */
export const stopUnder = (
  band: Band,
  distance: number,
  placeOf: (time: number) => number,
) => {
  const near = nearest(band.stops, (stop) =>
    stop.kind === 'span'
      ? Number.POSITIVE_INFINITY
      : Math.min(
          ...stop.marks.map((mark) => Math.abs(placeOf(mark.at) - distance)),
        ),
  );
  return near.distance <= NEAR || band.row === undefined
    ? near.index
    : band.stops.findIndex((stop) => stop.kind === 'span');
};

/** The last band with a stop; only the events' row can have none. */
const lastWithStops = (bands: readonly Band[]) =>
  bands.length > 1 ? bands.length - 1 : 0;

export type StopKey = Readonly<{
  key: string;
  /** Whether Control is held. */
  ctrlKey: boolean;
  /** Whether Command is held, on a Mac. */
  metaKey: boolean;
}>;

/**
 * Where a key goes from a stop: Down and Up to the next band and the last one, to a row's bar or
 * the event nearest in time; Right and Left along the band, as time runs; Home and End to the
 * band's ends, and with Control to the plot's; Page Down and Page Up a tenth of the bands. It stops
 * at the ends. `undefined` for any other key.
 */
export const placeAfterKey = (
  bands: readonly Band[],
  from: StopPlace,
  { key, ctrlKey, metaKey }: StopKey,
  isRightToLeft: boolean,
): StopPlace | undefined => {
  const time = bands[from.band]?.stops[from.stop]?.place ?? 0;
  /** Into a band, or the nearest one on the way to it that has a stop. */
  const into = (asked: number, back: 1 | -1): StopPlace => {
    let band = Math.min(bands.length - 1, Math.max(0, asked));
    while (bands[band]?.stops.length === 0 && band !== from.band) {
      band += back;
    }
    const target = bands[band];
    if (target === undefined || band === from.band) {
      return from;
    }
    return {
      band,
      stop:
        target.row === undefined
          ? nearest(target.stops, (stop) => Math.abs(stop.place - time)).index
          : target.stops.findIndex((stop) => stop.kind === 'span'),
    };
  };
  const last = (bands[from.band]?.stops.length ?? 1) - 1;
  const along = (step: number) => ({
    band: from.band,
    stop: Math.min(last, Math.max(0, from.stop + step)),
  });
  const isToEnds = ctrlKey || metaKey;
  const tenth = Math.max(1, Math.round(bands.length / 10));
  const first = () => {
    const band = bands.findIndex(({ stops }) => stops.length > 0);
    return { band, stop: 0 };
  };
  const end = () => {
    const band = lastWithStops(bands);
    const stops = bands[band]?.stops ?? [];
    const span = stops.findIndex((stop) => stop.kind === 'span');
    return { band, stop: span < 0 ? stops.length - 1 : span };
  };
  switch (key) {
    case 'ArrowDown':
      return metaKey ? end() : into(from.band + 1, -1);
    case 'ArrowUp':
      return metaKey ? first() : into(from.band - 1, 1);
    case 'ArrowRight':
      return along(isRightToLeft ? -1 : 1);
    case 'ArrowLeft':
      return along(isRightToLeft ? 1 : -1);
    case 'Home':
      return isToEnds ? first() : { band: from.band, stop: 0 };
    case 'End':
      return isToEnds ? end() : { band: from.band, stop: last };
    case 'PageDown':
      return into(from.band + tenth, -1);
    case 'PageUp':
      return into(from.band - tenth, 1);
    default:
      return undefined;
  }
};

/**
 * Where the focus starts: on the selected row's bar, or the bar of the row that started last, or
 * the last event.
 */
export const firstPlace = (
  bands: readonly Band[],
  selected: string | undefined,
): StopPlace | undefined => {
  let found = -1;
  let latest = Number.NEGATIVE_INFINITY;
  for (const [index, { row }] of bands.entries()) {
    if (row === undefined) {
      continue;
    }
    if (row.id === selected) {
      found = index;
      break;
    }
    const start = Number.isFinite(row.data.start)
      ? row.data.start
      : Number.NEGATIVE_INFINITY;
    if (found < 0 || start > latest) {
      found = index;
      latest = start;
    }
  }
  if (found >= 0) {
    return {
      band: found,
      stop: bands[found]?.stops.findIndex((stop) => stop.kind === 'span') ?? 0,
    };
  }
  const events = bands[0]?.stops.length ?? 0;
  return events > 0 ? { band: 0, stop: events - 1 } : undefined;
};

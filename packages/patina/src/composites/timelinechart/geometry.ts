import {
  makeScale,
  positionDomain,
  type Scale,
  zoneOffset,
} from '../../internal/chart/scale.js';
import {
  FOOT_TICK_SPACING,
  LEAST_FOOT_SPACING,
  ticksEvery,
} from '../cartesianchart/geometry.js';
import { isInZoom, type ZoomSpan } from '../cartesianchart/zoomspan.js';
import {
  isRowIn,
  type RowModel,
  type TimelineModel,
  type TimelineSeriesModel,
} from './model.js';
import {
  type Band,
  type Mark,
  rowBand,
  type Stop,
  type StopPlace,
  stopsOf,
} from './stops.js';
import type { TimelineChartXAxis } from './types.js';

/** The height of the axis over the rows, in pixels. */
export const AXIS_HEIGHT = 28;
export const AXIS_TITLE_HEIGHT = 16;
/** The room at each end of the plot, which a mark at the range's end reaches into. */
export const INSET = 10;

export type TimelineGeometry = Readonly<{
  x: Scale;
  width: number;
  /** The stretch of time in view. */
  from: number;
  to: number;
  xTicks: readonly number[];
  /** Whether the events' row stands, over the others. */
  hasTrack: boolean;
  /** The rows in view, in order. */
  rows: readonly RowModel[];
  /** The events' row, if it stands, then each of the rows. */
  bands: readonly Band[];
  /** Where each mark's stop is, by the mark's key. */
  placeOf: ReadonlyMap<string, StopPlace>;
  /** Whether enough happens in view for a narrower range of it to be chosen. */
  hasNarrowerRange: boolean;
}>;

/** The times something happens at among the series shown: the bars' ends, their steps, the marks. */
const timesOf = (
  rows: readonly RowModel[],
  series: readonly TimelineSeriesModel[],
): readonly number[] =>
  [
    ...rows.flatMap((row) => [
      row.from,
      row.to,
      ...(row.data.ticks ?? []).map(({ at }) => at),
    ]),
    ...series.flatMap((model) =>
      model.kind === 'event'
        ? model.events.map(({ data }) => data.at)
        : model.kind === 'threshold'
          ? [model.value]
          : [],
    ),
  ].filter(Number.isFinite);

const LEAST_TIMES_TO_ZOOM = 3;

const endsOf = (times: readonly number[]) => {
  let least = Number.POSITIVE_INFINITY;
  let greatest = Number.NEGATIVE_INFINITY;
  for (const time of times) {
    least = Math.min(least, time);
    greatest = Math.max(greatest, time);
  }
  return times.length === 0 ? [] : [least, greatest];
};

/** Whether anything of any series, those hidden included, is in the axis' own range. */
export const hasDataIn = (
  { rows, series }: Pick<TimelineModel, 'rows' | 'series'>,
  {
    min = Number.NEGATIVE_INFINITY,
    max = Number.POSITIVE_INFINITY,
  }: Pick<TimelineChartXAxis, 'min' | 'max'> = {},
) =>
  rows.some((row) => isRowIn(row, min, max)) ||
  series.some(
    (model) =>
      model.kind === 'event' &&
      model.events.some(({ data }) => data.at >= min && data.at <= max),
  );

/**
 * The chart's measurements: time across the plot, over what is shown, the app's own ends or the
 * range zoomed into; the rows in that range, one under another; and the stops of each.
 */
export const timelineGeometry = ({
  shown,
  shownRows,
  xAxis,
  zoom,
  width,
  isRightToLeft,
}: Readonly<{
  shown: readonly TimelineSeriesModel[];
  shownRows: readonly RowModel[];
  xAxis: TimelineChartXAxis | undefined;
  zoom: ZoomSpan | undefined;
  width: number;
  isRightToLeft: boolean;
}>): TimelineGeometry => {
  const timeZone = xAxis?.timeZone ?? 'UTC';
  const times = timesOf(shownRows, shown);
  const domain =
    zoom === undefined
      ? positionDomain({
          type: 'datetime',
          positions: endsOf(times),
          slot: 0,
          min: xAxis?.min,
          max: xAxis?.max,
        })
      : ([zoom.from, zoom.to] as const);
  const [from, to] = domain;
  const range = { from, to };
  const right = Math.max(INSET + 1, width - INSET);
  const x = makeScale({
    type: 'datetime',
    domain,
    range: isRightToLeft ? [right, INSET] : [INSET, right],
    timeZone,
  });
  const pixelsPerMs = (right - INSET) / Math.max(1, to - from);
  const rows = shownRows.filter((row) => isRowIn(row, from, to));
  const marks = shown.flatMap((series): readonly Mark[] =>
    series.kind === 'event'
      ? series.events.map(({ key, data }) => ({
          kind: 'event',
          key,
          at: data.at,
          series,
          event: data,
        }))
      : series.kind === 'threshold'
        ? [
            {
              kind: 'threshold',
              key: `threshold:${series.key}`,
              at: series.value,
              series,
            },
          ]
        : [],
  );
  const hasTrack = shown.some((series) => series.kind !== 'span');
  const bands: readonly Band[] = [
    ...(hasTrack
      ? [{ row: undefined, stops: stopsOf(marks, range, pixelsPerMs) }]
      : []),
    ...rows.map((row) => rowBand(row, range, pixelsPerMs)),
  ];
  const placeOf = new Map<string, StopPlace>();
  for (const [band, { stops }] of bands.entries()) {
    for (const [stop, each] of stops.entries()) {
      for (const { key } of each.kind === 'span' ? [each] : each.marks) {
        placeOf.set(key, { band, stop });
      }
    }
  }
  return {
    x,
    width,
    from,
    to,
    xTicks: ticksEvery(
      x,
      xAxis?.tickInterval,
      Math.max(2, Math.floor(width / FOOT_TICK_SPACING.time)),
      LEAST_FOOT_SPACING.time,
      zoneOffset(timeZone),
    ),
    hasTrack,
    rows,
    bands,
    placeOf,
    hasNarrowerRange:
      new Set(times.filter((time) => isInZoom(range, time))).size >=
      LEAST_TIMES_TO_ZOOM,
  };
};

export const stopAt = (
  bands: readonly Band[],
  place: StopPlace | undefined,
): Stop | undefined =>
  place === undefined ? undefined : bands[place.band]?.stops[place.stop];

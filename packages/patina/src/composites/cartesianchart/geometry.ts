import { crosshairPositions } from '../../internal/chart/positions.js';
import {
  columnSlot,
  makeScale,
  positionDomain,
  type Scale,
  stepTicks,
  valueDomain,
  zoneOffset,
} from '../../internal/chart/scale.js';
import type { SeriesModel } from './model.js';
import type { CartesianChartXAxis, CartesianChartYAxis } from './types.js';

/** About how far apart, in pixels, the y axis' ticks stand. */
const Y_TICK_SPACING = 56;
/** About how far apart, in pixels, the x axis' ticks stand: times take more room than numbers. */
const X_TICK_SPACING = { time: 104, other: 72 };

export type ChartGeometry = Readonly<{
  x: Scale;
  y: Scale;
  xTicks: readonly number[];
  yTicks: readonly number[];
  /** The x values the crosshair stops at. */
  positions: readonly number[];
  /** A column slot's width in pixels; 0 with no column. */
  slotWidth: number;
  /** The column series drawn, in order, so each takes its place in its slot's group. */
  columns: readonly SeriesModel[];
  /**
   * Where an area or a column stands from: the y axis' zero, or its foot when zero is not on it.
   */
  baseline: number;
}>;

type GeometryInput = Readonly<{
  /** The series shown. */
  shown: readonly SeriesModel[];
  xAxis: CartesianChartXAxis | undefined;
  yAxis: CartesianChartYAxis | undefined;
  width: number;
  height: number;
  /** Whether time runs right to left, as the page's text does. */
  isRightToLeft: boolean;
}>;

/**
 * An axis' ticks: round values for its length, or every multiple of the step the app sets
 * (`tickInterval`), a time axis' on the clock of its zone. A logarithmic axis keeps its own.
 */
const ticksEvery = (
  scale: Scale,
  interval: number | undefined,
  count: number,
  offsetAt?: (time: number) => number,
) =>
  interval === undefined || interval <= 0 || scale.type === 'logarithmic'
    ? scale.ticks(count)
    : stepTicks({ domain: scale.domain, interval, offsetAt });

/** Every x value a series stands at. */
const xsOf = (series: SeriesModel) => [
  ...series.points.map((point) => point.x),
  ...series.range.map((point) => point.x),
];

/**
 * The chart's scales and ticks, from the series shown and the plot's size: the x axis from the
 * series' first x to their last (half a column's slot wider when columns are drawn, so they stand
 * whole), and the y axis from their least value to their greatest, thresholds included so a target
 * is always in view, at round ticks. A hidden series takes no part, so the axes fit what is shown.
 */
export const chartGeometry = ({
  shown,
  xAxis,
  yAxis,
  width,
  height,
  isRightToLeft,
}: GeometryInput): ChartGeometry => {
  const xType = xAxis?.type ?? 'linear';
  const yType = yAxis?.type ?? 'linear';
  const drawn = shown.filter(
    (series) => series.kind !== 'x-threshold' && series.kind !== 'y-threshold',
  );
  const columns = drawn.filter((series) => series.kind === 'column');
  const xs = drawn.flatMap(xsOf);
  const slot =
    columns.length > 0 ? columnSlot(columns.flatMap(xsOf), xType) : 0;
  const xDomain = positionDomain({
    type: xType,
    positions: [
      ...xs,
      ...shown
        .filter((series) => series.kind === 'x-threshold')
        .map((series) => series.value),
    ],
    categoryCount: xAxis?.categories?.length,
    slot,
    min: xAxis?.min,
    max: xAxis?.max,
  });
  const x = makeScale({
    type: xType,
    domain: xDomain,
    range: isRightToLeft ? [width, 0] : [0, width],
    timeZone: xAxis?.timeZone ?? 'UTC',
  });
  const yTickCount = Math.max(2, Math.round(height / Y_TICK_SPACING));
  const yValues = [
    ...drawn.flatMap((series) => series.points.map((point) => point.y)),
    ...drawn.flatMap((series) =>
      series.range.flatMap((point) => [point.low, point.high]),
    ),
    ...shown
      .filter((series) => series.kind === 'y-threshold')
      .map((series) => series.value),
  ].filter((value): value is number => value !== null);
  const yDomain = valueDomain({
    type: yType,
    values: yValues,
    hasBaseline: drawn.some(
      (series) => series.kind === 'area' || series.kind === 'column',
    ),
    tickCount: yTickCount,
    min: yAxis?.min,
    max: yAxis?.max,
  });
  const y = makeScale({ type: yType, domain: yDomain, range: [height, 0] });
  const xTickCount = Math.max(
    2,
    Math.floor(
      width /
        (xType === 'datetime' ? X_TICK_SPACING.time : X_TICK_SPACING.other),
    ),
  );
  const zeroInView = y.holds(0) && yDomain[0] <= 0 && yDomain[1] >= 0;
  return {
    x,
    y,
    xTicks: ticksEvery(
      x,
      xAxis?.tickInterval,
      xTickCount,
      xType === 'datetime' ? zoneOffset(xAxis?.timeZone ?? 'UTC') : undefined,
    ),
    yTicks: ticksEvery(y, yAxis?.tickInterval, yTickCount),
    positions: crosshairPositions(xs),
    slotWidth:
      slot > 0 ? Math.abs(x.at(xDomain[0] + slot) - x.at(xDomain[0])) : 0,
    columns,
    baseline: zeroInView ? y.at(0) : height,
  };
};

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
import { bubbleEnds, bubbleRadius } from './bubbles.js';
import type { SeriesModel } from './model.js';
import type { CartesianChartXAxis, CartesianChartYAxis } from './types.js';
import { shownValues } from './yvalues.js';
import { isInZoom, zoomOn, type ZoomSpan } from './zoomspan.js';

/**
 * About how far apart, in pixels, ticks stand: along the chart's foot, where a time takes more room
 * than a number, and up its side, where a category needs only its line of text.
 */
export const FOOT_TICK_SPACING = { time: 104, other: 72 };
const DAY = 24 * 60 * 60 * 1000;
/** The least distance, in pixels, between ticks along the foot whose step the app sets. */
export const LEAST_FOOT_SPACING = { time: 64, other: 40 };
const SIDE_TICK_SPACING = { category: 20, other: 56 };

export type ChartGeometry = Readonly<{
  /** A bubble's radius: its area in proportion to its size, the largest on its axis the widest. */
  radiusOf: (series: SeriesModel, size: number | undefined) => number;
  /** Whether an x is in the stretch shown (`view`): every x, without one. */
  isInView: (x: number) => boolean;
  /** The stretch the chart is zoomed into. */
  zoom: ZoomSpan | undefined;
  /** The stretch shown: the zoomed one, or else between the ends the app sets. */
  view: ZoomSpan | undefined;
  /**
   * Whether the axes are swapped on the page. The geometry is the same either way: `x` measures
   * along the x axis (`along` pixels) and `y` across it (`across` pixels), and an inverted chart
   * draws its marks through `INVERT`, which swaps the two.
   */
  isInverted: boolean;
  along: number;
  across: number;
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

/** The SVG transform that swaps the x and y of an inverted chart's marks. */
export const INVERT = 'matrix(0 1 1 0 0 0)';

type GeometryInput = Readonly<{
  isInverted: boolean;
  /** The series shown. */
  shown: readonly SeriesModel[];
  xAxis: CartesianChartXAxis | undefined;
  yAxis: CartesianChartYAxis | undefined;
  /** The stretch of the x axis shown, while the chart is zoomed. */
  zoom: ZoomSpan | undefined;
  width: number;
  height: number;
  /** Whether time runs right to left, as the page's text does. */
  isRightToLeft: boolean;
}>;

/**
 * An axis' ticks: round values for its length, or every multiple of the step the app sets
 * (`tickInterval`), a time axis' on the clock of its zone. Where those would stand nearer than
 * `least` pixels, the step is the smallest multiple of the app's that keeps them apart, so labels
 * never run together on a narrow chart; hours stay ones that divide a day, so each midnight keeps its
 * tick. A logarithmic axis keeps its own.
 */
export const ticksEvery = (
  scale: Scale,
  interval: number | undefined,
  count: number,
  least: number,
  offsetAt?: (time: number) => number,
) => {
  if (interval === undefined || interval <= 0 || scale.type === 'logarithmic') {
    return scale.ticks(count);
  }
  const [start] = scale.domain;
  const apart = Math.abs(scale.at(start + interval) - scale.at(start));
  let step = interval * (apart > 0 ? Math.max(1, Math.ceil(least / apart)) : 1);
  if (offsetAt !== undefined && step > interval && DAY % interval === 0) {
    while (step % DAY !== 0 && DAY % step !== 0) {
      step += interval;
    }
  }
  return stepTicks({
    domain: scale.domain,
    interval: step,
    offsetAt,
  });
};

/** Every x value a series stands at. */
const xsOf = (series: SeriesModel) => [
  ...series.points.map((point) => point.x),
  ...series.range.map((point) => point.x),
];

/**
 * The chart's scales and ticks, from the series shown and the plot's size: the x axis from the
 * series' first x to their last (half a column's slot wider when columns are drawn, so they stand
 * whole), between the ends the app sets, or the stretch the chart is zoomed into, and the y axis
 * from their least value in view to their greatest, thresholds included so a target is always in view, at round ticks. A hidden
 * series takes no part, so the axes fit what is shown.
 */
export const chartGeometry = ({
  isInverted,
  shown,
  xAxis,
  yAxis,
  zoom: zoomAsked,
  width,
  height,
  isRightToLeft,
}: GeometryInput): ChartGeometry => {
  const [along, across] = isInverted ? [height, width] : [width, height];
  const xType = xAxis?.type ?? 'linear';
  const yType = yAxis?.type ?? 'linear';
  const drawn = shown.filter(
    (series) => series.kind !== 'x-threshold' && series.kind !== 'y-threshold',
  );
  const columns = drawn.filter((series) => series.kind === 'column');
  const zoom = zoomOn(xType, zoomAsked);
  const asked =
    xAxis?.min === undefined && xAxis?.max === undefined
      ? undefined
      : {
          from: xAxis.min ?? Number.NEGATIVE_INFINITY,
          to: xAxis.max ?? Number.POSITIVE_INFINITY,
        };
  const inView = zoom ?? asked;
  const xs = drawn.flatMap(xsOf);
  const columnXs = columns.flatMap(xsOf);
  const positions = crosshairPositions(xs.filter((at) => isInZoom(inView, at)));
  const slot = columns.length > 0 ? columnSlot(columnXs, xType) : 0;
  const bubbles = drawn.filter((series) => series.kind === 'bubble');
  // A category's band is room enough: its axis is measured in bands, not by its values.
  const withBubbles = (values: readonly number[]) =>
    bubbles.length > 0 && xType !== 'category'
      ? [...values, ...bubbleEnds(values, along, xType)]
      : values;
  const fullDomain = positionDomain({
    type: xType,
    positions: [
      ...withBubbles(xs),
      ...shown
        .filter((series) => series.kind === 'x-threshold')
        .map((series) => series.value),
    ],
    categoryCount: xAxis?.categories?.length,
    columns: columnXs,
    slot,
    min: xAxis?.min,
    max: xAxis?.max,
  });
  // A zoomed axis runs from one end of its stretch to the other, a category's band whole.
  const xDomain =
    zoom === undefined
      ? fullDomain
      : xType === 'category'
        ? ([zoom.from - 0.5, zoom.to + 0.5] as const)
        : positionDomain({
            type: xType,
            positions: withBubbles([zoom.from, zoom.to]),
            slot,
          });
  const x = makeScale({
    type: xType,
    domain: xDomain,
    // Down the side, the x axis runs from the top whatever the page's direction.
    range: isRightToLeft && !isInverted ? [along, 0] : [0, along],
    timeZone: xAxis?.timeZone ?? 'UTC',
  });
  const yTickCount = Math.max(
    2,
    Math.round(
      across / (isInverted ? FOOT_TICK_SPACING.other : SIDE_TICK_SPACING.other),
    ),
  );
  const yValues = [
    ...shownValues(drawn, inView),
    ...shown
      .filter((series) => series.kind === 'y-threshold')
      .map((series) => series.value),
  ].filter((value): value is number => value !== null);
  const bubbleValues = bubbles
    .flatMap((series) =>
      series.points
        .filter((point) => isInZoom(inView, point.x))
        .map((point) => point.y),
    )
    .filter((value): value is number => value !== null);
  const yDomain = valueDomain({
    type: yType,
    values: [...yValues, ...bubbleEnds(bubbleValues, across, yType)],
    hasBaseline: drawn.some(
      (series) => series.kind === 'area' || series.kind === 'column',
    ),
    tickCount: yTickCount,
    min: yAxis?.min,
    max: yAxis?.max,
  });
  const y = makeScale({
    type: yType,
    domain: yDomain,
    range: isInverted && !isRightToLeft ? [0, across] : [across, 0],
  });
  const xTickCount = Math.max(
    2,
    Math.floor(
      along /
        (isInverted
          ? SIDE_TICK_SPACING[xType === 'category' ? 'category' : 'other']
          : FOOT_TICK_SPACING[xType === 'datetime' ? 'time' : 'other']),
    ),
  );
  const zeroInView = y.holds(0) && yDomain[0] <= 0 && yDomain[1] >= 0;
  return {
    radiusOf: bubbleRadius(bubbles),
    isInView: (value) => isInZoom(inView, value),
    zoom,
    view: inView && {
      from: Math.max(inView.from, xDomain[0]),
      to: Math.min(inView.to, xDomain[1]),
    },
    isInverted,
    along,
    across,
    x,
    y,
    xTicks: ticksEvery(
      x,
      xAxis?.tickInterval,
      xTickCount,
      isInverted
        ? 0
        : LEAST_FOOT_SPACING[xType === 'datetime' ? 'time' : 'other'],
      xType === 'datetime' ? zoneOffset(xAxis?.timeZone ?? 'UTC') : undefined,
    ),
    yTicks: ticksEvery(
      y,
      yAxis?.tickInterval,
      yTickCount,
      isInverted ? LEAST_FOOT_SPACING.other : 0,
    ),
    positions,
    slotWidth:
      slot > 0 ? Math.abs(x.at(xDomain[0] + slot) - x.at(xDomain[0])) : 0,
    columns,
    baseline: y.at(zeroInView ? 0 : yDomain[0]),
  };
};

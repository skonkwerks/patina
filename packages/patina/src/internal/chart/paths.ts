import { area, curveLinear, curveMonotoneX, line } from 'd3-shape';

import type { Scale } from './scale.js';

/**
 * What a path needs of an axis: a value's place along it, and whether it can hold the value. A
 * chart's `Scale` is one; a sparkline's straight mapping (`linearPlace`) is another, with no d3
 * scale behind it, so a page with only sparklines carries no axis code.
 */
export type Place = Pick<Scale, 'at' | 'holds'>;

/** A straight mapping of a domain onto a range, for a drawing with no axis to mark. */
export const linearPlace = (
  [d0, d1]: readonly [number, number],
  [r0, r1]: readonly [number, number],
): Place => ({
  at: (value) => r0 + ((value - d0) / (d1 - d0)) * (r1 - r0),
  holds: (value) => Number.isFinite(value),
});

/** A point of a series: where it stands along the x axis, and its value, `null` for a gap. */
export type PlotPoint = Readonly<{ x: number; y: number | null }>;

/** A point of a range: where it stands along the x axis, and the values its band runs between. */
export type PlotRangePoint = Readonly<{
  x: number;
  low: number | null;
  high: number | null;
}>;

/** How a line runs between its points: straight, or along a smooth curve that keeps their order. */
export type Curve = 'straight' | 'smooth';

const curveOf = (curve: Curve) =>
  curve === 'smooth' ? curveMonotoneX : curveLinear;

/**
 * Whether a value can stand on the axis: a gap, or a value a logarithmic axis cannot hold, cannot.
 */
const stands = (scale: Place, value: number | null): value is number =>
  value !== null && scale.holds(value);

/**
 * A line's path through its points. A gap, or a value its axis cannot hold, breaks the line: it is
 * never drawn as zero, which would read as a value. Empty when no two neighboring points stand.
 */
export const linePath = (
  points: readonly PlotPoint[],
  x: Place,
  y: Place,
  curve: Curve = 'straight',
) =>
  line<PlotPoint>()
    .defined((point) => x.holds(point.x) && stands(y, point.y))
    .x((point) => x.at(point.x))
    .y((point) => y.at(point.y ?? 0))
    .curve(curveOf(curve))(points) ?? '';

/**
 * An area's path, between its line and a baseline across the plot, such as the axis' zero or its
 * foot. A gap breaks it as it breaks the line.
 */
export const areaPath = (
  points: readonly PlotPoint[],
  x: Place,
  y: Place,
  baseline: number,
  curve: Curve = 'straight',
) =>
  area<PlotPoint>()
    .defined((point) => x.holds(point.x) && stands(y, point.y))
    .x((point) => x.at(point.x))
    .y0(baseline)
    .y1((point) => y.at(point.y ?? 0))
    .curve(curveOf(curve))(points) ?? '';

/** A band's path, between each point's low and high values. A point missing either breaks it. */
export const rangePath = (
  points: readonly PlotRangePoint[],
  x: Place,
  y: Place,
  curve: Curve = 'straight',
) =>
  area<PlotRangePoint>()
    .defined(
      (point) =>
        x.holds(point.x) && stands(y, point.low) && stands(y, point.high),
    )
    .x((point) => x.at(point.x))
    .y0((point) => y.at(point.low ?? 0))
    .y1((point) => y.at(point.high ?? 0))
    .curve(curveOf(curve))(points) ?? '';

/**
 * The points a line cannot show: those that stand with no standing neighbor on either side, such as
 * the one bucket of a range with one, or a value between two gaps. A chart draws each as a dot, so
 * a short series never reads as an empty chart.
 */
export const isolatedPoints = (
  points: readonly PlotPoint[],
  x: Place,
  y: Place,
): readonly PlotPoint[] => {
  const standing = (point: PlotPoint | undefined) =>
    point !== undefined && x.holds(point.x) && stands(y, point.y);
  return points.filter(
    (point, index) =>
      standing(point) &&
      !standing(points[index - 1]) &&
      !standing(points[index + 1]),
  );
};

/** The share of a column's slot left empty on each side of its group, as in Highcharts. */
const GROUP_PADDING = 0.2;
/** The share of each column's room left empty on each side of it, as in Highcharts. */
const POINT_PADDING = 0.1;
/**
 * The widest a column grows, in pixels: a few columns in a wide plot stay thin marks, and the rest
 * of their slot is air.
 */
const MOST_WIDTH = 24;

/**
 * Where one of a group of columns stands in its slot: its offset from the slot's center and its
 * width, in pixels. The group takes the slot less its padding, each column an equal share of the
 * group less its own padding, and no column grows past 24 pixels; the group stays centered.
 */
export const columnPlace = (
  slotWidth: number,
  count: number,
  index: number,
) => {
  const room =
    Math.max(0, slotWidth * (1 - 2 * GROUP_PADDING)) / Math.max(1, count);
  const width = Math.min(
    MOST_WIDTH,
    Math.max(1, room * (1 - 2 * POINT_PADDING)),
  );
  const share = Math.min(room, width / (1 - 2 * POINT_PADDING));
  const group = share * count;
  return { offset: -group / 2 + share * index + (share - width) / 2, width };
};

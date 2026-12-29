import type { PlotPoint } from '../../internal/chart/paths.js';
import type { SeriesModel } from './model.js';

/** Where a stacked point stands on the y axis: from the points under it to its own end. */
export type StackSpan = Readonly<{
  x: number;
  from: number;
  /** Its end, away from zero; `null` at a gap, which takes no room in the stack. */
  to: number | null;
  /** Whether nothing stands past it, so a column's rounded end is the stack's. */
  isOutermost: boolean;
}>;

/** The kinds a stack is made of: areas stand on areas, and columns on columns. */
const STACKED_KINDS = ['area', 'column'] as const;

/**
 * A line's value at an x it has no point at, between its neighbors there; none past its ends or
 * beside a gap.
 */
const between = (points: readonly PlotPoint[], x: number) => {
  const next = points.findIndex((point) => point.x > x);
  const [before, after] = [points[next - 1], points[next]];
  if (
    before === undefined ||
    after === undefined ||
    before.y === null ||
    after.y === null
  ) {
    return undefined;
  }
  const share = (x - before.x) / (after.x - before.x);
  return before.y + (after.y - before.y) * share;
};

/**
 * An area's points with one at every x of its stack, on its own line between its points, so the
 * areas over it stand on that line there too.
 */
const filled = (
  points: readonly PlotPoint[],
  xs: readonly number[],
): readonly PlotPoint[] => {
  const missing = xs.flatMap((x) => {
    const y = points.some((point) => point.x === x)
      ? undefined
      : between(points, x);
    return y === undefined ? [] : [{ x, y }];
  });
  return missing.length === 0
    ? points
    : [...points, ...missing].sort((a, b) => a.x - b.x);
};

/**
 * The series with their stacks: at each x, each area stands on the areas before it and each column
 * on the columns before it, values above zero upward and values below it downward, as Highcharts'
 * `normal` stacking has them. The first series stands on top, as the legend lists it first, unless
 * `isFirstOnTop` is false. Lines, bands and thresholds are not stacked. Each series keeps its own
 * values (`points`), which the tooltip and the table show.
 */
export const stackSeries = (
  shown: readonly SeriesModel[],
  isFirstOnTop: boolean,
): readonly SeriesModel[] => {
  const spansOf = new Map<SeriesModel, StackSpan[]>();
  for (const kind of STACKED_KINDS) {
    const members = shown.filter((series) => series.kind === kind);
    const upward = isFirstOnTop ? [...members].reverse() : members;
    const xs = [
      ...new Set(members.flatMap(({ points }) => points.map(({ x }) => x))),
    ];
    const pointsOf = ({ points }: SeriesModel) =>
      kind === 'area' ? filled(points, xs) : points;
    // The stack's ends so far at each x, above zero and below it.
    const above = new Map<number, number>();
    const below = new Map<number, number>();
    for (const series of upward) {
      spansOf.set(
        series,
        pointsOf(series).map(({ x, y }) => {
          const ends = y !== null && y < 0 ? below : above;
          const from = ends.get(x) ?? 0;
          if (y === null) {
            return { x, from, to: null, isOutermost: false };
          }
          ends.set(x, from + y);
          return { x, from, to: from + y, isOutermost: false };
        }),
      );
    }
    for (const series of members) {
      spansOf.set(
        series,
        (spansOf.get(series) ?? []).map((span) => ({
          ...span,
          isOutermost:
            span.to !== null &&
            span.to !== span.from &&
            span.to === (span.to < 0 ? below : above).get(span.x),
        })),
      );
    }
  }
  return shown.map((series) => {
    const stack = spansOf.get(series);
    if (stack !== undefined) {
      return { ...series, stack };
    }
    if (series.kind !== 'errorbar') {
      return series;
    }
    // An error bar stands on what its series stands on.
    const leader = shown.find((each) => each.key === series.leaderKey);
    const spans = leader === undefined ? undefined : spansOf.get(leader);
    const footAt = (x: number) =>
      spans?.find((span) => span.x === x)?.from ?? 0;
    return {
      ...series,
      placedRange: series.range.map(({ x, low, high }) => ({
        x,
        low: low === null ? null : low + footAt(x),
        high: high === null ? null : high + footAt(x),
      })),
    };
  });
};

/** Where a series' points stand on the y axis: at their stack's ends, or at their own values. */
export const placedPoints = (series: SeriesModel): readonly PlotPoint[] =>
  series.stack?.map(({ x, to }) => ({ x, y: to })) ?? series.points;

import type { DashStyle } from '../../internal/chart/dash.js';
import type {
  Curve,
  PlotPoint,
  PlotRangePoint,
} from '../../internal/chart/paths.js';
import type { StackSpan } from './stack.js';
import type {
  CartesianChartMarkerSymbol,
  CartesianChartPoint,
  CartesianChartRangePoint,
  CartesianChartSeries,
} from './types.js';

/** How many colors the chart palette has (`chart-1` to `chart-8`). */
export const PALETTE_SIZE = 8;

/** A zone as the plot draws it. */
export type ZoneModel = Readonly<{
  value: number | undefined;
  color: string | undefined;
  dash: DashStyle | undefined;
}>;

/** A series as the plot draws it, whatever its options' shape. */
export type SeriesModel = Readonly<{
  /** The series' `id`, or its name: what `visibleSeries` names it by. */
  key: string;
  name: string;
  color: string;
  kind:
    | 'line'
    | 'area'
    | 'column'
    | 'range'
    | 'scatter'
    | 'bubble'
    | 'errorbar'
    | 'x-threshold'
    | 'y-threshold';
  /** A scatter's marks' shape. */
  symbol: CartesianChartMarkerSymbol;
  /** An area's own fill, from 0 to 1. */
  fillOpacity: number | undefined;
  curve: Curve;
  dash: DashStyle;
  /** Its points, a bubble's with their sizes. */
  points: readonly (PlotPoint & Readonly<{ size?: number }>)[];
  range: readonly PlotRangePoint[];
  /**
   * Where it stands in the chart's stack, when it is stacked: a column point for point, an area at
   * every x of its stack.
   */
  stack?: readonly StackSpan[];
  /** An error bar's range moved up with its stacked series, when it is. */
  placedRange?: readonly PlotRangePoint[];
  /** The key of the series it is linked to, if any. */
  leaderKey: string | undefined;
  /** The error bars linked to it. */
  errors: readonly SeriesModel[];
  /** A threshold's value. */
  value: number;
  zones: readonly ZoneModel[];
  zoneAxis: 'x' | 'y';
  /** The key of the series whose legend item it follows: its own, or the one it is linked to. */
  legendKey: string;
  /** The keys of the legend items it is shown with, every one of them: a band's are both its lines. */
  shownWith: readonly string[];
  /** The options the app gave, which the tooltip's renderers receive. */
  source: CartesianChartSeries;
}>;

/**
 * A series' key: its `id`, or its name when it has none. An error bar's is never its name, which
 * says what its range is, so several may share it.
 */
export const seriesKey = (series: CartesianChartSeries, index: number) =>
  series.id ??
  (series.type === 'errorbar' ? `errorbar-${String(index)}` : series.name);

/** Whether a series stands out while the reader is on a legend item: every one does on none. */
export const isHighlighted = (
  series: SeriesModel,
  highlighted: string | undefined,
) => highlighted === undefined || series.shownWith.includes(highlighted);

const toPoint = (point: CartesianChartPoint, index: number): PlotPoint => {
  if (point === null) {
    return { x: index, y: null };
  }
  if (typeof point === 'number') {
    return { x: index, y: point };
  }
  return { x: point.x ?? index, y: point.y };
};

const toRangePoint = (
  point: CartesianChartRangePoint,
  index: number,
): PlotRangePoint => ({
  x: point.x ?? index,
  low: point.low,
  high: point.high,
});

const kindOf = (series: CartesianChartSeries): SeriesModel['kind'] => {
  switch (series.type) {
    case 'line':
    case 'spline':
      return 'line';
    case 'area':
    case 'areaspline':
      return 'area';
    case 'column':
      return 'column';
    case 'arearange':
      return 'range';
    default:
      return series.type;
  }
};

/**
 * The series as the plot draws them. Each series that is not linked to another and is not a
 * threshold takes the next color of the palette, in the order of `series`, unless it has its own:
 * a color follows its series, so hiding one never repaints the others. A linked series takes the
 * color of the series it follows, and its legend item; a threshold takes none, since it is drawn in
 * the text's quieter color unless it has its own. A link may point at a series before or after it.
 * The palette's eight colors are never repeated: a ninth series with no color of its own is drawn
 * in the layer's quieter text color, a sign to fold the smallest series into one, or to split the
 * chart.
 */
export const toModel = (
  series: readonly CartesianChartSeries[],
): readonly SeriesModel[] => {
  const keys = series.map(seriesKey);
  const indexOf = (link: string, index: number) =>
    // An error bar leads nothing, so the series before one is the one it stands on.
    link === ':previous'
      ? series.reduce(
          (last, each, at) =>
            at < index && each.type !== 'errorbar' ? at : last,
          -1,
        )
      : series.findIndex(
          (each, at) => each.type !== 'errorbar' && keys[at] === link,
        );
  // The series each one follows, by their indexes, wherever in the list they stand: one, or the
  // several a band lies between. A single link that names no series is passed over; in a list it is
  // kept, as `undefined`, since the band would trace a line that is not there.
  const leadersOf = series.map((options, index) => {
    const links = 'linkedTo' in options ? (options.linkedTo ?? []) : [];
    const isList = typeof links !== 'string';
    return (isList ? links : [links])
      .map((link) => indexOf(link, index))
      .filter((target) => target !== index && (isList || target >= 0))
      .map((target) => (target >= 0 ? target : undefined));
  });
  // The first gives a series its color; a leader that follows another in turn has that one's.
  const leaderOf = leadersOf.map((leaders) =>
    leaders.find((leader) => leader !== undefined),
  );
  const rootOf = (index: number) => {
    let at = index;
    for (let step = 0; step < series.length; step += 1) {
      const next = leaderOf[at];
      if (next === undefined) {
        return at;
      }
      at = next;
    }
    return at;
  };
  // The legend items each one is shown with, through its leaders' own. In a loop of links, a series
  // already passed adds none, so none waits for a legend item that is not there.
  const followedBy = (
    index: number,
    passed: readonly number[],
  ): readonly (string | undefined)[] => {
    const leaders = leadersOf[index] ?? [];
    return leaders.length === 0
      ? [keys[index]]
      : leaders.flatMap((leader) => {
          if (leader === undefined) {
            return [undefined];
          }
          return passed.includes(leader)
            ? []
            : followedBy(leader, [...passed, leader]);
        });
  };
  const shownWithOf = (index: number) => {
    const followed = followedBy(index, [index]);
    return followed.length === 0 ? [keys[rootOf(index)]] : followed;
  };
  const isLeftOut = series.map((_, index) =>
    shownWithOf(index).includes(undefined),
  );
  // The palette's colors go to the series that lead, in order, so a hidden one repaints none.
  const ownColors = new Map<number, string>();
  let slot = 0;
  series.forEach((options, index) => {
    const kind = kindOf(options);
    if (
      leaderOf[index] !== undefined ||
      isLeftOut[index] === true ||
      kind === 'errorbar' ||
      kind === 'x-threshold' ||
      kind === 'y-threshold'
    ) {
      return;
    }
    if (options.color === undefined) {
      slot += 1;
      ownColors.set(
        index,
        slot <= PALETTE_SIZE
          ? `var(--patina-clr-chart-${String(slot)})`
          : 'currentColor',
      );
    } else {
      ownColors.set(index, options.color);
    }
  });
  const models = series.map((options, index): SeriesModel => {
    const kind = kindOf(options);
    const isThreshold = kind === 'x-threshold' || kind === 'y-threshold';
    const root = rootOf(index);
    const key = keys[index] ?? seriesKey(options, index);
    const leader = leaderOf[index];
    const isRange = options.type === 'arearange' || options.type === 'errorbar';
    return {
      key,
      name: options.name ?? '',
      symbol:
        (options.type === 'scatter' ? options.marker?.symbol : undefined) ??
        'circle',
      fillOpacity: 'fillOpacity' in options ? options.fillOpacity : undefined,
      leaderKey: leader === undefined ? undefined : keys[leader],
      errors: [],
      // An error bar in its series' color would be lost on its column.
      color:
        options.type === 'errorbar'
          ? (options.color ?? 'currentColor')
          : (options.color ?? ownColors.get(root) ?? 'currentColor'),
      kind,
      curve:
        options.type === 'spline' || options.type === 'areaspline'
          ? 'smooth'
          : 'straight',
      // A threshold is dashed unless it says otherwise, so it reads as a reference, not data.
      dash:
        'dashStyle' in options && options.dashStyle !== undefined
          ? options.dashStyle
          : isThreshold
            ? 'Dash'
            : 'Solid',
      points:
        options.type === 'bubble'
          ? options.data.map(({ x, y, size }, at) => ({ x: x ?? at, y, size }))
          : isRange || isThreshold || !('data' in options)
            ? []
            : options.data.map(toPoint),
      range: isRange ? options.data.map(toRangePoint) : [],
      value: 'value' in options ? options.value : 0,
      zones:
        'zones' in options && options.zones !== undefined
          ? options.zones.map((zone) => ({
              value: zone.value,
              color: zone.color,
              dash: zone.dashStyle,
            }))
          : [],
      zoneAxis: 'zoneAxis' in options && options.zoneAxis === 'y' ? 'y' : 'x',
      legendKey: keys[root] ?? key,
      shownWith: shownWithOf(index).filter((each) => each !== undefined),
      source: options,
    };
  });
  // An error bar whose series is not in the chart says nothing, so it is left out, as is a band one
  // of whose lines is not.
  const errors = models.filter(
    (model) => model.kind === 'errorbar' && model.leaderKey !== undefined,
  );
  return models
    .filter(
      (model, index) =>
        isLeftOut[index] !== true &&
        (model.kind !== 'errorbar' || errors.includes(model)),
    )
    .map((model) => ({
      ...model,
      errors: errors.filter((each) => each.leaderKey === model.key),
    }));
};

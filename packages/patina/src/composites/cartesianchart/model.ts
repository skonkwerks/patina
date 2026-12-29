import type { DashStyle } from '../../internal/chart/dash.js';
import type {
  Curve,
  PlotPoint,
  PlotRangePoint,
} from '../../internal/chart/paths.js';
import type {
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
  kind: 'line' | 'area' | 'column' | 'range' | 'x-threshold' | 'y-threshold';
  curve: Curve;
  dash: DashStyle;
  points: readonly PlotPoint[];
  range: readonly PlotRangePoint[];
  /** A threshold's value. */
  value: number;
  zones: readonly ZoneModel[];
  zoneAxis: 'x' | 'y';
  /** The key of the series whose legend item it follows: its own, or the one it is linked to. */
  legendKey: string;
  /** The options the app gave, which the tooltip's renderers receive. */
  source: CartesianChartSeries;
}>;

/** A series' key: its `id`, or its name when it has none. */
export const seriesKey = (series: CartesianChartSeries) =>
  series.id ?? series.name;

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
  // The series each one follows, by its index: wherever in the list the leader stands, and the
  // leader's own leader when it follows another in turn.
  const leaderOf = series.map((options, index) => {
    if (!('linkedTo' in options) || options.linkedTo === undefined) {
      return undefined;
    }
    const target =
      options.linkedTo === ':previous'
        ? index - 1
        : keys.indexOf(options.linkedTo);
    return target >= 0 && target !== index ? target : undefined;
  });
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
  // The palette's colors go to the series that lead, in order, so a hidden one repaints none.
  const ownColors = new Map<number, string>();
  let slot = 0;
  series.forEach((options, index) => {
    const kind = kindOf(options);
    if (
      leaderOf[index] !== undefined ||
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
  return series.map((options, index) => {
    const kind = kindOf(options);
    const isThreshold = kind === 'x-threshold' || kind === 'y-threshold';
    const root = rootOf(index);
    const key = keys[index] ?? options.name;
    return {
      key,
      name: options.name,
      color: options.color ?? ownColors.get(root) ?? 'currentColor',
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
        options.type === 'arearange' || isThreshold || !('data' in options)
          ? []
          : options.data.map(toPoint),
      range: options.type === 'arearange' ? options.data.map(toRangePoint) : [],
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
      source: options,
    };
  });
};

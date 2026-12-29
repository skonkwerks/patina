import type { ReactNode, Ref } from 'react';

import type { DashStyle } from '../../internal/chart/dash.js';
import type { TimeZone } from '../../internal/chart/scale.js';
import type { Layer } from '../../internal/layer.js';

/**
 * A point of a series, as Cloudscape's `CartesianChart` takes it: a value alone, which stands at
 * its index along the x axis (a category axis' category), `{ x, y }`, or `null` for a gap. A gap
 * breaks the line: it is never drawn as zero.
 */
export type CartesianChartPoint =
  null | number | Readonly<{ x?: number; y: number | null }>;

/** A point of a range: the values its band runs between, `null` for a gap. */
export type CartesianChartRangePoint = Readonly<{
  x?: number;
  low: number | null;
  high: number | null;
}>;

/**
 * A stretch of a series drawn in its own way, in Highcharts' sense: up to `value` along the zone's
 * axis (to the axis' end with no `value`), in its own `color` or `dashStyle`, such as the bucket
 * still in progress drawn dashed, or the values under a target in the error color.
 */
export type CartesianChartZone = Readonly<{
  value?: number;
  /**
   * Any CSS color. A token is named by its `--patina-clr-*` variable, such as
   * `var(--patina-clr-error)`, which follows the theme and the mode where it is drawn, as a
   * utility class does.
   */
  color?: string;
  dashStyle?: DashStyle;
}>;

type BaseSeries = Readonly<{
  /** Stable among the chart's series; the series' name stands for it when it has none. */
  id?: string;
  /** The series' name, which the legend, the tooltip and the table show. */
  name: string;
  /**
   * Any CSS color. Patina's chart palette gives each series its color, in the order of `series`,
   * when it has none.
   */
  color?: string;
}>;

type Linkable = Readonly<{
  /**
   * The `id` (or name) of the series this one follows: it takes that series' color, has no legend
   * item of its own, and is shown and hidden with it, such as a forecast after its line.
   * `':previous'` follows the series before it.
   */
  linkedTo?: string;
}>;

type Zoned = Readonly<{
  /** The axis the zones run along: `x` (the default) or `y`. */
  zoneAxis?: 'x' | 'y';
  zones?: readonly CartesianChartZone[];
}>;

/** A line through its points; `spline` draws it as a smooth curve that keeps their order. */
export type CartesianChartLineSeries = BaseSeries &
  Linkable &
  Zoned &
  Readonly<{
    type: 'line' | 'spline';
    data: readonly CartesianChartPoint[];
    dashStyle?: DashStyle;
  }>;

/** An area between a line and the y axis' zero (or its foot); `areaspline` curves its line. */
export type CartesianChartAreaSeries = BaseSeries &
  Linkable &
  Zoned &
  Readonly<{
    type: 'area' | 'areaspline';
    data: readonly CartesianChartPoint[];
    dashStyle?: DashStyle;
    /**
     * How solid the fill is, from 0 (clear) to 1: a light wash unless given, stronger when stacked.
     */
    fillOpacity?: number;
  }>;

/** A column from the y axis' zero at each point, beside the other column series'. */
export type CartesianChartColumnSeries = BaseSeries &
  Linkable &
  Zoned &
  Readonly<{ type: 'column'; data: readonly CartesianChartPoint[] }>;

/**
 * A band between two values at each point, such as the 50th to the 95th percentile, drawn lightly
 * behind the lines. Highcharts' `arearange`; Cloudscape's charts draw a range only as error bars,
 * not as a band.
 */
export type CartesianChartAreaRangeSeries = BaseSeries &
  Readonly<{
    type: 'arearange';
    data: readonly CartesianChartRangePoint[];
    /**
     * The `id` (or name) of the series the band goes with, or `':previous'` for the one before it: it
     * has no legend item of its own. A band between two lines names both, such as `['p50', 'p95']`:
     * its edges trace them, so it is shown only while both are, and not at all while the chart lacks
     * one. It takes the color of the first. A band of its own, such as a normal range, names none and
     * has its own legend item.
     */
    linkedTo?: string | readonly string[];
  }>;

/** The shape of a scatter's marks. */
export type CartesianChartMarkerSymbol =
  'circle' | 'diamond' | 'square' | 'triangle' | 'triangle-down';

/**
 * Separate points with no line through them, such as each request's size against its time. Points
 * may share an x; the tooltip then has a row for each.
 */
export type CartesianChartScatterSeries = BaseSeries &
  Linkable &
  Readonly<{
    type: 'scatter';
    data: readonly CartesianChartPoint[];
    /** The marks' shape, a circle unless given: a second sign, beside color, of which series. */
    marker?: Readonly<{ symbol?: CartesianChartMarkerSymbol }>;
  }>;

/** Points with a third value, `size`, which each circle's area shows. */
export type CartesianChartBubbleSeries = BaseSeries &
  Linkable &
  Readonly<{
    type: 'bubble';
    data: readonly Readonly<{ x?: number; y: number | null; size: number }>[];
    /** The `id` of the size axis its sizes are measured on, when the chart has several. */
    sizeAxis?: string;
  }>;

/**
 * The range a value may fall in, such as a confidence interval, as a capped line over the series
 * it is linked to. It has no legend item and no row of its own: it is shown and hidden with its
 * series, and the tooltip says it under that series' value.
 */
export type CartesianChartErrorBarSeries = Readonly<{
  type: 'errorbar';
  id?: string;
  /** What the range is, said before it in the tooltip, such as "95% interval". */
  name?: string;
  /** Any CSS color; the layer's quieter text color unless given. */
  color?: string;
  data: readonly CartesianChartRangePoint[];
  /**
   * The `id` (or name) of its series, or `':previous'` for the one before it. One that names no
   * series is not drawn. Where a scatter has several points at one x, its ranges there go to them
   * in order.
   */
  linkedTo: string;
}>;

/**
 * A labeled line across the plot at one value: `y-threshold` across, such as a target, and
 * `x-threshold` up, such as a deploy. It is drawn dashed in the layer's quieter text color unless
 * it has its own `color` and `dashStyle`; its label stays in the text's color.
 */
export type CartesianChartThresholdSeries = BaseSeries &
  Readonly<{
    type: 'x-threshold' | 'y-threshold';
    value: number;
    dashStyle?: DashStyle;
  }>;

export type CartesianChartSeries =
  | CartesianChartLineSeries
  | CartesianChartAreaSeries
  | CartesianChartColumnSeries
  | CartesianChartAreaRangeSeries
  | CartesianChartScatterSeries
  | CartesianChartBubbleSeries
  | CartesianChartErrorBarSeries
  | CartesianChartThresholdSeries;

/** What bubbles' sizes measure, which the tooltip says under each value. */
export type CartesianChartSizeAxis = Readonly<{
  /** What a bubble series' `sizeAxis` names it by, when the chart has several. */
  id?: string;
  /** What a size is, such as "Orders". */
  title: string;
  /** How a size is written; the locale's number format unless given. */
  valueFormatter?: (value: number) => string;
}>;

type BaseAxis = Readonly<{
  /** The axis' name, such as "Response time"; the y axis' stands above it. */
  title?: string;
  /** The app's own end values, which win over the data's. */
  min?: number;
  max?: number;
  /**
   * The step between the axis' ticks, such as an hour (3 600 000) on a time axis; the axis picks
   * round steps for its length unless given. A logarithmic axis keeps its own.
   */
  tickInterval?: number;
  /**
   * How a value is written on the axis' ticks and in the tooltip, such as a duration ("12 min").
   * The locale's number format, or the time's, unless given.
   */
  valueFormatter?: (value: number) => string;
}>;

export type CartesianChartXAxis = BaseAxis &
  Readonly<{
    /**
     * `linear` (the default), `datetime` (milliseconds since 1970), `logarithmic`, or `category`,
     * whose points stand at their indexes into `categories`.
     */
    type?: 'linear' | 'datetime' | 'logarithmic' | 'category';
    /** A category axis' categories, in order. */
    categories?: readonly string[];
    /**
     * Where a time axis sets its ticks and writes its times: in UTC (the default, as in Highcharts)
     * or in the reader's own zone. Name the zone in the axis' `title`, such as "Time (UTC)".
     */
    timeZone?: TimeZone;
  }>;

export type CartesianChartYAxis = BaseAxis &
  Readonly<{
    /**
     * `linear` (the default) or `logarithmic`, where each power of ten takes the same height, so a
     * target of one minute and values of hours both stand clear of the floor.
     */
    type?: 'linear' | 'logarithmic';
    /**
     * Whether a stack stands with the first series on top, in the legend's order (`true` by
     * default, as in Highcharts), or with it at the foot.
     */
    reversedStacks?: boolean;
  }>;

/** A series' value at the tooltip's x, as the tooltip's renderers receive it. */
export type CartesianChartTooltipItem = Readonly<{
  x: number;
  /** The value, or `null` at a gap. A range has none. */
  y: number | null;
  /** A range's values, or `null` at a gap. */
  low?: number | null;
  high?: number | null;
  /** A bubble's size. */
  size?: number;
  /** The ranges of the error bars linked to the series, at this x. */
  errorRanges?: readonly Readonly<{
    low: number;
    high: number;
    series: CartesianChartErrorBarSeries;
  }>[];
  series: Exclude<CartesianChartSeries, CartesianChartErrorBarSeries>;
}>;

/** What the tooltip shows for one series: its name, its value, and a line under them. */
export type CartesianChartTooltipPoint = Readonly<{
  key?: ReactNode;
  value?: ReactNode;
  description?: ReactNode;
  /** The value's parts, under it, such as a total's shares. */
  subItems?: readonly Readonly<{
    id: string;
    key: ReactNode;
    value: ReactNode;
  }>[];
  /**
   * Whether the parts stand behind a control, closed at first; it can be pressed once the tooltip
   * is pinned.
   */
  isExpandable?: boolean;
}>;

export type CartesianChartTooltip = Readonly<{
  /** How wide the tooltip is: `sm`, `md` (the default) or `lg`. */
  width?: 'sm' | 'md' | 'lg';
  /**
   * Where the tooltip stands: `middle` (the default), over the plot beside the crosshair, or
   * `outside`, past the plot's foot (past its end when inverted), where it covers no data. It stays
   * in the `middle` in a chart that scrolls (`chartMinWidth`), and past the end of an inverted
   * chart when the page has no room there.
   */
  placement?: 'middle' | 'outside';
  /** One series' row, such as its value with the bucket's count under it. */
  point?: (
    props: Readonly<{ item: CartesianChartTooltipItem }>,
  ) => CartesianChartTooltipPoint;
  /**
   * The tooltip's heading, such as the bucket's start and end; the x value written in full unless
   * given.
   */
  header?: (
    props: Readonly<{ x: number; items: readonly CartesianChartTooltipItem[] }>,
  ) => ReactNode;
  /** The whole list of series, in place of a row for each. */
  body?: (
    props: Readonly<{ x: number; items: readonly CartesianChartTooltipItem[] }>,
  ) => ReactNode;
  /** A line under the list, such as that the bucket is still in progress. */
  footer?: (
    props: Readonly<{ x: number; items: readonly CartesianChartTooltipItem[] }>,
  ) => ReactNode;
}>;

/** The chart's name, which a screen reader announces: its own words, or its card's heading. */
export type CartesianChartNameProps =
  | {
      /** The name itself, such as "Response time"; it should match the card's heading. */
      'aria-label': string;
      'aria-labelledby'?: undefined;
    }
  | {
      'aria-label'?: undefined;
      /** The id of the chart's visible heading, such as its card's. */
      'aria-labelledby': string;
    };

/** The chart's filters, after Cloudscape's `filter`. */
export type CartesianChartFilter = Readonly<{
  /**
   * Whether a list that can be searched chooses the series shown, first in the row: the legend's
   * choice, for a chart with many series.
   */
  seriesFilter?: boolean;
  /** The app's controls, such as a `TimeRangePicker`. */
  additionalFilters?: ReactNode;
  /**
   * Where the row's controls stand: at its `end` (the default), the right where the page reads left
   * to right, or from its `start`.
   */
  align?: 'start' | 'end';
}>;

/** What an app can ask of the chart through its `ref`. */
export type CartesianChartRef = Readonly<{
  /**
   * Shows these series, by `id` (or name), and hides the rest. A controlled chart asks for them
   * through `onVisibleSeriesChange`.
   */
  setVisibleSeries: (visibleSeries: readonly string[]) => void;
  /** Shows every series, such as from a button beside words that nothing matches. */
  showAllSeries: () => void;
  /** Starts choosing the range to zoom into, with the focus on the plot, in an `isZoomable` chart. */
  enterZoomMode: () => void;
  /** Stops choosing one; a range the chart is already zoomed into stays. */
  exitZoomMode: () => void;
  /** Shows the full range. A controlled chart asks for it (`null`) through `onZoomRangeChange`. */
  resetZoom: () => void;
}>;

/** The stretch of the x axis a chart is zoomed into: on a time axis, milliseconds since 1970. */
export type CartesianChartZoomRange = Readonly<{
  x?: Readonly<{ startValue: number; endValue: number }>;
}>;

export type CartesianChartProps = Readonly<{
  ref?: Ref<CartesianChartRef>;
  /** The series, in the order the legend lists them and the palette colors them. */
  series: readonly CartesianChartSeries[];
  xAxis?: CartesianChartXAxis;
  yAxis?: CartesianChartYAxis;
  /** What the bubbles' sizes measure: one axis, or several that bubble series name by `id`. */
  sizeAxis?: CartesianChartSizeAxis | readonly CartesianChartSizeAxis[];
  /**
   * `normal` stacks the areas on each other and the columns on each other, so each x shows a whole
   * and its parts. The tooltip and the table still show each series' own value. Side by side
   * unless given.
   */
  stacking?: 'normal';
  /**
   * Whether the x axis runs down the chart's side and the y axis along its foot, so columns lie as
   * horizontal bars: for categories with long names, or a ranking. The first x is at the top. Give
   * a chart of many categories the `chartHeight` they need.
   */
  isInverted?: boolean;
  tooltip?: CartesianChartTooltip;
  /** Whether the tooltip and crosshair follow the pointer and the focus; `true` by default. */
  hasTooltip?: boolean;
  /**
   * Whether the legend names the series under the plot, each a toggle that shows or hides its
   * series; `true` by default, and never drawn for one series.
   */
  hasLegend?: boolean;
  /** The legend's visible name, above its items. */
  legendTitle?: string;
  /** Controls at the end of the legend's row, such as a button that exports the data. */
  legendActions?: ReactNode;
  /**
   * Whether a choice of Chart and Table at the end of the legend's row offers the chart's data as
   * a table, in the drawing's place: a row for each x, a column for each series shown, in the
   * tooltip's words. `true` by default: the table is the chart's twin for a reader who cannot see
   * the drawing, and the way to copy its numbers.
   */
  hasTableView?: boolean;
  /**
   * Controls that narrow what the chart shows, in a row at its top (`additionalFilters`), such as a
   * `TimeRangePicker`. They stand in every state, an empty or a failed one included, so a range
   * with nothing to draw can be changed. The page reads their values and gives the chart its data
   * and its axis' `min` and `max` (`timeRangeBounds`).
   */
  filter?: CartesianChartFilter;
  /**
   * The series shown, by `id` (or name): every series by default. With it, the chart is
   * controlled, and `onVisibleSeriesChange` says what the legend asks for.
   */
  visibleSeries?: readonly string[];
  onVisibleSeriesChange?: (visibleSeries: string[]) => void;
  /**
   * Whether the reader can zoom into a range of the x axis: by a drag across the plot, or with the
   * Zoom button, then a press (or Enter, where the arrow keys moved the crosshair) at each end. The
   * y axis fits what is in view, and the table shows the same range.
   */
  isZoomable?: boolean;
  /**
   * Whether the Zoom and Reset zoom buttons stand in the legend's row; `true` by default. Without
   * them, give the reader controls of your own that call the `ref`'s methods.
   */
  hasZoomControls?: boolean;
  /**
   * The range the chart is zoomed into, `null` for the full range. With it, the zoom is
   * controlled, and `onZoomRangeChange` says what the reader asks for.
   */
  zoomRange?: CartesianChartZoomRange | null;
  onZoomRangeChange?: (zoomRange: CartesianChartZoomRange | null) => void;
  /** The plot's height in pixels, without the axes and the legend: 240 by default. */
  chartHeight?: number;
  /**
   * Whether the chart takes its container's full height, as in a dashboard card, its plot taking
   * what the axes and the legend leave, but never less than `chartMinHeight`.
   */
  isFullHeight?: boolean;
  /** The least height of the plot when it takes its container's, in pixels: 80 by default. */
  chartMinHeight?: number;
  /**
   * The least width of the plot, in pixels: in a narrower container the plot scrolls sideways, its
   * side axis staying in view, instead of crowding its marks.
   */
  chartMinWidth?: number;
  /**
   * Where the title of the axis up the chart's side stands: `top` (the default), above it and read
   * level, or `side`, turned along it.
   */
  verticalAxisTitlePlacement?: 'top' | 'side';
  /** Whether a line marks the y axis' zero more strongly than the grid. */
  hasBaselineEmphasis?: boolean;
  /**
   * A failed read or refresh, such as Patina's `LoadFailure`: in the plot's place while there is
   * nothing to draw; above the drawing, which stays as last read, when there is. A falsy value,
   * such as `false`, is no failure.
   */
  error?: ReactNode;
  /**
   * In the plot's place when the read succeeded and there is nothing to draw, saying what is
   * empty, such as "No requests in the last 24 hours": text, or Patina's `EmptyState`.
   */
  emptyState: ReactNode;
  /**
   * A short summary of what the chart shows, such as "p95 response time fell from 2 s to 400 ms
   * over 7 days", which a screen reader reads with its name.
   */
  'aria-description'?: string;
  /** The layer the chart stands on: `surface` (the default, a card), `canvas` or `overlay`. */
  layer?: Layer;
  /** Layout only, such as a margin. */
  className?: string;
}> &
  Readonly<CartesianChartNameProps> &
  Readonly<
    | { isPending?: false; pendingText?: undefined }
    | {
        /**
         * Whether the chart's data is being read. The chart keeps its size: with nothing drawn yet
         * it shows its frame with `pendingText`; with a drawing, it keeps it, dimmed, until the
         * new data comes.
         */
        isPending: boolean;
        /**
         * The words beside the spinner while the first data is read, such as "Loading response
         * times".
         */
        pendingText: string;
      }
  >;

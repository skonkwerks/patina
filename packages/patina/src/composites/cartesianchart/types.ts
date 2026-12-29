import type { ReactNode } from 'react';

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
   * item of its own, and is shown and hidden with it, such as a band behind its line.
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
  Linkable &
  Readonly<{ type: 'arearange'; data: readonly CartesianChartRangePoint[] }>;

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
  | CartesianChartThresholdSeries;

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
  }>;

/** A series' value at the tooltip's x, as the tooltip's renderers receive it. */
export type CartesianChartTooltipItem = Readonly<{
  x: number;
  /** The value, or `null` at a gap. A range has none. */
  y: number | null;
  /** A range's values, or `null` at a gap. */
  low?: number | null;
  high?: number | null;
  series: CartesianChartSeries;
}>;

/** What the tooltip shows for one series: its name, its value, and a line under them. */
export type CartesianChartTooltipPoint = Readonly<{
  key?: ReactNode;
  value?: ReactNode;
  description?: ReactNode;
}>;

export type CartesianChartTooltip = Readonly<{
  /** How wide the tooltip is: `sm`, `md` (the default) or `lg`. */
  width?: 'sm' | 'md' | 'lg';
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

/** The chart's filters: Cloudscape's `filter`, with its slot for the app's own. */
export type CartesianChartFilter = Readonly<{
  /** Controls in a row at the chart's top, such as a `TimeRangePicker`. */
  additionalFilters?: ReactNode;
}>;

export type CartesianChartProps = Readonly<{
  /** The series, in the order the legend lists them and the palette colors them. */
  series: readonly CartesianChartSeries[];
  xAxis?: CartesianChartXAxis;
  yAxis?: CartesianChartYAxis;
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
  /** The plot's height in pixels, without the axes and the legend: 240 by default. */
  chartHeight?: number;
  /**
   * Whether the chart takes its container's full height, as in a dashboard card, its plot taking
   * what the axes and the legend leave, but never less than `chartMinHeight`.
   */
  isFullHeight?: boolean;
  /** The least height of the plot when it takes its container's, in pixels: 80 by default. */
  chartMinHeight?: number;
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

import type { ReactNode, Ref } from 'react';

import type { DashStyle } from '../../internal/chart/dash.js';
import type { TimeZone } from '../../internal/chart/scale.js';
import type { Layer } from '../../internal/layer.js';

/**
 * A data point: a `y` value positioned at its array index, an `{ x, y }` object, or `null` for a
 * gap. Gaps break the line and are never rendered as zero.
 */
export type CartesianChartPoint =
  | null
  | number
  | Readonly<{
      /**
       * The x value: a number, milliseconds since the Unix epoch on a `datetime` axis, or an index
       * into `categories`. Defaults to the index of the point.
       */
      x?: number;
      /** The y value, or `null` for a gap. */
      y: number | null;
    }>;

/** A data point with a lower and an upper value. */
export type CartesianChartRangePoint = Readonly<{
  /**
   * The x value: a number, milliseconds since the Unix epoch on a `datetime` axis, or an index into
   * `categories`. Defaults to the index of the point.
   */
  x?: number;
  /** The lower value, or `null` for a gap. */
  low: number | null;
  /** The upper value, or `null` for a gap. */
  high: number | null;
}>;

/**
 * A styled segment of a series, following the Highcharts zones model. Each zone applies up to its
 * `value`.
 */
export type CartesianChartZone = Readonly<{
  /** The upper bound of the zone on `zoneAxis`. Defaults to the end of the axis. */
  value?: number;
  /** A CSS color, such as `var(--patina-clr-error)`. Defaults to the series color. */
  color?: string;
  /** The dash pattern within the zone. Defaults to the series `dashStyle`. */
  dashStyle?: DashStyle;
}>;

type BaseSeries = Readonly<{
  /** A unique identifier, referenced by `visibleSeries` and `linkedTo`. Defaults to `name`. */
  id?: string;
  /** The display name, used in the legend, tooltip and table. */
  name: string;
  /** A CSS color. Defaults to the next color in the theme's chart palette, in series order. */
  color?: string;
}>;

type Linkable = Readonly<{
  /**
   * The `id` of a parent series, or `:previous`. A linked series inherits the color and visibility
   * of its parent and has no legend item, such as the forecast of a line.
   */
  linkedTo?: string;
}>;

type Zoned = Readonly<{
  /** The axis that zone values refer to. Defaults to `x`. */
  zoneAxis?: 'x' | 'y';
  /** Segments of the series with their own color or dash pattern, in ascending order of `value`. */
  zones?: readonly CartesianChartZone[];
}>;

/** A line series. `spline` interpolates a smooth, monotone curve between points. */
export type CartesianChartLineSeries = BaseSeries &
  Linkable &
  Zoned &
  Readonly<{
    /** The interpolation: straight segments or a smooth curve. */
    type: 'line' | 'spline';
    /** The data points, in ascending order of x. */
    data: readonly CartesianChartPoint[];
    /** The dash pattern of the line. Defaults to `Solid`. */
    dashStyle?: DashStyle;
  }>;

/**
 * An area series, filled from the line to the y-axis baseline. `areaspline` interpolates a smooth
 * curve.
 */
export type CartesianChartAreaSeries = BaseSeries &
  Linkable &
  Zoned &
  Readonly<{
    /** The interpolation: straight segments or a smooth curve. */
    type: 'area' | 'areaspline';
    /** The data points, in ascending order of x. */
    data: readonly CartesianChartPoint[];
    /** The dash pattern of the line. Defaults to `Solid`. */
    dashStyle?: DashStyle;
    /**
     * The opacity of the fill, from 0 to 1. By default, stacked areas are more opaque than
     * unstacked ones.
     */
    fillOpacity?: number;
  }>;

/** A column series. Multiple column series are grouped side by side unless `stacking` is set. */
export type CartesianChartColumnSeries = BaseSeries &
  Linkable &
  Zoned &
  Readonly<{
    /** The series type. */
    type: 'column';
    /** The data points, in ascending order of x. */
    data: readonly CartesianChartPoint[];
  }>;

/** A filled band between a lower and an upper value, such as a percentile range. */
export type CartesianChartAreaRangeSeries = BaseSeries &
  Readonly<{
    /** The series type. */
    type: 'arearange';
    /** The data points, in ascending order of x. */
    data: readonly CartesianChartRangePoint[];
    /**
     * The `id` of the series the band belongs to, `:previous`, or an array of the two series that
     * bound it. A linked band has no legend item and is visible only while every linked series is
     * visible. Without it, the band has its own legend item.
     */
    linkedTo?: string | readonly string[];
  }>;

/** The marker shape of a scatter series. */
export type CartesianChartMarkerSymbol =
  'circle' | 'diamond' | 'square' | 'triangle' | 'triangle-down';

/**
 * A series of unconnected points. Multiple points can share an x value; the tooltip lists each of
 * them.
 */
export type CartesianChartScatterSeries = BaseSeries &
  Linkable &
  Readonly<{
    /** The series type. */
    type: 'scatter';
    /** The data points, in any order. */
    data: readonly CartesianChartPoint[];
    /**
     * The marker configuration. `symbol` defaults to `circle`; use different symbols so that series
     * are not distinguished by color alone.
     */
    marker?: Readonly<{ symbol?: CartesianChartMarkerSymbol }>;
  }>;

/** A scatter series with a third dimension, `size`, mapped to the area of each circle. */
export type CartesianChartBubbleSeries = BaseSeries &
  Linkable &
  Readonly<{
    /** The series type. */
    type: 'bubble';
    /** The data points. `size` is mapped to the area of the circle, not its radius. */
    data: readonly Readonly<{ x?: number; y: number | null; size: number }>[];
    /** The `id` of the size axis to use when `sizeAxis` is an array. */
    sizeAxis?: string;
  }>;

/**
 * Capped error bars for another series, such as a confidence interval. They have no legend item,
 * follow the visibility of the linked series, and are listed under its value in the tooltip.
 */
export type CartesianChartErrorBarSeries = Readonly<{
  /** The series type. */
  type: 'errorbar';
  /** A unique identifier. */
  id?: string;
  /** The label of the interval in the tooltip, such as "95% interval". */
  name?: string;
  /** A CSS color. Defaults to the muted text color. */
  color?: string;
  /**
   * The intervals, matched to the points of the linked series by x value. If a scatter series has
   * several points at one x value, intervals are matched in order.
   */
  data: readonly CartesianChartRangePoint[];
  /**
   * The `id` of the series the intervals apply to, or `:previous`. Error bars without a matching
   * series are not rendered.
   */
  linkedTo: string;
}>;

/**
 * A labeled reference line at a fixed value. `y-threshold` is horizontal, such as a target;
 * `x-threshold` is vertical, such as a deployment. The orientation is swapped when `isInverted` is
 * set.
 */
export type CartesianChartThresholdSeries = BaseSeries &
  Readonly<{
    /** The axis the value refers to. */
    type: 'x-threshold' | 'y-threshold';
    /** The axis value at which the line is drawn. */
    value: number;
    /** The dash pattern of the line. Defaults to `Dash`. */
    dashStyle?: DashStyle;
  }>;

/** A series of any supported type, discriminated by `type`. */
export type CartesianChartSeries =
  | CartesianChartLineSeries
  | CartesianChartAreaSeries
  | CartesianChartColumnSeries
  | CartesianChartAreaRangeSeries
  | CartesianChartScatterSeries
  | CartesianChartBubbleSeries
  | CartesianChartErrorBarSeries
  | CartesianChartThresholdSeries;

/** The scale of bubble sizes, described in the tooltip. */
export type CartesianChartSizeAxis = Readonly<{
  /** A unique identifier, referenced by the `sizeAxis` of a bubble series. */
  id?: string;
  /** The label of the size value, such as "Orders". */
  title: string;
  /** Formats size values. Defaults to `Intl.NumberFormat` in the current locale. */
  valueFormatter?: (value: number) => string;
}>;

type BaseAxis = Readonly<{
  /** The axis title. */
  title?: string;
  /**
   * The lower bound of the axis. On an x-axis, data beyond it is not displayed, and the bound is
   * extended where it would cut a column in half, except on a `logarithmic` axis. Defaults to a
   * bound derived from the data.
   */
  min?: number;
  /**
   * The upper bound of the axis. On an x-axis, data beyond it is not displayed, and the bound is
   * extended where it would cut a column in half, except on a `logarithmic` axis. Defaults to a
   * bound derived from the data.
   */
  max?: number;
  /**
   * The interval between ticks, in axis units, such as `3_600_000` for one hour on a `datetime`
   * axis. Increased to a multiple where the labels of a horizontal axis would overlap. Ignored on a
   * `logarithmic` axis. Calculated from the axis length unless provided.
   */
  tickInterval?: number;
  /** Formats tick labels and tooltip values. Defaults to locale-aware number or date formatting. */
  valueFormatter?: (value: number) => string;
}>;

/** The x-axis configuration. */
export type CartesianChartXAxis = BaseAxis &
  Readonly<{
    /**
     * The scale type. A `datetime` axis takes milliseconds since the Unix epoch; a `category` axis
     * takes indexes into `categories`. Defaults to `linear`.
     */
    type?: 'linear' | 'datetime' | 'logarithmic' | 'category';
    /** The category labels, in display order. Applies to a `category` axis. */
    categories?: readonly string[];
    /**
     * The time zone used for ticks and formatting on a `datetime` axis; `local` is the user's time
     * zone. State it in the axis `title`. Defaults to `UTC`.
     */
    timeZone?: TimeZone;
  }>;

/** The y-axis configuration. */
export type CartesianChartYAxis = BaseAxis &
  Readonly<{
    /**
     * The scale type. On a `logarithmic` axis, zero and negative values cannot be rendered.
     * Defaults to `linear`.
     */
    type?: 'linear' | 'logarithmic';
    /**
     * Whether the first series is at the top of a stack, matching the legend order. Defaults to
     * `true`.
     */
    reversedStacks?: boolean;
  }>;

/** The value of one series at the active x value, passed to the tooltip render functions. */
export type CartesianChartTooltipItem = Readonly<{
  /** The active x value. */
  x: number;
  /** The y value, or `null` for a gap and for range series. */
  y: number | null;
  /** The lower value of a range series, or `null` for a gap. */
  low?: number | null;
  /** The upper value of a range series, or `null` for a gap. */
  high?: number | null;
  /** The size of a bubble. */
  size?: number;
  /** The error bars linked to the series at this x value. */
  errorRanges?: readonly Readonly<{
    low: number;
    high: number;
    series: CartesianChartErrorBarSeries;
  }>[];
  /** The series the value belongs to. */
  series: Exclude<CartesianChartSeries, CartesianChartErrorBarSeries>;
}>;

/** The content of one series row in the tooltip. */
export type CartesianChartTooltipPoint = Readonly<{
  /** The row label. Defaults to the series `name`. */
  key?: ReactNode;
  /** The row value. Defaults to the formatted y value. */
  value?: ReactNode;
  /** Secondary content rendered below the row. */
  description?: ReactNode;
  /** Nested key-value rows, such as the breakdown of a total. */
  subItems?: readonly Readonly<{
    id: string;
    key: ReactNode;
    value: ReactNode;
  }>[];
  /**
   * Whether `subItems` are collapsed behind a disclosure control, which is operable while the
   * tooltip is pinned.
   */
  isExpandable?: boolean;
}>;

/** Tooltip size, placement and content overrides. */
export type CartesianChartTooltip = Readonly<{
  /** The tooltip width. Defaults to `md`. */
  width?: 'sm' | 'md' | 'lg';
  /**
   * The tooltip position. `middle` is beside the crosshair; `outside` is beyond the plot area, so
   * that data is not covered. `outside` is ignored when `chartMinWidth` is set. Defaults to
   * `middle`.
   */
  placement?: 'middle' | 'outside';
  /** Returns the content of one series row. */
  point?: (
    props: Readonly<{ item: CartesianChartTooltipItem }>,
  ) => CartesianChartTooltipPoint;
  /** Returns the header content. Defaults to the formatted x value. */
  header?: (
    props: Readonly<{ x: number; items: readonly CartesianChartTooltipItem[] }>,
  ) => ReactNode;
  /** Returns the content between the header and footer. Takes precedence over `point`. */
  body?: (
    props: Readonly<{ x: number; items: readonly CartesianChartTooltipItem[] }>,
  ) => ReactNode;
  /**
   * Returns content rendered below the body. Interactive content is reachable only while the
   * tooltip is pinned.
   */
  footer?: (
    props: Readonly<{ x: number; items: readonly CartesianChartTooltipItem[] }>,
  ) => ReactNode;
}>;

/** The accessible name of the chart. Exactly one of the two properties is required. */
export type CartesianChartNameProps =
  | {
      /** The accessible name of the chart. Required unless `aria-labelledby` is set. */
      'aria-label': string;
      'aria-labelledby'?: undefined;
    }
  | {
      'aria-label'?: undefined;
      /**
       * The `id` of the element that labels the chart, such as a card heading. Required unless
       * `aria-label` is set.
       */
      'aria-labelledby': string;
    };

/** The filter row rendered above the plot. */
export type CartesianChartFilter = Readonly<{
  /**
   * Whether a searchable multi-select for series visibility is displayed. It shares its state with
   * the legend; use it for charts with many series.
   */
  seriesFilter?: boolean;
  /** Additional filter controls, such as a `TimeRangePicker`. */
  additionalFilters?: ReactNode;
  /** The horizontal alignment of the controls. Defaults to `end`. */
  align?: 'start' | 'end';
}>;

/** The imperative handle exposed through `ref`. */
export type CartesianChartRef = Readonly<{
  /**
   * Shows only the series with the given `id`s. In controlled mode, it calls
   * `onVisibleSeriesChange` and leaves the state to the caller.
   */
  setVisibleSeries: (visibleSeries: readonly string[]) => void;
  /** Shows every series. */
  showAllSeries: () => void;
  /** Moves focus to the plot and starts range selection. Requires `isZoomable`. */
  enterZoomMode: () => void;
  /** Cancels range selection. The current zoom range is not changed. */
  exitZoomMode: () => void;
  /**
   * Resets the zoom to the full range. In controlled mode, it calls `onZoomRangeChange` with
   * `null`.
   */
  resetZoom: () => void;
}>;

/** A zoomed interval of the x-axis. */
export type CartesianChartZoomRange = Readonly<{
  /**
   * The start and end of the interval in x-axis units; milliseconds since the Unix epoch on a
   * `datetime` axis.
   */
  x?: Readonly<{ startValue: number; endValue: number }>;
}>;

export type CartesianChartProps = Readonly<{
  /**
   * A ref to the imperative handle, for controlling series visibility and zoom from outside the
   * chart.
   */
  ref?: Ref<CartesianChartRef>;
  /**
   * The data series, in legend and palette order. Series of different types can be combined in one
   * chart.
   */
  series: readonly CartesianChartSeries[];
  /** The x-axis configuration. */
  xAxis?: CartesianChartXAxis;
  /** The y-axis configuration. */
  yAxis?: CartesianChartYAxis;
  /** The size axis of bubble series, or an array of axes referenced by `id`. */
  sizeAxis?: CartesianChartSizeAxis | readonly CartesianChartSizeAxis[];
  /**
   * Stacks column series on each other and area series on each other. Tooltip and table values are
   * not accumulated. Series are not stacked unless it is set.
   */
  stacking?: 'normal';
  /**
   * Whether the axes are swapped, rendering columns as horizontal bars. The first x value is at the
   * top.
   */
  isInverted?: boolean;
  /** Overrides the tooltip width, placement and content. */
  tooltip?: CartesianChartTooltip;
  /** Whether a tooltip is displayed on hover and keyboard focus. Defaults to `true`. */
  hasTooltip?: boolean;
  /**
   * Whether the legend is displayed. Each legend item toggles the visibility of its series. The
   * legend is omitted for a single series. Defaults to `true`.
   */
  hasLegend?: boolean;
  /** The visible title of the legend. */
  legendTitle?: string;
  /** Actions rendered at the end of the legend row, such as an export button. */
  legendActions?: ReactNode;
  /**
   * Whether a control for switching between the chart and an equivalent data table is displayed.
   * Defaults to `true`.
   */
  hasTableView?: boolean;
  /** The filter row above the plot. It remains visible in the loading, empty and error states. */
  filter?: CartesianChartFilter;
  /**
   * The `id`s of the visible series. Setting it makes visibility controlled; update it in
   * `onVisibleSeriesChange`. Defaults to all series.
   */
  visibleSeries?: readonly string[];
  /**
   * Called with the `id`s of the visible series when visibility changes through the legend, the
   * series filter or the `ref`.
   */
  onVisibleSeriesChange?: (visibleSeries: string[]) => void;
  /**
   * Whether a range of the x-axis can be selected to zoom in, by dragging or from the keyboard. The
   * y-axis is rescaled to the visible data, and the table shows the same range.
   */
  isZoomable?: boolean;
  /**
   * Whether the zoom and reset buttons are displayed in the legend row. When `false`, provide
   * equivalent controls through the `ref` methods. Defaults to `true`.
   */
  hasZoomControls?: boolean;
  /**
   * The current zoom range, or `null` for the full range. Setting it makes the zoom controlled;
   * update it in `onZoomRangeChange`.
   */
  zoomRange?: CartesianChartZoomRange | null;
  /** Called with the new range when the user zooms, or with `null` when the zoom is reset. */
  onZoomRangeChange?: (zoomRange: CartesianChartZoomRange | null) => void;
  /**
   * The height of the plot in pixels, excluding the axes, filter row and legend. Ignored when
   * `isFullHeight` is set. Defaults to 240.
   */
  chartHeight?: number;
  /**
   * Whether the chart fills the height of its container. The container must have a definite height.
   */
  isFullHeight?: boolean;
  /** The minimum height of the plot in pixels when `isFullHeight` is set. Defaults to 80. */
  chartMinHeight?: number;
  /**
   * The minimum width of the plot in pixels. In a narrower container, the plot scrolls horizontally
   * and the vertical axis stays in view.
   */
  chartMinWidth?: number;
  /**
   * Only for server rendering (SSR): the width in pixels at which the server draws the plot. A server
   * has no screen, so it cannot measure the container; without this property the plot is empty in
   * the server's HTML and is drawn once the page is hydrated. Set it to the width the chart most
   * often has. The chart takes its container's width as soon as the browser measures it. An app
   * rendered in the browser alone does not need it. A `datetime` axis in the `local` time zone
   * is not drawn on the server, which does not know the visitor's time zone.
   */
  initialWidth?: number;
  /**
   * The placement of the vertical axis title: `top` is horizontal text above the axis, `side` is
   * rotated text along it. Defaults to `top`.
   */
  verticalAxisTitlePlacement?: 'top' | 'side';
  /** Whether the zero line of the y-axis is emphasized over the grid lines. */
  hasBaselineEmphasis?: boolean;
  /**
   * Error content, such as a `LoadFailure`. It replaces the plot when there is no data, and is
   * rendered above the plot when previously loaded data is available. Falsy values are ignored.
   */
  error?: ReactNode;
  /**
   * Content displayed in place of the plot when there is no data, such as text or an `EmptyState`.
   */
  emptyState: ReactNode;
  /**
   * A summary of the data for assistive technology, such as "p95 response time fell from 2 s to 400
   * ms over 7 days".
   */
  'aria-description'?: string;
  /**
   * The surface the chart is rendered on, which determines its text, grid and separator colors.
   * Defaults to `surface`.
   */
  layer?: Layer;
  /** Additional class names for layout, such as margins. */
  className?: string;
}> &
  Readonly<CartesianChartNameProps> &
  Readonly<
    | { isPending?: false; pendingText?: undefined }
    | {
        /**
         * Whether data is loading. Without data, a spinner and `pendingText` replace the plot. With
         * data, the current chart remains visible and is dimmed.
         */
        isPending: boolean;
        /**
         * The status text displayed beside the spinner during the initial load. Required when
         * `isPending` is set.
         */
        pendingText: string;
      }
  >;

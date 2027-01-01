import type { ReactNode, Ref } from 'react';

import type { DashStyle } from '../../internal/chart/dash.js';
import type { TimeZone } from '../../internal/chart/scale.js';
import type { Layer } from '../../internal/layer.js';
import type {
  CartesianChartFilter,
  CartesianChartMarkerSymbol,
  CartesianChartNameProps,
  CartesianChartRef,
  CartesianChartTooltipPoint,
  CartesianChartZoomRange,
} from '../cartesianchart/types.js';

type BaseSeries = Readonly<{
  /**
   * A unique identifier, referenced by `visibleSeries`, `from`, `to` and `lane`. Defaults to
   * `name`. Set it on every referenced lane, because names may be localized.
   */
  id?: string;
  /** The display name, used in the legend, tooltip and table. */
  name: string;
  /**
   * A CSS color. Lanes default to the next of the eight colors in the theme's chart palette, flows
   * to the text color, and intervals and markers to the color of their lane.
   */
  color?: string;
}>;

/** A value that applies from `x` until the `x` of the next step. */
export type LaneChartStep = Readonly<{
  /** The x value from which `y` applies. */
  x: number;
  /** The value. */
  y: number;
}>;

/** A lane: one row of the plot that displays a value over time as steps. */
export type LaneChartLaneSeries = BaseSeries &
  Readonly<{
    /** The series type. */
    type: 'lane';
    /**
     * The values, in ascending order of `x`. Each applies until the next `x`, and is rendered as a
     * step, never as a slope. If several points share an `x`, the last one applies. The last value
     * extends to `now`, or to the end of the axis.
     */
    data: readonly Readonly<{
      /** The x value from which `y` applies. */
      x: number;
      /**
       * The value, or `null` when it is unknown. Unknown values have no fill and are displayed as
       * "No data", as is the time before the first point.
       */
      y: number | null;
    }>[];
    /** Secondary content rendered below the lane name, such as an address. */
    description?: ReactNode;
    /**
     * The value that fills the lane, or steps when it changes over time. Overrides `yAxis.max` for
     * this lane.
     */
    max?: number | readonly LaneChartStep[];
    /** The opacity of the fill, from `0` to `1`. Defaults to `0.3`. */
    fillOpacity?: number;
  }>;

/** Transfers between lanes, each rendered as an arrow at one x value. */
export type LaneChartFlowSeries = BaseSeries &
  Readonly<{
    /** The series type. */
    type: 'flow';
    /** The transfers. */
    data: readonly Readonly<{
      /** The x value at which the transfer occurs. */
      x: number;
      /** The `id` of the source lane. */
      from: string;
      /** The `id` of the target lane. */
      to: string;
      /** The amount transferred, formatted with `yAxis.valueFormatter`. */
      amount: number;
      /** A unique identifier for the item, passed to the tooltip functions. */
      id?: string;
      /**
       * The text rendered beside the arrow when there is room. The amount is always included in the
       * tooltip.
       */
      label?: string;
    }>[];
  }>;

/** Intervals of time on one lane, such as reservations, or across all lanes, such as a holiday. */
export type LaneChartIntervalSeries = BaseSeries &
  Readonly<{
    /** The series type. */
    type: 'interval';
    /** The `id` of the lane the intervals are rendered on. Without it, they span all lanes. */
    lane?: string;
    /** The intervals. */
    data: readonly Readonly<{
      /** The x value at which the interval starts. */
      start: number;
      /** The x value at which the interval ends, exclusive. Without it, the interval is open. */
      end?: number;
      /** A unique identifier for the item, passed to the tooltip functions. */
      id?: string;
      /** The text that identifies the interval in the plot, tooltip and table. */
      label?: string;
    }>[];
    /** The line style of the outline. Defaults to `Dash`. */
    dashStyle?: DashStyle;
  }>;

/** Points in time on one lane, or on the whole chart. */
export type LaneChartMarkerSeries = BaseSeries &
  Readonly<{
    /** The series type. */
    type: 'marker';
    /**
     * The `id` of the lane the markers are rendered on. Without it, each marker is a line across
     * all lanes.
     */
    lane?: string;
    /** The markers. */
    data: readonly Readonly<{
      /** The x value of the marker. */
      x: number;
      /** A unique identifier for the item, passed to the tooltip functions. */
      id?: string;
      /** The text that identifies the marker in the plot, tooltip and table. */
      label?: string;
    }>[];
    /** The marker configuration. `symbol` sets the shape. Defaults to `circle`. */
    marker?: Readonly<{ symbol?: CartesianChartMarkerSymbol }>;
  }>;

/** A series of any type, discriminated by `type`. */
export type LaneChartSeries =
  | LaneChartLaneSeries
  | LaneChartFlowSeries
  | LaneChartIntervalSeries
  | LaneChartMarkerSeries;

/** The x-axis configuration. */
export type LaneChartXAxis = Readonly<{
  /**
   * The scale. On a `datetime` axis, x values are milliseconds since the Unix epoch. Defaults to
   * `linear`.
   */
  type?: 'linear' | 'datetime';
  /** The axis title. */
  title?: string;
  /** The lower bound of the axis. Defaults to a bound derived from the data. */
  min?: number;
  /** The upper bound of the axis. Defaults to a bound derived from the data. */
  max?: number;
  /**
   * The interval between ticks, in axis units, such as `3_600_000` for one hour on a `datetime`
   * axis. Increased to a multiple where labels would overlap. Calculated from the axis length
   * unless provided.
   */
  tickInterval?: number;
  /**
   * Formats x values in ticks, cursor, tooltip and table. By default, ticks use the shortest
   * unambiguous form and other times are written in full, with seconds or milliseconds where needed
   * to distinguish them.
   */
  valueFormatter?: (value: number) => string;
  /**
   * The time zone of ticks and formatted times on a `datetime` axis: `UTC`, or `local` for the time
   * zone of the browser. Defaults to `UTC`.
   */
  timeZone?: TimeZone;
}>;

/** The value scale shared by all lanes. */
export type LaneChartYAxis = Readonly<{
  /**
   * The unit or measure, such as "Bikes", displayed with the lane name in the tooltip and table.
   */
  title?: string;
  /** The value at the bottom of each lane. Defaults to `0`. */
  min?: number;
  /**
   * The value that fills a lane, such as a capacity, or steps when it changes over time. The
   * greatest one in view sets the scale. Defaults to the greatest value in view, and at least `1`.
   */
  max?: number | readonly LaneChartStep[];
  /** Formats values and amounts. Defaults to `Intl.NumberFormat` in the current locale. */
  valueFormatter?: (value: number) => string;
}>;

/** The value of a lane at an x value. */
export type LaneChartTooltipItem = Readonly<{
  /** The x value. */
  x: number;
  /** The value of the lane, or `null` when it is unknown. */
  y: number | null;
  /** The value that fills the lane at `x`, if one is set. */
  max: number | undefined;
  /** The lane the value belongs to. */
  series: LaneChartLaneSeries;
}>;

/** A transfer, with its lanes resolved. Hidden lanes are included. */
export type LaneChartFlowItem = Readonly<{
  /** The x value at which the transfer occurs. */
  x: number;
  /** The source lane. */
  from: LaneChartLaneSeries;
  /** The target lane. */
  to: LaneChartLaneSeries;
  /** The amount transferred. */
  amount: number;
  /** The identifier of the item, if one is set. */
  id?: string | undefined;
  /** The text of the item, if one is set. */
  label?: string | undefined;
  /** The series the item belongs to. */
  series: LaneChartFlowSeries;
}>;

/** An interval, with its lane resolved. */
export type LaneChartIntervalItem = Readonly<{
  /** The x value at which the interval starts. */
  start: number;
  /** The x value at which the interval ends, or `undefined` when it is open. */
  end: number | undefined;
  /** The identifier of the item, if one is set. */
  id?: string | undefined;
  /** The text of the item, if one is set. */
  label?: string | undefined;
  /** The lane of the interval, or `undefined` when it spans all lanes. */
  lane: LaneChartLaneSeries | undefined;
  /** The series the item belongs to. */
  series: LaneChartIntervalSeries;
}>;

/** A marker, with its lane resolved. */
export type LaneChartMarkerItem = Readonly<{
  /** The x value of the marker. */
  x: number;
  /** The identifier of the item, if one is set. */
  id?: string | undefined;
  /** The text of the item, if one is set. */
  label?: string | undefined;
  /** The lane of the marker, or `undefined` when it spans all lanes. */
  lane: LaneChartLaneSeries | undefined;
  /** The series the item belongs to. */
  series: LaneChartMarkerSeries;
}>;

/** The content of the chart at an x value, passed to the tooltip functions. */
export type LaneChartTooltipAt = Readonly<{
  /** The x value. */
  x: number;
  /** The values of the visible lanes. */
  items: readonly LaneChartTooltipItem[];
  /** The transfers at exactly `x`. */
  flows: readonly LaneChartFlowItem[];
  /** The markers at exactly `x`. */
  markers: readonly LaneChartMarkerItem[];
  /** The intervals that are open at `x` or end at `x`. */
  intervals: readonly LaneChartIntervalItem[];
}>;

/** The tooltip configuration. */
export type LaneChartTooltip = Readonly<{
  /** The tooltip width. Defaults to `md`. */
  width?: 'sm' | 'md' | 'lg';
  /**
   * The tooltip placement: `middle` renders it beside the crosshair, `outside` below the plot.
   * Defaults to `middle`.
   */
  placement?: 'middle' | 'outside';
  /** Overrides the content of a lane row, such as to add `subItems`. */
  point?: (
    props: Readonly<{ item: LaneChartTooltipItem }>,
  ) => CartesianChartTooltipPoint;
  /** Overrides the header. Defaults to the formatted x value. */
  header?: (at: LaneChartTooltipAt) => ReactNode;
  /** Replaces all rows between the header and the footer. */
  body?: (at: LaneChartTooltipAt) => ReactNode;
  /**
   * Content rendered below the rows, such as a link. Interactive content is reachable once the
   * tooltip is pinned.
   */
  footer?: (at: LaneChartTooltipAt) => ReactNode;
}>;

/**
 * The imperative handle exposed through `ref`: the methods of `CartesianChartRef`, and `setCursor`.
 */
export type LaneChartRef = CartesianChartRef &
  Readonly<{
    /**
     * Sets the cursor, or clears it with `null`. In controlled mode, it calls `onCursorChange` and
     * leaves the state to the caller.
     */
    setCursor: (cursor: number | null) => void;
  }>;

export type LaneChartProps = Readonly<{
  /**
   * A ref to the imperative handle, for controlling the cursor, series visibility and zoom from
   * outside the chart.
   */
  ref?: Ref<LaneChartRef>;
  /**
   * The data series, in legend and palette order. Lanes are rendered from top to bottom in this
   * order.
   */
  series: readonly LaneChartSeries[];
  /** The x-axis configuration. */
  xAxis?: LaneChartXAxis;
  /** The value scale shared by all lanes. */
  yAxis?: LaneChartYAxis;
  /**
   * The current time in x-axis units, marked in the plot. The last values and open intervals extend
   * to it, and later data is not rendered.
   */
  now?: number;
  /** The selected x value, or `null` for none (controlled). */
  cursor?: number | null;
  /** The initially selected x value (uncontrolled). */
  defaultCursor?: number;
  /**
   * Called when an x value is selected with the pointer, the keyboard, a table row or the `ref`.
   */
  onCursorChange?: (cursor: number | null) => void;
  /** Overrides the tooltip width, placement and content. */
  tooltip?: LaneChartTooltip;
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
   * The table has a row for each x value at which the data changes. Defaults to `true`.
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
   * table shows the same range.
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
   * The height of each lane in pixels, at least 24. Ignored when `chartHeight` or `isFullHeight` is
   * set. Defaults to 64.
   */
  laneHeight?: number;
  /**
   * The height of the plot in pixels, excluding the axis, filter row and legend, divided among the
   * lanes. Defaults to the sum of the lane heights.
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
   * and the lane names stay in view.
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
   * Error content, such as a `LoadFailure`. It replaces the plot when there is no data, and is
   * rendered above the plot when previously loaded data is available. Falsy values are ignored.
   */
  error?: ReactNode;
  /**
   * Content displayed in place of the plot when no lane has a value, such as text or an
   * `EmptyState`. A value of `0` is data.
   */
  emptyState: ReactNode;
  /** A summary of the data for assistive technology. */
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

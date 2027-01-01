import type { ReactNode, Ref } from 'react';

import type { DashStyle } from '../../internal/chart/dash.js';
import type { TimeZone } from '../../internal/chart/scale.js';
import type { Layer } from '../../internal/layer.js';
import type {
  CartesianChartFilter,
  CartesianChartMarkerSymbol,
  CartesianChartNameProps,
  CartesianChartRef,
  CartesianChartZoomRange,
} from '../cartesianchart/types.js';

type BaseSeries = Readonly<{
  /** A unique identifier, referenced by `visibleSeries`. Defaults to `name`. */
  id?: string;
  /** The display name, used in the legend and table. */
  name: string;
  /**
   * A CSS color. Spans and events default to the next of the eight colors in the theme's chart
   * palette, thresholds to the muted text color.
   */
  color?: string;
}>;

/** A step within a span, such as a completed check. */
export type TimelineChartTick = Readonly<{
  /** The time of the step, in milliseconds since the Unix epoch. */
  at: number;
  /** The display name. Without it, the step is listed by its time. */
  name?: string;
}>;

/** A span, rendered as one row with a bar from `start` to `end`. */
export type TimelineChartSpan = Readonly<{
  /** A unique identifier across all rows of the chart, referenced by `selectedKeys`. */
  id: string;
  /** The row name. Truncated names are displayed in full in the tooltip and table. */
  name: string;
  /** Secondary text rendered with the name, such as a run number. */
  description?: string;
  /**
   * The start time, in milliseconds since the Unix epoch. With `NaN`, the start is unknown and the
   * row is listed without a bar.
   */
  start: number;
  /**
   * The end time, in milliseconds since the Unix epoch, or `null` while the span is open. Open
   * spans extend to `now`.
   */
  end: number | null;
  /** Steps within the span, each rendered as a mark on the bar. */
  ticks?: readonly TimelineChartTick[];
  /**
   * The outcome, such as "Failed" with the `error` tone. It is displayed in the tooltip and table,
   * and colors the end of the bar.
   */
  status?: Readonly<{ name: string; tone: 'success' | 'warning' | 'error' }>;
  /**
   * The target duration of this row in milliseconds, or `null` for none. Overrides `target.after`.
   * Ignored unless the chart has a `target`.
   */
  target?: number | null;
}>;

/** Spans of one kind, such as the runs of one job. */
export type TimelineChartSpanSeries = BaseSeries &
  Readonly<{
    /** The series type. */
    type: 'span';
    /** The spans. */
    data: readonly TimelineChartSpan[];
  }>;

/** An event at a single point in time. */
export type TimelineChartEvent = Readonly<{
  /** The time of the event, in milliseconds since the Unix epoch. */
  at: number;
  /** The display name, used in the tooltip and table. */
  name: string;
  /** An identifier that is unique within the series. */
  id?: string;
}>;

/** Events, rendered as markers in a separate row above the spans. */
export type TimelineChartEventSeries = BaseSeries &
  Readonly<{
    /** The series type. */
    type: 'event';
    /** The events. */
    data: readonly TimelineChartEvent[];
    /** The marker configuration. `symbol` sets the shape. Defaults to `diamond`. */
    marker?: Readonly<{ symbol?: CartesianChartMarkerSymbol }>;
  }>;

/** A labeled vertical line across all rows at a point in time, such as a deadline. */
export type TimelineChartThresholdSeries = BaseSeries &
  Readonly<{
    /** The series type. */
    type: 'x-threshold';
    /** The time of the line, in milliseconds since the Unix epoch. */
    value: number;
    /** The line style. */
    dashStyle?: DashStyle;
  }>;

/** A series of any type, discriminated by `type`. */
export type TimelineChartSeries =
  | TimelineChartSpanSeries
  | TimelineChartEventSeries
  | TimelineChartThresholdSeries;

/** The time axis configuration. */
export type TimelineChartXAxis = Readonly<{
  /** The axis title. */
  title?: string;
  /**
   * The start of the axis. Rows and events outside the axis are not displayed. Defaults to a bound
   * derived from the data.
   */
  min?: number;
  /** The end of the axis. Defaults to a bound derived from the data. */
  max?: number;
  /**
   * The interval between ticks in milliseconds, such as `3_600_000` for one hour. Increased to a
   * multiple where labels would overlap. Calculated from the axis length unless provided.
   */
  tickInterval?: number;
  /**
   * Formats times on the axis, and elsewhere unless `timeFormatter` is set. By default, ticks use
   * the shortest unambiguous form.
   */
  valueFormatter?: (value: number) => string;
  /**
   * The time zone of ticks and formatted times: `UTC`, or `local` for the time zone of the browser.
   * Defaults to `UTC`.
   */
  timeZone?: TimeZone;
}>;

/** The item a tooltip describes, passed to the tooltip functions. */
export type TimelineChartTooltipProps = Readonly<{
  /** The kind of item: a span, one or more steps at the same position, or one or more events. */
  stop: 'span' | 'tick' | 'event';
  /** The time of the item. For a span, its start. */
  at: number;
  /** The span, or the span that contains the steps. */
  span?: Readonly<{
    series: TimelineChartSpanSeries;
    data: TimelineChartSpan;
    /**
     * The duration in milliseconds, measured to `now` for an open span. `NaN` when the start is
     * unknown.
     */
    duration: number;
    isOpen: boolean;
    isOverTarget: boolean;
  }>;
  /** The steps at this position, in ascending order. */
  ticks?: readonly (TimelineChartTick & Readonly<{ tickIndex: number }>)[];
  /** The events and thresholds at this position, in ascending order. */
  marks?: readonly (
    | Readonly<{ series: TimelineChartEventSeries; event: TimelineChartEvent }>
    | Readonly<{ series: TimelineChartThresholdSeries }>
  )[];
}>;

/** The tooltip configuration. */
export type TimelineChartTooltip = Readonly<{
  /** The tooltip width. Defaults to `md`. */
  width?: 'sm' | 'md' | 'lg';
  /** Overrides the default rows with key-value pairs. */
  details?: (
    props: TimelineChartTooltipProps,
  ) => readonly Readonly<{ key: ReactNode; value: ReactNode }>[];
  /** Overrides the header. Defaults to the row name, or the time for events. */
  header?: (props: TimelineChartTooltipProps) => ReactNode;
  /** Replaces all content between the header and the footer. */
  body?: (props: TimelineChartTooltipProps) => ReactNode;
  /**
   * Content rendered below the rows, such as a link. Interactive content is reachable once the
   * tooltip is pinned.
   */
  footer?: (props: TimelineChartTooltipProps) => ReactNode;
}>;

/** The imperative handle exposed through `ref`. It has the methods of `CartesianChartRef`. */
export type TimelineChartRef = CartesianChartRef;

export type TimelineChartProps = Readonly<{
  /**
   * A ref to the imperative handle, for controlling series visibility and zoom from outside the
   * chart.
   */
  ref?: Ref<TimelineChartRef>;
  /** The data series, in legend and palette order. */
  series: readonly TimelineChartSeries[];
  /** The row order: grouped by series, or all rows by start time. Defaults to `series`. */
  rowOrder?: 'series' | 'start';
  /**
   * The name of the event row, such as "Releases". Set it when the chart has events or thresholds.
   */
  eventsTitle?: string;
  /** The time axis configuration. */
  xAxis?: TimelineChartXAxis;
  /**
   * Formats times in the tooltip and table. Defaults to `xAxis.valueFormatter`, or to the full date
   * and time with seconds.
   */
  timeFormatter?: (value: number) => string;
  /**
   * Formats durations given in milliseconds. Defaults to the two largest units, such as "1 min 30
   * sec".
   */
  durationFormatter?: (duration: number) => string;
  /**
   * The current time, in milliseconds since the Unix epoch, to which open spans extend. It is not
   * advanced automatically; update it to animate open spans. Defaults to the time of the first
   * render.
   */
  now?: number;
  /**
   * The target duration of every row, `after` its start in milliseconds, rendered as a mark in each
   * row. Rows that exceed it are identified in the tooltip and table. `name` defaults to "Target".
   */
  target?: Readonly<{ after: number; name?: string }>;
  /** Overrides the tooltip width and content. */
  tooltip?: TimelineChartTooltip;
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
   * Whether a control for switching between the chart and equivalent data tables is displayed.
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
   * Whether a time range can be selected to zoom in, by dragging or from the keyboard. Only rows
   * within the range are displayed.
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
   * An identifier for the displayed time range, such as `day`. Changing it resets the zoom; changes
   * to `xAxis.min` or `now` alone do not.
   */
  rangeKey?: string;
  /** The header of the name column, such as "Run". */
  rowsTitle?: string;
  /** The header of the duration column, such as "Duration". */
  durationTitle?: string;
  /** The height of each row in pixels. Defaults to 32. */
  rowHeight?: number;
  /** The maximum height of the plot in pixels. Additional rows scroll below the axis. */
  maxChartHeight?: number;
  /**
   * Whether the chart fills the height of its container. The container must have a definite height.
   */
  isFullHeight?: boolean;
  /** The minimum height of the plot in pixels when `isFullHeight` is set. Defaults to 80. */
  chartMinHeight?: number;
  /**
   * The minimum width of the plot in pixels. In a narrower container, the plot scrolls horizontally
   * and the names and durations stay in view.
   */
  chartMinWidth?: number;
  /**
   * Only for server rendering (SSR): the width in pixels at which the server draws the plot. A server
   * has no screen, so it cannot measure the container; without this property the plot is empty in
   * the server's HTML and is drawn once the page is hydrated. Set it to the width the chart most
   * often has. The chart takes its container's width as soon as the browser measures it. An app
   * rendered in the browser alone does not need it. The server draws the plot only if `now` is
   * set and the axis is in UTC, since it knows neither the browser's clock nor its time zone.
   */
  initialWidth?: number;
  /**
   * Error content, such as a `LoadFailure`. It replaces the plot when there is no data, and is
   * rendered above the plot when previously loaded data is available. Falsy values are ignored.
   */
  error?: ReactNode;
  /**
   * Content displayed in place of the plot when no row or event is within the axis, such as text or
   * an `EmptyState`.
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
    | {
        selectionMode?: 'none';
        rowsLabel?: string;
        selectedKeys?: undefined;
        defaultSelectedKeys?: undefined;
        onSelectionChange?: undefined;
        disallowEmptySelection?: undefined;
      }
    | {
        /**
         * Whether rows can be selected. With `single`, pressing a row selects it and the row names
         * are a keyboard-navigable list. With `none`, pressing a row pins its tooltip. Defaults to
         * `none`.
         */
        selectionMode: 'single';
        /**
         * The accessible name of the list of rows, such as "Runs". Required when `selectionMode` is
         * `single`.
         */
        rowsLabel: string;
        /** The `id` of the selected row, in an array (controlled). */
        selectedKeys?: readonly string[];
        /** The `id` of the initially selected row, in an array (uncontrolled). */
        defaultSelectedKeys?: readonly string[];
        /**
         * Called with the `id` of the selected row, or an empty set when the selection is cleared.
         */
        onSelectionChange?: (keys: ReadonlySet<string>) => void;
        /** Whether pressing the selected row again keeps it selected. */
        disallowEmptySelection?: boolean;
      }
  > &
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

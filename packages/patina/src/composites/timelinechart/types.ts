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
  /** Stable among the chart's series; the series' name stands for it when it has none. */
  id?: string;
  /** The series' name, which the legend and the table show. */
  name: string;
  /**
   * Any CSS color; a theme color is named by its variable, such as `var(--patina-clr-chart-3)`.
   * Spans and events without one take the chart palette's next color, eight in all; a threshold
   * without one is the text's quieter color.
   */
  color?: string;
}>;

/** A step within a span, such as a check that passed. */
export type TimelineChartTick = Readonly<{
  /** Milliseconds since 1970. */
  at: number;
  /** What happened; without it, the step is listed by its time alone. */
  name?: string;
}>;

/** One row: something that started and ended, or is still open. */
export type TimelineChartSpan = Readonly<{
  /** Stable among all the chart's rows: what `selectedKeys` names it by. */
  id: string;
  /** The row's name at its start; in full in the tooltip and the table where it is cut short. */
  name: string;
  /** A quieter second part of the name, such as a short number. */
  description?: string;
  /**
   * Milliseconds since 1970. `NaN` when it is not known: the row is listed, with no bar.
   */
  start: number;
  /** Milliseconds since 1970, or `null` while it is open, when it is measured to `now`. */
  end: number | null;
  /** Steps within it, each a mark across the bar. */
  ticks?: readonly TimelineChartTick[];
  /**
   * How it ended, when that matters, such as "Failed" in `error`: a line of the tooltip and a cell
   * of the table, and the color of the bar's end.
   */
  status?: Readonly<{ name: string; tone: 'success' | 'warning' | 'error' }>;
  /**
   * This row's own target, in milliseconds after its start, in place of the chart's `target`;
   * `null` for none. It counts only while the chart has a `target`.
   */
  target?: number | null;
}>;

/** Rows of one kind, such as the runs of one job. */
export type TimelineChartSpanSeries = BaseSeries &
  Readonly<{ type: 'span'; data: readonly TimelineChartSpan[] }>;

/** Something that happened at one time. */
export type TimelineChartEvent = Readonly<{
  /** Milliseconds since 1970. */
  at: number;
  /** What happened, as the tooltip and the table say it. */
  name: string;
  /** Stable among its series' events. */
  id?: string;
}>;

/** Moments, on one row of their own above the spans. */
export type TimelineChartEventSeries = BaseSeries &
  Readonly<{
    type: 'event';
    data: readonly TimelineChartEvent[];
    /** The marks' shape, a diamond unless given. */
    marker?: Readonly<{ symbol?: CartesianChartMarkerSymbol }>;
  }>;

/** A named line down every row at one time, such as a release. */
export type TimelineChartThresholdSeries = BaseSeries &
  Readonly<{ type: 'x-threshold'; value: number; dashStyle?: DashStyle }>;

export type TimelineChartSeries =
  | TimelineChartSpanSeries
  | TimelineChartEventSeries
  | TimelineChartThresholdSeries;

export type TimelineChartXAxis = Readonly<{
  /** The axis' name, over it, such as "Time (UTC)". */
  title?: string;
  /** The app's own end values, which win over the data's. A row outside them is not drawn. */
  min?: number;
  max?: number;
  /** The step between the axis' ticks; round steps for its length unless given. */
  tickInterval?: number;
  /**
   * How a time is written on the axis, and everywhere else unless `timeFormatter` is given. Unless
   * given, a tick is as short as its neighbors allow.
   */
  valueFormatter?: (value: number) => string;
  /** Where the axis sets its ticks and writes its times: in UTC (the default) or `local`. */
  timeZone?: TimeZone;
}>;

/** What a tooltip is about: a bar, one or more steps at one place on it, or events. */
export type TimelineChartTooltipProps = Readonly<{
  stop: 'span' | 'tick' | 'event';
  /** Its time; a span's is its start. */
  at: number;
  /** The row, for a span and its steps. */
  span?: Readonly<{
    series: TimelineChartSpanSeries;
    data: TimelineChartSpan;
    /** In milliseconds, to `now` while it is open; `NaN` without a start. */
    duration: number;
    isOpen: boolean;
    isOverTarget: boolean;
  }>;
  /** The steps at that place, in order. */
  ticks?: readonly (TimelineChartTick & Readonly<{ tickIndex: number }>)[];
  /** The events and thresholds at that place, in order. */
  marks?: readonly (
    | Readonly<{ series: TimelineChartEventSeries; event: TimelineChartEvent }>
    | Readonly<{ series: TimelineChartThresholdSeries }>
  )[];
}>;

export type TimelineChartTooltip = Readonly<{
  /** How wide the tooltip is: `sm`, `md` (the default) or `lg`. */
  width?: 'sm' | 'md' | 'lg';
  /** Its lines, each a name and a value, in place of the chart's own. */
  details?: (
    props: TimelineChartTooltipProps,
  ) => readonly Readonly<{ key: ReactNode; value: ReactNode }>[];
  /** The tooltip's heading; the row's name, or the time of events, unless given. */
  header?: (props: TimelineChartTooltipProps) => ReactNode;
  /** Everything between the heading and the footer. */
  body?: (props: TimelineChartTooltipProps) => ReactNode;
  /** Under it all, such as a link, which is reached once the tooltip is pinned. */
  footer?: (props: TimelineChartTooltipProps) => ReactNode;
}>;

/** What an app can ask of the chart through its `ref`: what it can of a `CartesianChart`. */
export type TimelineChartRef = CartesianChartRef;

export type TimelineChartProps = Readonly<{
  ref?: Ref<TimelineChartRef>;
  /** The series, in the order the legend lists them and the palette colors them. */
  series: readonly TimelineChartSeries[];
  /** The rows' order: by series (the default), or every row by its start. */
  rowOrder?: 'series' | 'start';
  /** The name of the events' row, such as "Releases"; an app with events or thresholds gives one. */
  eventsTitle?: string;
  xAxis?: TimelineChartXAxis;
  /**
   * How a time is written in the tooltip and the table: in full to the second unless given, or as
   * the axis' `valueFormatter` writes it.
   */
  timeFormatter?: (value: number) => string;
  /** How a length of time is written, from milliseconds: "1 min 30 sec" unless given. */
  durationFormatter?: (duration: number) => string;
  /**
   * The time open rows are measured to, in milliseconds since 1970: when the chart first showed
   * unless given. The chart does not advance it; a live page gives a new one.
   */
  now?: number;
  /**
   * How long a row should take at most, in milliseconds: a mark in each row that long after its
   * start, and a row that took longer is said to be over it. `name` is "Target" unless given.
   */
  target?: Readonly<{ after: number; name?: string }>;
  tooltip?: TimelineChartTooltip;
  /** Whether a tooltip follows the pointer and the keys; `true` by default. */
  hasTooltip?: boolean;
  /**
   * Whether the legend names the series under the plot, each a toggle that shows or hides it;
   * `true` by default, and never drawn for one series.
   */
  hasLegend?: boolean;
  /** The legend's visible name, above its items. */
  legendTitle?: string;
  /** Controls at the end of the legend's row, such as a button that exports the data. */
  legendActions?: ReactNode;
  /** Whether a choice of Chart and Table offers the data as tables; `true` by default. */
  hasTableView?: boolean;
  /** Controls in a row at the chart's top, which stand in every state. */
  filter?: CartesianChartFilter;
  /**
   * The series shown, by `id` (or name): every one by default. With it, the chart is controlled,
   * and `onVisibleSeriesChange` says what the legend asks for.
   */
  visibleSeries?: readonly string[];
  onVisibleSeriesChange?: (visibleSeries: string[]) => void;
  /**
   * Whether the reader can zoom into a range of time: by a drag across the plot, or with the Zoom
   * button and then a press, or Enter, at each end. Only the rows in the range are then drawn.
   */
  isZoomable?: boolean;
  /** Whether the Zoom and Reset zoom buttons stand in the legend's row; `true` by default. */
  hasZoomControls?: boolean;
  /** The range the chart is zoomed into, `null` for the full range, when the app holds it. */
  zoomRange?: CartesianChartZoomRange | null;
  onZoomRangeChange?: (zoomRange: CartesianChartZoomRange | null) => void;
  /**
   * What the app calls the range it shows, such as `hour` or `day`. Another one ends the reader's
   * zoom into the last, which a new `xAxis.min` or `now` alone does not.
   */
  rangeKey?: string;
  /** The words over the rows' names and over their durations, such as "Run" and "Took". */
  rowsTitle?: string;
  durationTitle?: string;
  /** Each row's height in pixels, 32 by default. */
  rowHeight?: number;
  /** The plot's greatest height in pixels; more rows scroll under the axis. */
  maxChartHeight?: number;
  /** Whether the chart takes its container's full height, as in a dashboard card. */
  isFullHeight?: boolean;
  /** The least height of the plot when it takes its container's, in pixels: 80 by default. */
  chartMinHeight?: number;
  /**
   * The least width of the plot, in pixels: in a narrower container it scrolls sideways, the names
   * and the durations staying in view.
   */
  chartMinWidth?: number;
  /**
   * A failed read or refresh, such as Patina's `LoadFailure`: in the plot's place while there is
   * nothing to draw; above the drawing, which stays as last read, when there is.
   */
  error?: ReactNode;
  /** In the plot's place when no row and no event is in the axis' range, saying what is empty. */
  emptyState: ReactNode;
  /** A short summary of what the chart shows, which a screen reader reads with its name. */
  'aria-description'?: string;
  /** The layer the chart stands on: `surface` (the default, a card), `canvas` or `overlay`. */
  layer?: Layer;
  /** Layout only, such as a margin. */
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
         * With `single`, a press on a row selects it, for a page that shows the row's details beside
         * the chart: the names are then a list the keyboard moves through. A press on a row with
         * `none` (the default) pins its tooltip instead.
         */
        selectionMode: 'single';
        /** The name of the list of rows, such as "Runs". */
        rowsLabel: string;
        /** The selected row's id, when the app holds it. */
        selectedKeys?: readonly string[];
        defaultSelectedKeys?: readonly string[];
        onSelectionChange?: (keys: ReadonlySet<string>) => void;
        /** Whether a row stays selected when it is pressed again. */
        disallowEmptySelection?: boolean;
      }
  > &
  Readonly<
    | { isPending?: false; pendingText?: undefined }
    | {
        /**
         * Whether the chart's data is being read. With nothing drawn yet it shows `pendingText`;
         * with a drawing, it keeps it, dimmed, until the new data comes.
         */
        isPending: boolean;
        /** The words beside the spinner while the first data is read. */
        pendingText: string;
      }
  >;

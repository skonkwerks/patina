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
   * Stable among the chart's series; the series' name stands for it when it has none. A lane that
   * another series names needs one, since a name may be translated.
   */
  id?: string;
  /** The series' name, which the legend, the tooltip and the table show. */
  name: string;
  /**
   * Any CSS color; a theme color is named by its variable, such as `var(--patina-clr-chart-3)`. A
   * lane without one takes the chart palette's next color, eight in all; a flow without one is the
   * text's color; an interval or a marker without one takes its lane's.
   */
  color?: string;
}>;

/** A value that holds from `x` until the next one's `x`. */
export type LaneChartStep = Readonly<{ x: number; y: number }>;

/** One row of the plot: one level, as it changed over time. */
export type LaneChartLaneSeries = BaseSeries &
  Readonly<{
    type: 'lane';
    /**
     * The lane's value from each `x` until the next point's, in order: it is drawn as steps, never
     * as a slope. `null` is unknown from there on: no fill, and written as `Messages`' "No data".
     * Before the first point the value is unknown too. Of several points at one `x`, the last
     * holds. The last value runs to `now`, or to the axis' end.
     */
    data: readonly Readonly<{ x: number; y: number | null }>[];
    /** A second line under the name beside the lane, such as a street address. */
    description?: ReactNode;
    /**
     * The value that fills this lane, when it is not the shared `yAxis.max`: a number, or steps when
     * it changes over time.
     */
    max?: number | readonly LaneChartStep[];
    /** How solid the fill is, from 0 (clear) to 1: 0.3 unless given. */
    fillOpacity?: number;
  }>;

/** Amounts that moved from one lane to another, each at one time. */
export type LaneChartFlowSeries = BaseSeries &
  Readonly<{
    type: 'flow';
    data: readonly Readonly<{
      x: number;
      /** The lanes it left and reached, by `id`. */
      from: string;
      to: string;
      amount: number;
      id?: string;
      /** Words beside the arrow, where there is room; the amount is in the tooltip without them. */
      label?: string;
    }>[];
  }>;

/** Stretches of time on one lane, such as a reservation, or across them all, such as a holiday. */
export type LaneChartIntervalSeries = BaseSeries &
  Readonly<{
    type: 'interval';
    /** The lane it is drawn on, by `id`; across every lane without one. */
    lane?: string;
    data: readonly Readonly<{
      start: number;
      /** Where it ends, not included; still open without one. */
      end?: number;
      id?: string;
      label?: string;
    }>[];
    /** `Dash` unless given. */
    dashStyle?: DashStyle;
  }>;

/** Moments on one lane, or on the whole chart. */
export type LaneChartMarkerSeries = BaseSeries &
  Readonly<{
    type: 'marker';
    /** The lane it is drawn on, by `id`; a line across every lane without one. */
    lane?: string;
    data: readonly Readonly<{ x: number; id?: string; label?: string }>[];
    /** The marks' shape, a circle unless given. */
    marker?: Readonly<{ symbol?: CartesianChartMarkerSymbol }>;
  }>;

export type LaneChartSeries =
  | LaneChartLaneSeries
  | LaneChartFlowSeries
  | LaneChartIntervalSeries
  | LaneChartMarkerSeries;

export type LaneChartXAxis = Readonly<{
  /** `linear` (the default), or `datetime`: milliseconds since 1970. */
  type?: 'linear' | 'datetime';
  /** The axis' name, under it, such as "Time (UTC)". */
  title?: string;
  /** The app's own end values, which win over the data's. */
  min?: number;
  max?: number;
  /** The step between the axis' ticks; round steps for its length unless given. */
  tickInterval?: number;
  /**
   * How a time is written everywhere: the ticks, the cursor, the tooltip and the table. Unless
   * given, a tick is as short as its neighbors allow, and a time elsewhere is in full, with seconds
   * or milliseconds where two times in view need them to be told apart.
   */
  valueFormatter?: (value: number) => string;
  /** Where a time axis sets its ticks and writes its times: in UTC (the default) or `local`. */
  timeZone?: TimeZone;
}>;

export type LaneChartYAxis = Readonly<{
  /** What a value is, such as "Bikes", said with a lane's name in the tooltip and the table. */
  title?: string;
  /** The value at every lane's foot: 0 unless given. */
  min?: number;
  /**
   * The value that fills a lane, such as the total there is: a number, or steps when it changes
   * over time. The greatest one in view sets the scale, so a value has one height across the view.
   * The largest value in view, and at least 1, unless given.
   */
  max?: number | readonly LaneChartStep[];
  /** How a value is written; the locale's number format unless given. */
  valueFormatter?: (value: number) => string;
}>;

/** A lane's value at a time. */
export type LaneChartTooltipItem = Readonly<{
  x: number;
  y: number | null;
  /** The value that fills the lane then, if it was given one. */
  max: number | undefined;
  series: LaneChartLaneSeries;
}>;

/** An amount that moved at a time; its lanes, hidden ones included. */
export type LaneChartFlowItem = Readonly<{
  x: number;
  from: LaneChartLaneSeries;
  to: LaneChartLaneSeries;
  amount: number;
  id?: string | undefined;
  label?: string | undefined;
  series: LaneChartFlowSeries;
}>;

export type LaneChartIntervalItem = Readonly<{
  start: number;
  end: number | undefined;
  id?: string | undefined;
  label?: string | undefined;
  lane: LaneChartLaneSeries | undefined;
  series: LaneChartIntervalSeries;
}>;

export type LaneChartMarkerItem = Readonly<{
  x: number;
  id?: string | undefined;
  label?: string | undefined;
  lane: LaneChartLaneSeries | undefined;
  series: LaneChartMarkerSeries;
}>;

/** Everything the chart shows at a time, as the tooltip's functions receive it. */
export type LaneChartTooltipAt = Readonly<{
  x: number;
  /** The visible lanes. */
  items: readonly LaneChartTooltipItem[];
  /** The flows and markers at exactly `x`. */
  flows: readonly LaneChartFlowItem[];
  markers: readonly LaneChartMarkerItem[];
  /** The intervals open at `x`, and those that end there. */
  intervals: readonly LaneChartIntervalItem[];
}>;

export type LaneChartTooltip = Readonly<{
  /** How wide the tooltip is: `sm`, `md` (the default) or `lg`. */
  width?: 'sm' | 'md' | 'lg';
  /** Over the plot beside the time (`middle`, the default), or past its foot (`outside`). */
  placement?: 'middle' | 'outside';
  /** One lane's row, such as its value with its parts under it (`subItems`). */
  point?: (
    props: Readonly<{ item: LaneChartTooltipItem }>,
  ) => CartesianChartTooltipPoint;
  /** The tooltip's heading; the time in full unless given. */
  header?: (at: LaneChartTooltipAt) => ReactNode;
  /** Everything between the heading and the footer. */
  body?: (at: LaneChartTooltipAt) => ReactNode;
  /** Under it all, such as a link to the records at that time, reached once it is pinned. */
  footer?: (at: LaneChartTooltipAt) => ReactNode;
}>;

/** What an app can ask of the chart through its `ref`: what it can of a `CartesianChart`, and the cursor. */
export type LaneChartRef = CartesianChartRef &
  Readonly<{
    /**
     * Sets the cursor, such as from a "Now" button; `null` clears it. A controlled chart asks for it
     * through `onCursorChange`.
     */
    setCursor: (cursor: number | null) => void;
  }>;

export type LaneChartProps = Readonly<{
  ref?: Ref<LaneChartRef>;
  /** The series, in the order the legend lists them; the lanes stand from the top in it. */
  series: readonly LaneChartSeries[];
  xAxis?: LaneChartXAxis;
  yAxis?: LaneChartYAxis;
  /**
   * The present time, marked in the plot. The last values and the open intervals stop there, and
   * what is after it is not drawn.
   */
  now?: number;
  /**
   * The time chosen, `null` for none. With it, the cursor is controlled: a press or a key asks for
   * a time through `onCursorChange`, and nothing moves until the app gives it back.
   */
  cursor?: number | null;
  /** The time chosen at first, when the chart holds it, such as the latest event's. */
  defaultCursor?: number;
  /** Called when a time is chosen: by a press, a key, a row of the table, or the `ref`. */
  onCursorChange?: (cursor: number | null) => void;
  tooltip?: LaneChartTooltip;
  /** Whether the tooltip follows the pointer and the keys, and can be pinned; `true` by default. */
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
  /**
   * Whether a choice of Chart and Table offers the data as a table in the drawing's place: a row
   * for each time something changed. `true` by default.
   */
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
   * button and then a press, or Enter, at each end. The table shows the same range.
   */
  isZoomable?: boolean;
  /** Whether the Zoom and Reset zoom buttons stand in the legend's row; `true` by default. */
  hasZoomControls?: boolean;
  /** The range the chart is zoomed into, `null` for the full range, when the app holds it. */
  zoomRange?: CartesianChartZoomRange | null;
  onZoomRangeChange?: (zoomRange: CartesianChartZoomRange | null) => void;
  /**
   * Each lane's height in pixels, 64 by default. A chart with a `chartHeight` or `isFullHeight`
   * shares that height among its lanes instead. No lane is lower than 24.
   */
  laneHeight?: number;
  /** The plot's height in pixels, without the axis and the legend; from `laneHeight` unless given. */
  chartHeight?: number;
  /** Whether the chart takes its container's full height, as in a dashboard card. */
  isFullHeight?: boolean;
  /** The least height of the plot when it takes its container's, in pixels: 80 by default. */
  chartMinHeight?: number;
  /**
   * The least width of the plot, in pixels: in a narrower container it scrolls sideways, the lanes'
   * names staying in view.
   */
  chartMinWidth?: number;
  /**
   * A failed read or refresh, such as Patina's `LoadFailure`: in the plot's place while there is
   * nothing to draw; above the drawing, which stays as last read, when there is.
   */
  error?: ReactNode;
  /**
   * In the plot's place when no lane has a value, saying what is empty. Lanes whose values are all
   * 0 are not empty.
   */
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

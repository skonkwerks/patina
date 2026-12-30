import type { ReactNode, Ref } from 'react';

import type { Layer } from '../../internal/layer.js';

/** One segment of the whole. */
export type PieChartSegment = Readonly<{
  /** The segment's name, such as "Delivered". */
  name: string;
  /**
   * How much of the whole it is. `0` and `null` draw no slice: `0` is written as a value, and
   * `null` as `Messages`' "No data".
   */
  y: number | null;
  /** What `visibleSegments` names it by; its `name` unless given. */
  id?: string;
  /**
   * Any CSS color; a theme color is named by its variable, such as `var(--patina-clr-success)`.
   * Segments without one take the theme's chart palette in order, eight colors in all. Color every
   * segment of a chart, or none.
   */
  color?: string;
}>;

/** A chart's one series: its segments, drawn as a pie or, with an inner area, a donut. */
export type PieChartSeries = Readonly<{
  type: 'pie' | 'donut';
  /** What the segments are parts of, read with the chart's name. */
  name: string;
  /** The segments, clockwise from the top in this order. */
  data: readonly PieChartSegment[];
  /** Accepted, so a series written for Cloudscape's `PieChart` fits; not used. */
  id?: string;
  /** Accepted, so a series written for Cloudscape's `PieChart` fits; not used. */
  color?: string;
}>;

/** A segment as the chart's functions are given it. */
export type PieChartSegmentProps = Readonly<{
  segmentId?: string;
  segmentName: string;
  segmentValue: number;
  /** The sum of the segments shown. */
  totalValue: number;
}>;

/** A line of the tooltip: what it is, and its value. */
export type PieChartTooltipDetail = Readonly<{
  key: ReactNode;
  value: ReactNode;
}>;

export type PieChartTooltip = Readonly<{
  /** How wide the tooltip is: `sm`, `md` (the default) or `lg`. */
  width?: 'sm' | 'md' | 'lg';
  /** Its lines, in place of the segment's value and percentage. */
  details?: (props: PieChartSegmentProps) => readonly PieChartTooltipDetail[];
  /** Its heading, in place of the segment's color mark and name. */
  header?: (props: PieChartSegmentProps) => ReactNode;
  /** Everything between its heading and its footer, in place of its lines. */
  body?: (props: PieChartSegmentProps) => ReactNode;
  /**
   * Under its lines, such as a link to the records behind the segment, which is reached once the
   * tooltip is pinned.
   */
  footer?: (props: PieChartSegmentProps) => ReactNode;
}>;

/** The chart's name, which a screen reader announces: its own words, or its card's heading. */
export type PieChartNameProps =
  | {
      /** The name itself, such as "How orders end"; it should match the card's heading. */
      'aria-label': string;
      'aria-labelledby'?: undefined;
    }
  | {
      'aria-label'?: undefined;
      /** The id of the chart's visible heading, such as its card's. */
      'aria-labelledby': string;
    };

export type PieChartFilter = Readonly<{
  /** The app's controls, such as a `TimeRangePicker`. */
  additionalFilters?: ReactNode;
  /** Where they stand: at the row's `end` (the default), or from its `start`. */
  align?: 'start' | 'end';
}>;

/** What an app can ask of the chart through its `ref`. */
export type PieChartRef = Readonly<{
  /**
   * Shows these segments, by `id` (or name), and hides the rest. A controlled chart asks for them
   * through `onVisibleSegmentsChange`.
   */
  setVisibleSegments: (visibleSegments: readonly string[]) => void;
  /** Shows every segment, such as from a button in `noMatchState`. */
  showAllSegments: () => void;
}>;

export type PieChartProps = Readonly<{
  ref?: Ref<PieChartRef>;
  /** The series, or `null` before there is one. */
  series: PieChartSeries | null;
  /**
   * The figure in a donut's middle, such as "144". The chart never changes it: an app whose figure
   * follows the segments shown holds `visibleSegments` and writes it from them.
   */
  innerAreaTitle?: string;
  /** The line under that figure, such as "orders ended". */
  innerAreaDescription?: string;
  /** The label beside a slice: the segment's name unless given; `''` leaves it to the legend. */
  segmentTitle?: (props: PieChartSegmentProps) => string;
  /** The line under that label, such as "119, 83%". */
  segmentDescription?: (props: PieChartSegmentProps) => string;
  /** How a value is written everywhere: the locale's number format unless given. */
  formatValue?: (value: number) => string;
  /** Whether a segment shows its details under the pointer and the focus; `true` by default. */
  hasTooltip?: boolean;
  tooltip?: PieChartTooltip;
  /**
   * Whether the legend names every segment under the chart, with its value and percentage, each a
   * toggle that shows or hides it; `true` by default. Without it, the segments with no label beside
   * their slice are still named there, so none is told by its color alone.
   */
  hasLegend?: boolean;
  /** The legend's visible name, above its items. */
  legendTitle?: string;
  /** Controls at the end of the legend's row, such as a button that exports the data. */
  legendActions?: ReactNode;
  /**
   * The segments shown, by `id` (or name): every one by default. With it, the chart is controlled,
   * and `onVisibleSegmentsChange` says what the legend asks for.
   */
  visibleSegments?: readonly string[];
  onVisibleSegmentsChange?: (visibleSegments: string[]) => void;
  /** Controls in a row at the chart's top, which stand in every state. */
  filter?: PieChartFilter;
  /** The plot's height in pixels, without the legend: 240 by default. */
  chartHeight?: number;
  /** Whether the chart takes its container's full height, as in a dashboard card. */
  isFullHeight?: boolean;
  /** The least height of the plot when it takes its container's, in pixels: 80 by default. */
  chartMinHeight?: number;
  /** The least width of the plot, in pixels: in a narrower container it scrolls sideways. */
  chartMinWidth?: number;
  /**
   * A failed read or refresh, such as Patina's `LoadFailure`: in the plot's place while there is
   * nothing to draw; above the drawing, which stays as last read, when there is. A falsy value is
   * no failure.
   */
  error?: ReactNode;
  /**
   * In the plot's place when every segment is `0` or `null`, saying what is empty, such as "No
   * orders ended in this range".
   */
  emptyState: ReactNode;
  /** In the plot's place while the reader has hidden every segment that has a slice. */
  noMatchState?: ReactNode;
  /**
   * Whether a choice of Chart and Table at the end of the legend's row offers the segments as a
   * table, in the drawing's place; `true` by default.
   */
  hasTableView?: boolean;
  /**
   * A short summary of what the chart shows, such as "119 of 144 orders were delivered", which a
   * screen reader reads with its name.
   */
  'aria-description'?: string;
  /** The layer the chart stands on: `surface` (the default, a card), `canvas` or `overlay`. */
  layer?: Layer;
  /** Layout only, such as a margin. */
  className?: string;
}> &
  Readonly<PieChartNameProps> &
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

import type { ReactNode, Ref } from 'react';

import type { Layer } from '../../internal/layer.js';

/** A single data point of the series. */
export type PieChartSegment = Readonly<{
  /** The display name, used in the label, legend, tooltip and table. */
  name: string;
  /**
   * The numeric value. `0` and `null` render no slice but remain in the legend and table, where
   * `null` displays `messages.pieChart.noValueText`.
   */
  y: number | null;
  /** A unique identifier, referenced by `visibleSegments`. Defaults to `name`. */
  id?: string;
  /**
   * A CSS color, such as `var(--patina-clr-success)`. Defaults to the next of the eight colors in
   * the theme's chart palette. Set it on every segment or on none: a custom color is not checked
   * for contrast against adjacent palette colors.
   */
  color?: string;
}>;

/** The data series rendered by the chart. */
export type PieChartSeries = Readonly<{
  /**
   * The chart variant. `donut` renders a ring and supports `innerAreaTitle` and
   * `innerAreaDescription`.
   */
  type: 'pie' | 'donut';
  /**
   * The name of the measure, such as "Orders". Exposed to assistive technology as part of the
   * accessible description.
   */
  name: string;
  /** The segments, rendered clockwise from 12 o'clock in array order. */
  data: readonly PieChartSegment[];
  /** Ignored. Accepted for compatibility with Cloudscape's `PieChart` series. */
  id?: string;
  /** Ignored. Accepted for compatibility with Cloudscape's `PieChart` series. */
  color?: string;
}>;

/** The argument passed to the label and tooltip render functions. */
export type PieChartSegmentProps = Readonly<{
  /** The `id` of the segment, if one was provided. */
  segmentId?: string;
  /** The `name` of the segment. */
  segmentName: string;
  /** The `y` value of the segment. */
  segmentValue: number;
  /** The sum of all visible segments. */
  totalValue: number;
}>;

/** A key-value row in the tooltip. */
export type PieChartTooltipDetail = Readonly<{
  /** The row label, such as "Orders". */
  key: ReactNode;
  /** The row value, aligned to the end of the row. */
  value: ReactNode;
}>;

/** Tooltip size and content overrides. */
export type PieChartTooltip = Readonly<{
  /** The tooltip width. Defaults to `md`. */
  width?: 'sm' | 'md' | 'lg';
  /** Returns the key-value rows. Replaces the default value and percentage rows. */
  details?: (props: PieChartSegmentProps) => readonly PieChartTooltipDetail[];
  /** Returns the header content. Replaces the default color marker and segment name. */
  header?: (props: PieChartSegmentProps) => ReactNode;
  /** Returns the content between the header and footer. Takes precedence over `details`. */
  body?: (props: PieChartSegmentProps) => ReactNode;
  /**
   * Returns content rendered below the body, such as a link. Interactive content is reachable only
   * while the tooltip is pinned.
   */
  footer?: (props: PieChartSegmentProps) => ReactNode;
}>;

/** The accessible name of the chart. Exactly one of the two properties is required. */
export type PieChartNameProps =
  | {
      /** The accessible name of the chart. Required unless `aria-labelledby` is set. */
      'aria-label': string;
      'aria-labelledby'?: undefined;
    }
  | {
      'aria-label'?: undefined;
      /** The `id` of the element that labels the chart, such as a card heading. Required unless `aria-label` is set. */
      'aria-labelledby': string;
    };

/** The filter row rendered above the plot. */
export type PieChartFilter = Readonly<{
  /** The filter controls, such as a `TimeRangePicker` or `Select`. */
  additionalFilters?: ReactNode;
  /** The horizontal alignment of the controls. Defaults to `end`. */
  align?: 'start' | 'end';
}>;

/** The imperative handle exposed through `ref`. */
export type PieChartRef = Readonly<{
  /**
   * Shows only the segments with the given `id`s. In controlled mode, it calls
   * `onVisibleSegmentsChange` and leaves the state to the caller.
   */
  setVisibleSegments: (visibleSegments: readonly string[]) => void;
  /**
   * Shows every segment. In controlled mode, it calls `onVisibleSegmentsChange` with every `id`.
   */
  showAllSegments: () => void;
}>;

export type PieChartProps = Readonly<{
  /** A ref to the imperative handle, for controlling segment visibility from outside the chart. */
  ref?: Ref<PieChartRef>;
  /** The data series. Pass `null` while no data is available. */
  series: PieChartSeries | null;
  /**
   * The primary text in the center of a donut, such as a total. Static: it is not recalculated when
   * segments are hidden. Ignored when `series.type` is `pie`.
   */
  innerAreaTitle?: string;
  /** The secondary text below `innerAreaTitle`. Ignored when `series.type` is `pie`. */
  innerAreaDescription?: string;
  /**
   * Returns the label rendered beside a slice. Return an empty string to omit it. Defaults to the
   * segment `name`.
   */
  segmentTitle?: (props: PieChartSegmentProps) => string;
  /** Returns a second line rendered below the label. Omitted unless provided. */
  segmentDescription?: (props: PieChartSegmentProps) => string;
  /**
   * Formats values in the legend, tooltip and table. Percentages are not affected. Defaults to
   * `Intl.NumberFormat` in the current locale.
   */
  formatValue?: (value: number) => string;
  /** Whether a tooltip is displayed on hover and keyboard focus. Defaults to `true`. */
  hasTooltip?: boolean;
  /** Overrides the tooltip width and content. */
  tooltip?: PieChartTooltip;
  /**
   * Whether the legend is displayed. Each legend item toggles the visibility of its segment. When
   * `false`, a segment whose label does not fit beside its slice is still listed. Defaults to
   * `true`.
   */
  hasLegend?: boolean;
  /** The visible title of the legend. */
  legendTitle?: string;
  /** Actions rendered at the end of the legend row, such as an export button. */
  legendActions?: ReactNode;
  /**
   * The `id`s of the visible segments. Setting it makes visibility controlled; update it in
   * `onVisibleSegmentsChange`. Defaults to all segments.
   */
  visibleSegments?: readonly string[];
  /**
   * Called with the `id`s of the visible segments when visibility changes through the legend or the
   * `ref`.
   */
  onVisibleSegmentsChange?: (visibleSegments: string[]) => void;
  /** The filter row above the plot. It remains visible in the loading, empty and error states. */
  filter?: PieChartFilter;
  /**
   * The height of the plot in pixels, excluding the filter row and legend. Ignored when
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
   * The minimum width of the plot in pixels. In a narrower container, the plot scrolls
   * horizontally.
   */
  chartMinWidth?: number;
  /**
   * Only for server rendering (SSR): the width in pixels at which the server draws the plot. A server
   * has no screen, so it cannot measure the container; without this property the plot is empty in
   * the server's HTML and is drawn once the page is hydrated. Set it to the width the chart most
   * often has. The chart takes its container's width as soon as the browser measures it. An app
   * rendered in the browser alone does not need it.
   */
  initialWidth?: number;
  /**
   * Error content, such as a `LoadFailure`. It replaces the plot when there is no data, and is
   * rendered above the plot when previously loaded data is available. Falsy values are ignored.
   */
  error?: ReactNode;
  /** Content displayed in place of the plot when no segment has a value greater than zero. */
  emptyState: ReactNode;
  /**
   * Content displayed in place of the plot when every segment with a value is hidden. Defaults to
   * `messages.pieChart.allHiddenText`.
   */
  noMatchState?: ReactNode;
  /**
   * Whether a control for switching between the chart and an equivalent data table is displayed.
   * Defaults to `true`.
   */
  hasTableView?: boolean;
  /** A summary of the data for assistive technology, such as "119 of 144 orders were delivered". */
  'aria-description'?: string;
  /**
   * The surface the chart is rendered on, which determines its text and separator colors. Defaults
   * to `surface`.
   */
  layer?: Layer;
  /** Additional class names for layout, such as margins. */
  className?: string;
}> &
  Readonly<PieChartNameProps> &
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

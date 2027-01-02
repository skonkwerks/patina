import type { ReactNode } from 'react';

import type { Layer } from '../../internal/layer.js';

/** The value of one cell. */
export type HeatmapChartCell = Readonly<{
  /** The column, as one of the categories of the x-axis. */
  x: string;
  /** The row, as one of the categories of the y-axis. */
  y: string;
  /** The value, which sets the color. `null` is displayed as missing data, unlike `0`. */
  value: number | null;
}>;

/** The data series rendered by the chart. */
export type HeatmapChartSeries = Readonly<{
  /** The name of the measure, such as "Orders", displayed in the tooltip and above the legend. */
  name: string;
  /**
   * The cells, in any order. A combination of row and column that is left out is displayed as
   * missing data.
   */
  data: readonly HeatmapChartCell[];
}>;

/** The configuration of the columns or the rows. */
export type HeatmapChartAxis = Readonly<{
  /** The visible title of the axis, also used as a column heading in the table view. */
  title?: string;
  /**
   * The categories in display order: from the start for columns, and from the top for rows. Defaults
   * to the categories in the data, in order of appearance.
   */
  categories?: readonly string[];
  /** Formats a category for display, such as a date key as a weekday. Defaults to the category. */
  valueFormatter?: (category: string) => string;
}>;

/** How values are mapped to colors. */
export type HeatmapChartColorScale = Readonly<{
  /**
   * The value with the lowest color. Lower values have the same color. Set `min` and `max` to compare
   * charts with each other. It has no effect with `thresholds`. Defaults to the lowest value in the
   * data.
   */
  min?: number;
  /**
   * The value with the highest color. Higher values have the same color. It has no effect with
   * `thresholds`. Defaults to the highest value in the data.
   */
  max?: number;
  /**
   * The neutral value, such as `0` for a change or a target. Values above and below it have different
   * colors, whose strength increases with the distance from it. Without it, one color
   * is used, or the list in `colors`.
   */
  midpoint?: number;
  /**
   * The boundaries between color steps, in ascending order. `[10, 50]` has three steps: below 10, from
   * 10 to below 50, and 50 and above. Without it, the color is continuous.
   */
  thresholds?: readonly number[];
  /**
   * The CSS colors from the lowest value to the highest, in place of `highColor` and `lowColor`. With
   * `thresholds`, one for each step, which is one more than there are thresholds. Without them, the
   * colors blend into each other at equal distances, and a `midpoint` has the middle of the list.
   * Another number of colors than steps is blended to fit, and steps with a list of colors take no
   * account of the `midpoint`.
   */
  colors?: readonly string[];
  /**
   * The CSS color of high values, such as `var(--patina-clr-chart-6)`. Defaults to the first color of
   * the theme's chart palette.
   */
  highColor?: string;
  /**
   * The CSS color of values below the `midpoint`. Defaults to the second color of the theme's chart
   * palette.
   */
  lowColor?: string;
}>;

/** Tooltip size and content overrides. */
export type HeatmapChartTooltip = Readonly<{
  /** The tooltip width. Defaults to `sm`. */
  width?: 'sm' | 'md' | 'lg';
  /** Returns the header content. Replaces the default row and column names. */
  header?: (cell: HeatmapChartCell) => ReactNode;
  /** Returns the content below the header. Replaces the default series name and value. */
  body?: (cell: HeatmapChartCell) => ReactNode;
  /**
   * Returns content rendered below the body, such as a link. Interactive content is reachable only
   * while the tooltip is pinned.
   */
  footer?: (cell: HeatmapChartCell) => ReactNode;
}>;

/** The filter row rendered above the plot. */
export type HeatmapChartFilter = Readonly<{
  /** The filter controls, such as a `TimeRangePicker` or `Select`. */
  additionalFilters?: ReactNode;
  /** The horizontal alignment of the controls. Defaults to `end`. */
  align?: 'start' | 'end';
}>;

/** The accessible name of the chart. Exactly one of the two properties is required. */
export type HeatmapChartNameProps =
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

export type HeatmapChartProps = Readonly<{
  /** The data series. Pass `null` while no data is available. */
  series: HeatmapChartSeries | null;
  /** The columns: their title, order and formatting. */
  xAxis?: HeatmapChartAxis;
  /** The rows: their title, order and formatting. */
  yAxis?: HeatmapChartAxis;
  /** How values are mapped to colors. Defaults to one color, from the lowest to the highest value. */
  colorScale?: HeatmapChartColorScale;
  /**
   * Formats values in the cells, tooltip, legend and table. Defaults to `Intl.NumberFormat` in the
   * current locale.
   */
  formatValue?: (value: number) => string;
  /**
   * Whether each cell displays its value. The values are omitted while the cells are too small for
   * them. Defaults to `false`.
   */
  hasCellValues?: boolean;
  /**
   * Called when a cell is pressed, or with `Enter` or `Space`. The press then does not pin the
   * tooltip.
   */
  onCellPress?: (cell: HeatmapChartCell) => void;
  /** Whether a tooltip is displayed on hover and keyboard focus. Defaults to `true`. */
  hasTooltip?: boolean;
  /** Overrides the tooltip width and content. */
  tooltip?: HeatmapChartTooltip;
  /** Whether the color legend is displayed. Defaults to `true`. */
  hasLegend?: boolean;
  /** The visible title of the legend. Defaults to the `name` of the series. */
  legendTitle?: string;
  /** Actions rendered at the end of the legend row, such as an export button. */
  legendActions?: ReactNode;
  /** The filter row above the plot. It remains visible in the loading, empty and error states. */
  filter?: HeatmapChartFilter;
  /**
   * Whether a control for switching between the chart and an equivalent data table is displayed.
   * Defaults to `true`.
   */
  hasTableView?: boolean;
  /**
   * The height of the cells together in pixels, excluding the column names, filter row and legend.
   * Ignored when `isFullHeight` is set. Defaults to 32 for each row.
   */
  chartHeight?: number;
  /**
   * Whether the chart fills the height of its container. The container must have a definite height.
   */
  isFullHeight?: boolean;
  /**
   * The minimum height of the plot in pixels when `isFullHeight` is set. A row is at least 16 pixels
   * high, so a chart with many rows is taller, and scrolls in its container. Defaults to 80.
   */
  chartMinHeight?: number;
  /**
   * The minimum width of the cells together in pixels. In a narrower container, the cells scroll
   * horizontally beside the row names. Defaults to 24 for each column.
   */
  chartMinWidth?: number;
  /**
   * Only for server rendering (SSR): the width in pixels at which the server draws the plot. A server
   * has no screen, so it cannot measure the container; without this property the plot is empty in
   * the server's HTML and is drawn once the page is hydrated. An app rendered in the browser alone
   * does not need it.
   */
  initialWidth?: number;
  /**
   * Error content, such as a `LoadFailure`. It replaces the plot when there is no data, and is
   * rendered above the plot when previously loaded data is available. Falsy values are ignored.
   */
  error?: ReactNode;
  /** Content displayed in place of the plot when no cell has a value. */
  emptyState: ReactNode;
  /** A summary of the data for assistive technology, such as "Most orders arrive on weekday mornings". */
  'aria-description'?: string;
  /**
   * The surface the chart is rendered on, which determines its text and cell colors. Defaults to
   * `surface`.
   */
  layer?: Layer;
  /** Additional class names for layout, such as margins. */
  className?: string;
}> &
  Readonly<HeatmapChartNameProps> &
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

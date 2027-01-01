import type { ComponentDoc } from './types.js';

export const cartesianChartDoc: ComponentDoc = {
  name: 'CartesianChart',
  slug: 'cartesianchart',
  title: 'Cartesian chart',
  summary:
    'Displays one or more data series on an x-axis and a y-axis: lines, areas, columns, bars, ranges, scatter points and bubbles, with an interactive legend, tooltip, zoom and table view.',
  group: '/components/dashboard',
  source: 'composites/cartesianchart',
  uses: [
    'Data has two dimensions: a value for each point in time, number or category.',
    'Several series are compared on the same axes.',
  ],
  alternatives: [
    {
      need: 'Proportions of a single total',
      use: '`PieChart` or `SegmentedBar`',
    },
    { need: 'An inline trend without axes', use: '`Sparkline`' },
    { need: 'Levels of several entities over time', use: '`LaneChart`' },
    { need: 'Tasks with a start and an end', use: '`TimelineChart`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`series`, `emptyState` and an accessible name are required. Series of different types can be combined: here columns, a line and a threshold share one plot.',
      file: 'basic',
    },
    {
      title: 'Axes and value formatting',
      text: '`type` sets the scale of each axis. `valueFormatter` formats tick labels and tooltip values; `min`, `max` and `tickInterval` override the calculated bounds and ticks. A `logarithmic` axis suits values that span several orders of magnitude.',
      file: 'axes',
    },
    {
      title: 'Time axis and thresholds',
      text: 'On a `datetime` axis, x values are milliseconds since the Unix epoch. `timeZone` sets the time zone of ticks and labels. An `x-threshold` marks a point in time, and a `y-threshold` a value.',
      file: 'time',
    },
    {
      title: 'Zoom',
      text: 'With `isZoomable`, a range is selected by dragging across the plot, or with the Zoom button and two presses. Set `zoomRange` and `onZoomRangeChange` to control it, for example to synchronize several charts or load more detailed data.',
      file: 'zoom',
    },
    {
      title: 'Custom tooltip',
      text: "`tooltip.point` overrides the content of each series row, and `tooltip.footer` adds content below them. With `placement: 'outside'`, the tooltip does not cover the data.",
      file: 'tooltip',
    },
    {
      title: 'Controlled series visibility',
      text: 'Set `visibleSeries` and `onVisibleSeriesChange` to control which series are visible, such as to hide some by default or persist the selection.',
      file: 'visibility',
    },
    {
      title: 'Filters',
      text: '`filter.additionalFilters` renders controls above the plot. With a `TimeRangePicker`, pass the result of `timeRangeBounds` to `xAxis.min` and `xAxis.max`, so that the axis spans the selected range even where data is missing. `filter.seriesFilter` adds a searchable series selection.',
      file: 'filter',
    },
    {
      title: 'Loading, empty and error states',
      text: 'The plot keeps its dimensions in every state. During the initial load, `pendingText` is displayed with a spinner; during a refresh, the current data remains visible and is dimmed. `error` replaces the plot when there is no data, and is rendered above it otherwise.',
      file: 'states',
    },
    {
      title: 'Sizing and horizontal scrolling',
      text: '`chartHeight` sets a fixed plot height, and `isFullHeight` fills the container instead. `chartMinWidth` enables horizontal scrolling in containers narrower than the given width; the vertical axis stays in view. `initialWidth` is for server rendering (SSR) only: the server cannot measure the container, so the plot is empty in its HTML unless a width is given.',
      file: 'size',
    },
  ],
  interactions: [
    {
      title: 'Pointer and touch',
      rows: [
        {
          input: 'Hover the plot',
          result:
            'Moves the crosshair to the nearest x value and displays the tooltip.',
        },
        {
          input: 'Press the plot',
          result:
            'Pins the tooltip open and makes its content interactive. In zoom mode, sets a bound of the range.',
        },
        {
          input: 'Drag across the plot',
          result: 'Selects a range to zoom in. Requires `isZoomable`.',
        },
        {
          input: 'Hover a legend item',
          result: 'Highlights the corresponding series.',
        },
        {
          input: 'Press a legend item',
          result: 'Toggles the visibility of the series.',
        },
      ],
    },
    {
      title: 'Keyboard',
      rows: [
        {
          input: '`Tab`',
          result:
            'Moves focus to the plot and the crosshair to the last x value.',
        },
        {
          input: '`ArrowRight`, `ArrowLeft`',
          result:
            'Moves the crosshair to the next or previous x value. Does not wrap. With `isInverted`, use `ArrowDown` and `ArrowUp`.',
        },
        {
          input: '`Home`, `End`',
          result: 'Moves the crosshair to the first or last x value.',
        },
        {
          input: '`PageUp`, `PageDown`',
          result:
            'Moves the crosshair back or forward by a tenth of the x values.',
        },
        {
          input: '`Enter`, `Space`',
          result:
            'Pins the tooltip and moves focus into it. In zoom mode, sets a bound of the range.',
        },
        {
          input: '`Escape`',
          result:
            'Closes the pinned tooltip, exits zoom mode, or hides the crosshair.',
        },
      ],
    },
  ],
  accessibility: [
    'An accessible name is required. Use `aria-labelledby` to reference a visible heading, or `aria-label` when there is none. Use `aria-description` to summarize the data.',
    'The plot is a single tab stop. As the crosshair moves, the values of all visible series are announced through a live region.',
    'Series are identified by the legend and tooltip. In addition to color, use `dashStyle` for lines and `marker.symbol` for scatter series to distinguish them.',
    'The table view exposes the same data as text. Keep `hasTableView` enabled unless an equivalent table is available elsewhere on the page.',
    'In right-to-left locales, time and values run from right to left, and `ArrowLeft` and `ArrowRight` are reversed.',
  ],
  properties: {
    main: ['series', 'emptyState', 'aria-label', 'aria-labelledby'],
    groups: [
      {
        title: 'Axes',
        isOpen: true,
        names: [
          'xAxis',
          'yAxis',
          'sizeAxis',
          'isInverted',
          'stacking',
          'verticalAxisTitlePlacement',
          'hasBaselineEmphasis',
        ],
      },
      {
        title: 'Series visibility',
        isOpen: true,
        names: ['visibleSeries', 'onVisibleSeriesChange', 'ref'],
      },
      {
        title: 'Zoom',
        names: [
          'isZoomable',
          'hasZoomControls',
          'zoomRange',
          'onZoomRangeChange',
        ],
      },
      { title: 'Tooltip', names: ['hasTooltip', 'tooltip'] },
      {
        title: 'Legend, filters and table view',
        names: [
          'hasLegend',
          'legendTitle',
          'legendActions',
          'filter',
          'hasTableView',
        ],
      },
      {
        title: 'Loading and error states',
        names: ['isPending', 'pendingText', 'error'],
      },
      {
        title: 'Layout',
        names: [
          'chartHeight',
          'isFullHeight',
          'chartMinHeight',
          'chartMinWidth',
          'initialWidth',
          'layer',
          'className',
        ],
      },
      { title: 'Accessibility', names: ['aria-description'] },
    ],
  },
  words: {
    group: 'chart',
    example: `<I18nProvider messages={{ chart: { resetZoomLabel: 'Show all' } }}>
  <App />
</I18nProvider>`,
  },
};

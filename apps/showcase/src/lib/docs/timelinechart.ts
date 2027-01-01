import type { ComponentDoc } from './types.js';

export const timelineChartDoc: ComponentDoc = {
  name: 'TimelineChart',
  slug: 'timelinechart',
  title: 'Timeline chart',
  summary:
    'Displays spans of time as horizontal bars on a shared time axis, one row per span, with steps, durations, targets and events. Also known as a Gantt chart.',
  group: '/components/dashboard',
  source: 'composites/timelinechart',
  uses: [
    'Items have a start and an end, such as job runs, deliveries or deployment steps.',
    'Duration, overlap and order are relevant.',
  ],
  alternatives: [
    { need: 'Values over time', use: '`CartesianChart`' },
    { need: 'Levels of several entities over time', use: '`LaneChart`' },
    {
      need: 'Durations compared without their start times',
      use: '`CartesianChart` with horizontal bars',
    },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Each item of a `span` series renders one row. A span with `end: null` is open and extends to `now`. The duration of each row is displayed after the plot.',
      file: 'basic',
    },
    {
      title: 'Row order',
      text: 'By default, rows are grouped by series. Set `rowOrder` to `start` to order all rows by start time.',
      file: 'order',
    },
    {
      title: 'Steps and status',
      text: '`ticks` renders marks within a span. `status` sets the outcome, which is displayed in the tooltip and table and colors the end of the bar.',
      file: 'steps',
    },
    {
      title: 'Target duration',
      text: '`target.after` renders a mark in each row at the target duration, in milliseconds. Rows that exceed it are identified in the tooltip and table. Set `target` on a span to override it for one row.',
      file: 'target',
    },
    {
      title: 'Events and thresholds',
      text: '`event` series are rendered as markers in a separate row, named by `eventsTitle`. An `x-threshold` series renders a labeled line across all rows.',
      file: 'events',
    },
    {
      title: 'Row selection',
      text: "With `selectionMode='single'`, pressing a row selects it, for example to display its details. `rowsLabel` is then required. Without it, pressing a row pins its tooltip.",
      file: 'selection',
    },
    {
      title: 'Zoom',
      text: 'With `isZoomable`, a time range is selected by dragging across the plot, or with the Zoom button and two presses. Only rows within the range are displayed. Set `rangeKey` when the application changes the displayed range, so that the zoom is reset.',
      file: 'zoom',
    },
    {
      title: 'Custom tooltip',
      text: '`tooltip.details` overrides the default rows, and `tooltip.footer` adds content below them. Interactive content, such as a link, is reachable once the tooltip is pinned.',
      file: 'tooltip',
    },
    {
      title: 'Loading, empty and error states',
      text: 'The plot keeps its dimensions in every state. During the initial load, `pendingText` is displayed with a spinner; during a refresh, the current data remains visible and is dimmed. `error` replaces the plot when there is no data, and is rendered above it otherwise.',
      file: 'states',
    },
    {
      title: 'Sizing and scrolling',
      text: '`rowHeight` sets the height of each row. With `maxChartHeight` or `isFullHeight`, additional rows scroll below the axis. `chartMinWidth` enables horizontal scrolling in narrower containers. `initialWidth` is for server rendering (SSR) only: the server cannot measure the container, so the plot is empty in its HTML unless a width is given. A plot rendered on the server also needs `now`.',
      file: 'size',
    },
  ],
  interactions: [
    {
      title: 'Pointer and touch',
      rows: [
        {
          input: 'Hover a row',
          result:
            'Displays the tooltip of the span, or of the step under the pointer.',
        },
        {
          input: 'Press a row',
          result:
            "Pins the tooltip open and makes its content interactive. With `selectionMode='single'`, toggles the selection of the row instead.",
        },
        { input: 'Press an event', result: 'Pins the tooltip of the event.' },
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
            'Moves focus to the plot and activates the selected row, or the row that started last.',
        },
        {
          input: '`ArrowDown`, `ArrowUp`',
          result: 'Activates the next or previous row. Does not wrap.',
        },
        {
          input: '`ArrowRight`, `ArrowLeft`',
          result:
            'Activates the next or previous step in the row, or the next or previous event. Does not wrap.',
        },
        {
          input: '`Home`, `End`',
          result:
            'Activates the first or last item in the row. With `Control` or `Command`, the first or last row.',
        },
        {
          input: '`PageDown`, `PageUp`',
          result: 'Moves forward or back by a tenth of the rows.',
        },
        {
          input: '`Enter`, `Space`',
          result:
            "Pins the tooltip of the active item and moves focus into it, or toggles the selection of the row with `selectionMode='single'`. In zoom mode, sets a bound of the range.",
        },
        {
          input: '`Escape`',
          result:
            'Closes the pinned tooltip, exits zoom mode, or deactivates the item.',
        },
      ],
    },
  ],
  accessibility: [
    'An accessible name is required. Use `aria-labelledby` to reference a visible heading, or `aria-label` when there is none. Use `aria-description` to summarize the data.',
    'The plot is a single tab stop. The active row, step or event is announced through a live region.',
    "With `selectionMode='single'`, the row names are a list with its own tab stop, named by `rowsLabel`, in which rows can also be selected.",
    'Status and exceeded targets are written in the tooltip and table, not conveyed by color alone.',
    'The table view exposes the same data as text. Keep `hasTableView` enabled unless an equivalent table is available elsewhere on the page.',
    'In right-to-left locales, time runs from right to left, and `ArrowLeft` and `ArrowRight` are reversed.',
  ],
  properties: {
    main: ['series', 'emptyState', 'aria-label', 'aria-labelledby'],
    groups: [
      {
        title: 'Rows and time axis',
        isOpen: true,
        names: [
          'xAxis',
          'now',
          'rowOrder',
          'rowsTitle',
          'durationTitle',
          'eventsTitle',
          'target',
          'timeFormatter',
          'durationFormatter',
        ],
      },
      {
        title: 'Selection',
        isOpen: true,
        names: [
          'selectionMode',
          'rowsLabel',
          'selectedKeys',
          'defaultSelectedKeys',
          'onSelectionChange',
          'disallowEmptySelection',
        ],
      },
      {
        title: 'Series visibility',
        names: ['visibleSeries', 'onVisibleSeriesChange', 'ref'],
      },
      {
        title: 'Zoom',
        names: [
          'isZoomable',
          'hasZoomControls',
          'zoomRange',
          'onZoomRangeChange',
          'rangeKey',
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
          'rowHeight',
          'maxChartHeight',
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
    group: 'timelineChart',
    example: `<I18nProvider messages={{ timelineChart: { openText: 'Running' } }}>
  <App />
</I18nProvider>`,
  },
};

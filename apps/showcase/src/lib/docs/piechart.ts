import type { ComponentDoc } from './types.js';

export const pieChartDoc: ComponentDoc = {
  name: 'PieChart',
  slug: 'piechart',
  title: 'Pie chart',
  summary:
    'Displays the proportions of a whole as a pie or donut chart, with an interactive legend, tooltip and table view.',
  group: '/components/dashboard',
  source: 'composites/piechart',
  uses: [
    'The segments are mutually exclusive and sum to a meaningful total.',
    'There are few segments, ideally six or fewer, and approximate proportions matter more than exact comparison.',
  ],
  alternatives: [
    { need: 'A single proportion, such as storage usage', use: '`Gauge`' },
    { need: 'Proportions in a compact linear layout', use: '`SegmentedBar`' },
    {
      need: 'Proportions over time',
      use: '`CartesianChart` with stacked areas or columns',
    },
    {
      need: 'Precise comparison, or many categories',
      use: '`CartesianChart` with horizontal bars',
    },
  ],
  examples: [
    {
      title: 'Basic',
      text: "`series`, `emptyState` and an accessible name are required. Segments are rendered clockwise from 12 o'clock in array order. Labels, legend, tooltip and table view are enabled by default.",
      file: 'basic',
    },
    {
      title: 'Donut with center content',
      text: 'Set `series.type` to `donut` to render `innerAreaTitle` and `innerAreaDescription` in the center. Center content is static. To keep a total in sync with the legend, control `visibleSegments` and derive the total from the visible segments.',
      file: 'donut',
    },
    {
      title: 'Labels and value formatting',
      text: '`formatValue` formats values in the legend, tooltip and table. `segmentTitle` and `segmentDescription` override the label rendered beside each slice. A label that does not fit is omitted, and the segment remains identified in the legend.',
      file: 'labels',
    },
    {
      title: 'Segment colors',
      text: "By default, segments use the eight colors of the theme's chart palette, in order. Set `color` on each segment to convey meaning, such as status, and reference theme variables so that colors adapt to light and dark mode. Do not combine custom and palette colors in one chart.",
      file: 'colors',
    },
    {
      title: 'Zero, null and near-zero values',
      text: 'Segments with a value of `0` or `null` have no slice but remain in the legend and table; `null` is displayed as "No data". Near-zero segments are drawn at a minimum arc length to stay visible, while the displayed value and percentage remain accurate.',
      file: 'small',
    },
    {
      title: 'Custom tooltip',
      text: '`tooltip.details` replaces the default rows, and `tooltip.footer` adds content below them. Interactive content, such as a link, is reachable once the tooltip is pinned by pressing the slice or with `Enter`.',
      file: 'tooltip',
    },
    {
      title: 'Legend actions and programmatic visibility',
      text: '`legendTitle` sets a visible title, and `legendActions` renders controls at the end of the legend row. Use the `ref` methods `setVisibleSegments` and `showAllSegments` to change visibility from those controls. With `hasLegend={false}`, only segments without a visible label are listed.',
      file: 'legend',
    },
    {
      title: 'Filters',
      text: '`filter.additionalFilters` renders controls above the plot. The filter row remains available in the loading, empty and error states, so a query that returns no data can be changed.',
      file: 'filter',
    },
    {
      title: 'Loading, empty and error states',
      text: 'The plot keeps its dimensions in every state. During the initial load, `pendingText` is displayed with a spinner; during a refresh, the current data remains visible and is dimmed. `error` replaces the plot when there is no data, and is rendered above it otherwise.',
      file: 'states',
    },
    {
      title: 'Sizing',
      text: '`chartHeight` sets a fixed plot height. `isFullHeight` fills the container instead, such as a card or `BoardItem`. `chartMinWidth` enables horizontal scrolling in containers narrower than the given width. `initialWidth` is for server rendering (SSR) only: the server cannot measure the container, so the plot is empty in its HTML unless a width is given.',
      file: 'size',
    },
  ],
  interactions: [
    {
      title: 'Pointer and touch',
      rows: [
        {
          input: 'Hover a slice',
          result: 'Highlights the slice and displays its tooltip.',
        },
        {
          input: 'Press a slice',
          result: 'Pins the tooltip open and makes its content interactive.',
        },
        {
          input: 'Hover a legend item',
          result: 'Highlights the corresponding slice.',
        },
        {
          input: 'Press a legend item',
          result:
            'Toggles the visibility of the segment. Percentages are recalculated from the visible segments.',
        },
      ],
    },
    {
      title: 'Keyboard',
      rows: [
        {
          input: '`Tab`',
          result: 'Moves focus to the plot and activates the first slice.',
        },
        {
          input: '`ArrowRight`, `ArrowDown`',
          result: 'Activates the next slice. Does not wrap.',
        },
        {
          input: '`ArrowLeft`, `ArrowUp`',
          result: 'Activates the previous slice. Does not wrap.',
        },
        {
          input: '`Home`, `End`',
          result: 'Activates the first or last slice.',
        },
        {
          input: '`Enter`, `Space`',
          result:
            'Pins the tooltip of the active slice and moves focus into it.',
        },
        {
          input: '`Escape`',
          result:
            'Closes the pinned tooltip. If none is pinned, deactivates the slice.',
        },
      ],
    },
  ],
  accessibility: [
    'An accessible name is required. Use `aria-labelledby` to reference a visible heading, or `aria-label` when there is none. Use `aria-description` to summarize the data.',
    'The plot has the `application` role and is a single tab stop. As the active slice changes, its name, value and percentage are announced through a live region.',
    'Color is never the only identifier: each segment is named beside its slice, in the legend, or both.',
    'The table view exposes the same data as text. Keep `hasTableView` enabled unless an equivalent table is available elsewhere on the page.',
    'In right-to-left locales, `ArrowLeft` and `ArrowRight` are reversed.',
  ],
  properties: {
    main: ['series', 'emptyState', 'aria-label', 'aria-labelledby'],
    groups: [
      {
        title: 'Labels and formatting',
        isOpen: true,
        names: [
          'formatValue',
          'segmentTitle',
          'segmentDescription',
          'innerAreaTitle',
          'innerAreaDescription',
        ],
      },
      {
        title: 'Segment visibility',
        isOpen: true,
        names: ['visibleSegments', 'onVisibleSegmentsChange', 'ref'],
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
        title: 'Loading, empty and error states',
        names: ['isPending', 'pendingText', 'error', 'noMatchState'],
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
    group: 'pieChart',
    example: `<I18nProvider messages={{ pieChart: { allHiddenText: 'Select a channel to display the chart.' } }}>
  <App />
</I18nProvider>`,
  },
};

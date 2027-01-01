import type { ComponentDoc } from './types.js';

export const laneChartDoc: ComponentDoc = {
  name: 'LaneChart',
  slug: 'lanechart',
  title: 'Swimlane chart',
  summary:
    'Displays the values of several entities over time as steps, one lane per entity, with transfers between lanes, intervals and markers.',
  group: '/components/dashboard',
  source: 'composites/lanechart',
  uses: [
    'A few entities each have a value that changes at discrete points in time, such as inventory per location.',
    'Transfers between entities, or the events behind each change, are relevant.',
  ],
  alternatives: [
    {
      need: 'Values that change continuously, or many series compared in one plot',
      use: '`CartesianChart`',
    },
    { need: 'Tasks with a start and an end', use: '`TimelineChart`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Each `lane` series renders one lane. A value applies from its `x` until the next one, so the data contains only the changes. `series`, `emptyState` and an accessible name are required.',
      file: 'basic',
    },
    {
      title: 'Capacity and unknown values',
      text: '`max` sets the value that fills a lane, as a number or as steps when it changes over time. `yAxis.max` applies to all lanes. A `null` value is unknown: it has no fill and is displayed as "No data", unlike `0`.',
      file: 'capacity',
    },
    {
      title: 'Transfers between lanes',
      text: 'A `flow` series renders an arrow from the `from` lane to the `to` lane for each transfer. Transfers do not change lane values; include the resulting values in the data of each lane.',
      file: 'flows',
    },
    {
      title: 'Intervals and markers',
      text: 'An `interval` series marks periods, and a `marker` series marks points in time. Set `lane` to render them on one lane; without it, they span all lanes. An interval without `end` is open and extends to `now`.',
      file: 'intervals',
    },
    {
      title: 'Controlled cursor',
      text: 'The cursor is the selected point in time. The value of each lane at the cursor is displayed beside its name. Control `cursor` with `onCursorChange` to display related content, or set it from other controls.',
      file: 'cursor',
    },
    {
      title: 'Zoom',
      text: 'With `isZoomable`, a range is selected by dragging across the plot, or with the Zoom button and two presses. The table displays the same range. Set `zoomRange` and `onZoomRangeChange` to control it.',
      file: 'zoom',
    },
    {
      title: 'Custom tooltip',
      text: '`tooltip.point` overrides the content of each lane row, and `tooltip.footer` adds content below the rows. `footer`, `header` and `body` receive the values, transfers, intervals and markers at that point in time.',
      file: 'tooltip',
    },
    {
      title: 'Loading, empty and error states',
      text: 'The plot keeps its dimensions in every state. During the initial load, `pendingText` is displayed with a spinner; during a refresh, the current data remains visible and is dimmed. `error` replaces the plot when there is no data, and is rendered above it otherwise.',
      file: 'states',
    },
    {
      title: 'Sizing and horizontal scrolling',
      text: '`laneHeight` sets the height of each lane. `chartHeight` or `isFullHeight` divides a given height among the lanes instead. `chartMinWidth` enables horizontal scrolling in narrower containers; the lane names stay in view. `initialWidth` is for server rendering (SSR) only: the server cannot measure the container, so the plot is empty in its HTML unless a width is given.',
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
            'Moves the crosshair to the nearest change and displays the tooltip. The cursor does not move.',
        },
        {
          input: 'Press the plot',
          result:
            'Moves the cursor to the nearest change. In zoom mode, sets a bound of the range.',
        },
        {
          input: 'Press the plot at the cursor',
          result: 'Pins the tooltip open and makes its content interactive.',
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
          result:
            'Toggles the visibility of the series. The intervals and markers of a hidden lane are hidden with it.',
        },
      ],
    },
    {
      title: 'Keyboard',
      rows: [
        {
          input: '`Tab`',
          result:
            'Moves focus to the plot and the crosshair to the cursor, or to the last change when no cursor is set.',
        },
        {
          input: '`ArrowRight`, `ArrowLeft`',
          result:
            'Moves the cursor to the next or previous change. Does not wrap.',
        },
        {
          input: '`Home`, `End`',
          result: 'Moves the cursor to the first or last change.',
        },
        {
          input: '`PageUp`, `PageDown`',
          result: 'Moves the cursor back or forward by a tenth of the changes.',
        },
        {
          input: '`Enter`, `Space`',
          result:
            'Pins the tooltip at the cursor and moves focus into it. In zoom mode, sets a bound of the range.',
        },
        {
          input: '`Escape`',
          result:
            'Closes the pinned tooltip, exits zoom mode, or hides the crosshair. The cursor does not move.',
        },
      ],
    },
  ],
  accessibility: [
    'An accessible name is required. Use `aria-labelledby` to reference a visible heading, or `aria-label` when there is none. Use `aria-description` to summarize the data.',
    'The plot is a single tab stop. As the cursor moves, the time, the values of all visible lanes and the events at that time are announced through a live region.',
    'Lanes are identified by the name beside each one, not by color alone.',
    'The table view exposes the same data as text, with a row for each change. Keep `hasTableView` enabled unless an equivalent table is available elsewhere on the page.',
    'In right-to-left locales, time runs from right to left, and `ArrowLeft` and `ArrowRight` are reversed.',
  ],
  properties: {
    main: ['series', 'emptyState', 'aria-label', 'aria-labelledby'],
    groups: [
      { title: 'Axes', isOpen: true, names: ['xAxis', 'yAxis', 'now'] },
      {
        title: 'Cursor',
        isOpen: true,
        names: ['cursor', 'defaultCursor', 'onCursorChange', 'ref'],
      },
      {
        title: 'Series visibility',
        names: ['visibleSeries', 'onVisibleSeriesChange'],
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
          'laneHeight',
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
    group: 'laneChart',
    example: `<I18nProvider messages={{ laneChart: { nowText: 'Current time' } }}>
  <App />
</I18nProvider>`,
  },
};

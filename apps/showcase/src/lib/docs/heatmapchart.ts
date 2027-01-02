import type { ComponentDoc } from './types.js';

export const heatmapChartDoc: ComponentDoc = {
  name: 'HeatmapChart',
  slug: 'heatmapchart',
  title: 'Heatmap',
  summary:
    'Displays a value for each combination of two categories as a grid of colored cells, with a color legend, tooltip and table view.',
  group: '/components/dashboard',
  source: 'composites/heatmapchart',
  uses: [
    'The data has one value for each combination of two categories, such as orders by weekday and hour.',
    'Patterns and extremes among many values matter more than exact comparison.',
  ],
  alternatives: [
    {
      need: 'Precise comparison of a few series',
      use: '`CartesianChart` with lines or columns',
    },
    { need: 'Proportions of a whole', use: '`PieChart`' },
    { need: 'Exact values, sorting or selection', use: '`Table`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`series`, `emptyState` and an accessible name are required. Rows and columns are in order of appearance in the data. The strongest color is the highest value.',
      file: 'basic',
    },
    {
      title: 'Midpoint and values in cells',
      text: 'Set `colorScale.midpoint` for values that are above or below a neutral value, such as a change or a target. Equal distances from the midpoint have equal color strength on both sides. `hasCellValues` displays each value while the cells have room for it.',
      file: 'diverging',
    },
    {
      title: 'Color steps and missing data',
      text: 'Set `colorScale.thresholds` for a fixed number of colors, each with its range in the legend. A cell whose value is `null`, or that is not in the data, has an outline with a diagonal line, and is listed in the legend as "No data".',
      file: 'thresholds',
    },
    {
      title: 'Custom colors',
      text: 'Set `colorScale.colors` to a list of colors from the lowest value to the highest: one for each step with `thresholds`, or blended into each other without them. To change only the default colors, set `highColor`, and `lowColor` for values below a midpoint. Theme variables adapt to light and dark mode. Display the values in the cells when the colors are green and red, which some users cannot distinguish.',
      file: 'colors',
    },
    {
      title: 'Comparing charts',
      text: 'By default, colors extend from the lowest to the highest value of each chart. Set the same `colorScale.min` and `colorScale.max` on charts that are compared, so that a color has the same meaning in each.',
      file: 'compare',
    },
    {
      title: 'Axis titles, order and formatting',
      text: '`categories` sets the order of the rows or columns, and keeps those without data. `valueFormatter` sets the displayed name of each category. Define the axis objects outside the component or memoize them, so that the cells are rendered again only when they change.',
      file: 'axes',
    },
    {
      title: 'Press events',
      text: '`onCellPress` is called with the cell that is pressed, such as to filter a table or to open a page. The press then does not pin the tooltip.',
      file: 'press',
    },
    {
      title: 'Custom tooltip',
      text: '`tooltip.footer` adds content below the value, and `tooltip.header` and `tooltip.body` replace the default content. Interactive content, such as a link, is reachable once the tooltip is pinned by pressing the cell or with `Enter`.',
      file: 'tooltip',
    },
    {
      title: 'Loading, empty and error states',
      text: 'Set `chartHeight` to keep the height of the plot in every state. During the initial load, `pendingText` is displayed with a spinner; during a refresh, the current data remains visible and is dimmed. `error` replaces the plot when there is no data, and is rendered above it otherwise.',
      file: 'states',
    },
  ],
  interactions: [
    {
      title: 'Pointer and touch',
      rows: [
        {
          input: 'Hover a cell',
          result:
            'Outlines the cell, its row and its column, displays its tooltip, and marks its value on the legend.',
        },
        {
          input: 'Press a cell',
          result:
            'Pins the tooltip open and makes its content interactive, or calls `onCellPress` if it is set.',
        },
        {
          input: 'Scroll horizontally',
          result:
            'In a narrow container, scrolls the columns. The row names remain visible.',
        },
      ],
    },
    {
      title: 'Keyboard',
      rows: [
        {
          input: '`Tab`',
          result: 'Moves focus to the plot and activates the first cell.',
        },
        {
          input: '`ArrowLeft`, `ArrowRight`, `ArrowUp`, `ArrowDown`',
          result: 'Activates the adjacent cell. Does not wrap.',
        },
        {
          input: '`Home`, `End`',
          result: 'Activates the first or last cell of the row.',
        },
        {
          input: '`Ctrl+Home`, `Ctrl+End`',
          result: 'Activates the first or last cell of the chart.',
        },
        {
          input: '`Enter`, `Space`',
          result:
            'Pins the tooltip of the active cell and moves focus into it, or calls `onCellPress` if it is set.',
        },
        {
          input: '`Escape`',
          result:
            'Closes the pinned tooltip. If none is pinned, deactivates the cell.',
        },
      ],
    },
  ],
  accessibility: [
    'An accessible name is required. Use `aria-labelledby` to reference a visible heading, or `aria-label` when there is none. Use `aria-description` to summarize the pattern in the data.',
    'The plot has the `application` role and is a single tab stop. As the active cell changes, its row, column and value are announced through a live region.',
    'The table view exposes the same rows, columns and values as text. Keep `hasTableView` enabled unless an equivalent table is available elsewhere on the page.',
    'The default colors of a scale with a midpoint, blue and orange, are distinguishable with color vision deficiencies. Check custom colors.',
    'Values in cells are black or white, whichever has the higher contrast with the color of the cell, at least 4.5:1.',
    'In right-to-left locales, the first column is at the right, and `ArrowLeft` and `ArrowRight` are reversed.',
  ],
  properties: {
    main: ['series', 'emptyState', 'aria-label', 'aria-labelledby'],
    groups: [
      {
        title: 'Axes, colors and formatting',
        isOpen: true,
        names: ['xAxis', 'yAxis', 'colorScale', 'formatValue', 'hasCellValues'],
      },
      { title: 'Events', isOpen: true, names: ['onCellPress'] },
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
    group: 'heatmapChart',
    example:
      "<I18nProvider messages={{ heatmapChart: { rowColumnLabel: 'Zeile' } }}>\n  <App />\n</I18nProvider>",
  },
};

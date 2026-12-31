import type { ComponentDoc } from './types.js';

export const barChartDoc: ComponentDoc = {
  name: 'CartesianChart',
  slug: 'barchart',
  base: 'cartesianchart',
  title: 'Horizontal bar chart',
  summary:
    'Compares values across categories with horizontal bars. Use `column` series on a `CartesianChart` with `isInverted`.',
  group: '/components/dashboard',
  source: 'composites/cartesianchart',
  uses: [
    'Category names are too long to fit below vertical columns.',
    'Categories are ranked by value.',
  ],
  alternatives: [
    {
      need: 'Time intervals',
      use: '`CartesianChart` with vertical `column` series',
    },
    { need: 'Proportions of a single total', use: '`SegmentedBar`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`isInverted` swaps the axes: `xAxis` configures the vertical category axis and `yAxis` the horizontal value axis. Sort the data by value to show a ranking.',
      file: 'basic',
    },
    {
      title: 'Stacked bar chart',
      text: '`stacking` applies to horizontal bars in the same way as to columns.',
      file: 'stacked',
    },
    {
      title: 'Error bars',
      text: 'An `errorbar` series adds an interval to each value of the series in `linkedTo`. It has no legend item, and the interval is included in the tooltip.',
      file: 'errorbars',
    },
  ],
  interactions: [],
  accessibility: [],
  properties: {
    main: ['series', 'isInverted', 'stacking', 'chartHeight'],
    groups: [],
  },
  types: [
    'CartesianChartColumnSeries',
    'CartesianChartErrorBarSeries',
    'CartesianChartRangePoint',
  ],
};

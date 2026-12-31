import type { ComponentDoc } from './types.js';

export const columnChartDoc: ComponentDoc = {
  name: 'CartesianChart',
  slug: 'columnchart',
  base: 'cartesianchart',
  title: 'Column chart',
  summary:
    'Compares values across discrete categories or intervals with vertical columns. Set `type` to `column` on a `CartesianChart` series.',
  group: '/components/dashboard',
  source: 'composites/cartesianchart',
  uses: [
    'Values are compared across a limited number of categories or time intervals.',
    'Stacked: each category has a total that is composed of parts.',
  ],
  alternatives: [
    {
      need: 'Long category names or a ranking',
      use: '`CartesianChart` with `isInverted`, a horizontal bar chart',
    },
    {
      need: 'A trend with many points',
      use: '`CartesianChart` with a `line` series',
    },
    {
      need: 'Proportions of a single total',
      use: '`PieChart` or `SegmentedBar`',
    },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Columns start at the zero baseline, so their heights are proportional to the values.',
      file: 'basic',
    },
    {
      title: 'Grouped column chart',
      text: 'Multiple `column` series are rendered side by side within each category.',
      file: 'grouped',
    },
    {
      title: 'Stacked column chart',
      text: 'Set `stacking` to `normal` to stack the series. The first series is at the top, in legend order; set `yAxis.reversedStacks` to `false` to reverse it.',
      file: 'stacked',
    },
    {
      title: 'Negative values',
      text: 'Negative values extend below the zero baseline. `hasBaselineEmphasis` makes the baseline more prominent, and `zones` can color values by sign.',
      file: 'negative',
    },
  ],
  interactions: [],
  accessibility: [],
  properties: {
    main: ['series', 'stacking', 'hasBaselineEmphasis'],
    groups: [],
  },
  types: [
    'CartesianChartColumnSeries',
    'CartesianChartPoint',
    'CartesianChartZone',
  ],
};

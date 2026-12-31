import type { ComponentDoc } from './types.js';

export const bubbleChartDoc: ComponentDoc = {
  name: 'CartesianChart',
  slug: 'bubblechart',
  base: 'cartesianchart',
  title: 'Bubble chart',
  summary:
    'Displays three numeric variables per point: position on both axes, and size. Set `type` to `bubble` on a `CartesianChart` series.',
  group: '/components/dashboard',
  source: 'composites/cartesianchart',
  uses: [
    'The relationship between three numeric variables is of interest.',
    'There are few enough points that bubbles do not cover each other.',
  ],
  alternatives: [
    {
      need: 'Two numeric variables',
      use: '`CartesianChart` with a `scatter` series',
    },
    { need: 'Precise comparison of the third variable', use: 'A `Table`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`size` is mapped to the area of the bubble. `sizeAxis.title` labels the size in the tooltip.',
      file: 'basic',
    },
    {
      title: 'Multiple size axes',
      text: 'Pass an array to `sizeAxis` when series measure size in different units, and reference an axis by `id` in the `sizeAxis` of each series.',
      file: 'sizeaxes',
    },
  ],
  interactions: [],
  accessibility: [],
  properties: { main: ['series', 'sizeAxis'], groups: [] },
  types: ['CartesianChartBubbleSeries', 'CartesianChartSizeAxis'],
};

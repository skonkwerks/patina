import type { ComponentDoc } from './types.js';

export const scatterChartDoc: ComponentDoc = {
  name: 'CartesianChart',
  slug: 'scatterchart',
  base: 'cartesianchart',
  title: 'Scatter chart',
  summary:
    'Displays the relationship between two numeric variables as individual points. Set `type` to `scatter` on a `CartesianChart` series.',
  group: '/components/dashboard',
  source: 'composites/cartesianchart',
  uses: [
    'The correlation between two variables, or outliers, are of interest.',
    'Individual observations matter more than an aggregated trend.',
  ],
  alternatives: [
    {
      need: 'A third numeric variable',
      use: '`CartesianChart` with a `bubble` series',
    },
    {
      need: 'One value per x, in order',
      use: '`CartesianChart` with a `line` series',
    },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Each point is an `{ x, y }` object. Points do not need to be sorted, and several points can share an x value.',
      file: 'basic',
    },
    {
      title: 'Marker symbols',
      text: 'Set `marker.symbol` to give each series a distinct shape, so that series are not distinguished by color alone.',
      file: 'symbols',
    },
    {
      title: 'Trend line',
      text: 'Combine a `scatter` series with a `line` series. With `linkedTo`, the line inherits the color and visibility of the points. The trend itself is calculated by the application.',
      file: 'trend',
    },
  ],
  interactions: [],
  accessibility: [],
  properties: { main: ['series'], groups: [] },
  types: [
    'CartesianChartScatterSeries',
    'CartesianChartPoint',
    'CartesianChartMarkerSymbol',
  ],
};

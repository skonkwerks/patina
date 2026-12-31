import type { ComponentDoc } from './types.js';

export const areaRangeChartDoc: ComponentDoc = {
  name: 'CartesianChart',
  slug: 'arearangechart',
  base: 'cartesianchart',
  title: 'Area range chart',
  summary:
    'Displays a band between a lower and an upper value at each point. Set `type` to `arearange` on a `CartesianChart` series.',
  group: '/components/dashboard',
  source: 'composites/cartesianchart',
  uses: [
    'Each point has a minimum and a maximum, such as daily temperatures.',
    'The spread between two lines is relevant, such as between percentiles.',
  ],
  alternatives: [
    {
      need: 'The volume of a single measure',
      use: '`CartesianChart` with an `area` series',
    },
    {
      need: 'The uncertainty of individual values',
      use: '`CartesianChart` with an `errorbar` series',
    },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'A band without `linkedTo` is an independent series with its own legend item.',
      file: 'basic',
    },
    {
      title: 'Band between two lines',
      text: 'Set `linkedTo` to the `id`s of both bounding series. The band inherits the color of the first, has no legend item, and is hidden when either series is hidden.',
      file: 'linked',
    },
  ],
  interactions: [],
  accessibility: [],
  properties: { main: ['series'], groups: [] },
  types: ['CartesianChartAreaRangeSeries', 'CartesianChartRangePoint'],
};

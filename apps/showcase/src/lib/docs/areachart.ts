import type { ComponentDoc } from './types.js';

export const areaChartDoc: ComponentDoc = {
  name: 'CartesianChart',
  slug: 'areachart',
  base: 'cartesianchart',
  title: 'Area chart',
  summary:
    'Displays the volume of a measure over a continuous axis. Set `type` to `area` or `areaspline` on a `CartesianChart` series.',
  group: '/components/dashboard',
  source: 'composites/cartesianchart',
  uses: [
    'The magnitude of a value over time matters, not only its direction.',
    'Stacked: several parts form a total, and both the total and its composition change over time.',
  ],
  alternatives: [
    {
      need: 'Several overlapping measures',
      use: '`CartesianChart` with `line` series',
    },
    {
      need: 'A minimum and maximum at each point',
      use: '`CartesianChart` with an `arearange` series',
    },
    {
      need: 'The composition at a single point in time',
      use: '`PieChart` or `SegmentedBar`',
    },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'An `area` series is filled from the line to the zero baseline.',
      file: 'basic',
    },
    {
      title: 'Stacked area chart',
      text: 'Set `stacking` to `normal` to accumulate the series. The tooltip and table display the individual values, not the accumulated ones.',
      file: 'stacked',
    },
    {
      title: 'Smooth area with custom opacity',
      text: '`areaspline` interpolates a smooth curve. `fillOpacity` overrides the opacity of the fill.',
      file: 'smooth',
    },
  ],
  interactions: [],
  accessibility: [],
  properties: { main: ['series', 'stacking'], groups: [] },
  types: [
    'CartesianChartAreaSeries',
    'CartesianChartPoint',
    'CartesianChartZone',
  ],
};

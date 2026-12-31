import type { ComponentDoc } from './types.js';

export const lineChartDoc: ComponentDoc = {
  name: 'CartesianChart',
  slug: 'linechart',
  base: 'cartesianchart',
  title: 'Line chart',
  summary:
    'Displays trends in one or more measures over a continuous axis. Set `type` to `line` or `spline` on a `CartesianChart` series.',
  group: '/components/dashboard',
  source: 'composites/cartesianchart',
  uses: [
    'Values change over time or along another continuous dimension.',
    'The direction and rate of change matter more than individual values.',
  ],
  alternatives: [
    {
      need: 'The volume of a single measure',
      use: '`CartesianChart` with an `area` series',
    },
    {
      need: 'Discrete categories',
      use: '`CartesianChart` with a `column` series',
    },
    { need: 'An inline trend without axes', use: '`Sparkline`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: "Each series with `type: 'line'` renders one line. Points given as plain numbers are positioned at their array index, which maps to `categories` on a `category` axis.",
      file: 'basic',
    },
    {
      title: 'Smooth line',
      text: '`spline` interpolates a monotone curve, which does not overshoot the data. Use it for continuous measurements, not for sparse or discrete values.',
      file: 'spline',
    },
    {
      title: 'Gaps',
      text: 'A `null` value breaks the line. Missing data is never interpolated or rendered as zero; the tooltip and table display "No data".',
      file: 'gaps',
    },
    {
      title: 'Zones',
      text: "`zones` style segments of a line. Zones along the x-axis can mark projected values with a dash pattern; with `zoneAxis: 'y'`, zones can highlight values above a limit.",
      file: 'zones',
    },
  ],
  interactions: [],
  accessibility: [],
  properties: { main: ['series', 'xAxis', 'yAxis'], groups: [] },
  types: [
    'CartesianChartLineSeries',
    'CartesianChartPoint',
    'CartesianChartZone',
  ],
};

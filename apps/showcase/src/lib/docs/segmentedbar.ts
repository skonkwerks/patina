import type { ComponentDoc } from './types.js';

export const segmentedBarDoc: ComponentDoc = {
  name: 'SegmentedBar',
  slug: 'segmentedbar',
  title: 'Segmented bar',
  group: '/components/dashboard',
  source: 'segmentedbar',
  summary:
    'Displays the proportions of a whole as a single horizontal bar with a legend.',
  uses: [
    'A total is composed of a few parts, and their status is relevant.',
    'Space is limited, such as in a card or above a table.',
  ],
  alternatives: [
    {
      need: 'Interactive segments, a tooltip or a table view',
      use: '`PieChart`',
    },
    { need: 'A single proportion', use: '`Gauge` or `Meter`' },
    {
      need: 'Several totals compared',
      use: '`CartesianChart` with stacked horizontal bars',
    },
    { need: 'Items per stage of a process', use: '`Pipeline`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`segments` and an accessible name are required. `tone` sets the semantic color of each segment. A segment with a value of `0` is listed in the legend only.',
      file: 'basic',
    },
    {
      title: 'Value formatting',
      text: '`formatValue` formats the values in the legend. Segment widths are always calculated from the numeric values.',
      file: 'format',
    },
  ],
  interactions: [],
  accessibility: [
    '`aria-label` names the legend, which is a list of every segment with its value.',
    'The bar is hidden from assistive technology because the legend contains the same information.',
    'Color is never the only identifier: each segment is named in the legend.',
  ],
  properties: {
    main: ['segments', 'aria-label'],
    groups: [
      { title: 'Formatting', isOpen: true, names: ['formatValue'] },
      { title: 'Layout', isOpen: true, names: ['layer', 'className'] },
    ],
  },
};

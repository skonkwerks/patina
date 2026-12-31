import type { ComponentDoc } from './types.js';

export const pipelineDoc: ComponentDoc = {
  name: 'Pipeline',
  slug: 'pipeline',
  title: 'Pipeline',
  group: '/components/dashboard',
  source: 'pipeline',
  summary: 'Displays the number of items at each stage of a process, in order.',
  uses: [
    'Items move through a fixed sequence of stages, such as orders that are placed, packed and shipped.',
    'The current count at each stage is relevant, including stages that are empty.',
  ],
  alternatives: [
    { need: 'Independent figures without an order', use: '`StatGroup`' },
    { need: 'The progress of a single item or form', use: '`Stepper`' },
    { need: 'Proportions of a whole', use: '`SegmentedBar`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`stages` and an accessible name are required. Stages with a value of `0` are muted.',
      file: 'basic',
    },
    {
      title: 'Units and missing values',
      text: 'A string is displayed as provided. `null` indicates that no value exists and is displayed as a dash.',
      file: 'units',
    },
    {
      title: 'On the page background',
      text: 'Set `layer` to the surface behind the pipeline, so that the tiles contrast with it.',
      file: 'layer',
    },
  ],
  interactions: [],
  accessibility: [
    '`aria-label` names the ordered list, and each stage is a list item with its label and value.',
    'The arrows are decorative and hidden from assistive technology.',
    'A missing value is announced with the `stat.emptyText` message.',
    'The stages are arranged in a row when each has about 10rem of width, otherwise in a column. Seven or more stages are always in a column.',
  ],
  properties: {
    main: ['stages', 'aria-label'],
    groups: [{ title: 'Layout', isOpen: true, names: ['layer', 'className'] }],
  },
};

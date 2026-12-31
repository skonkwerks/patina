import type { ComponentDoc } from './types.js';

export const chipDoc: ComponentDoc = {
  name: 'Chip',
  slug: 'chip',
  title: 'Chip',
  group: '/components/status',
  source: 'chip',
  summary: 'A small label for the status or category of an item.',
  uses: [
    'The status or category of an item is displayed in a row, header or field.',
  ],
  alternatives: [
    { need: 'Labels that can be selected or removed', use: '`TagGroup`' },
    { need: 'A number of items', use: '`Count`' },
    { need: 'A message', use: '`Alert`' },
  ],
  examples: [
    { title: 'Basic', text: '`tone` determines the color.', file: 'basic' },
  ],
  interactions: [],
  accessibility: [
    'The status must be understandable from the text alone, without the color.',
  ],
  properties: { main: ['children', 'tone', 'className'], groups: [] },
};

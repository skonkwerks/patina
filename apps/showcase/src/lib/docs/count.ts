import type { ComponentDoc } from './types.js';

export const countDoc: ComponentDoc = {
  name: 'Count',
  slug: 'count',
  title: 'Count',
  group: '/components/status',
  source: 'count',
  summary: 'The number of items after a label or heading.',
  uses: ['A label or tab displays how many items it contains.'],
  alternatives: [
    {
      need: 'The number of items in a page or section heading',
      use: '`Header`, which displays a count itself',
    },
    { need: 'A key figure', use: '`Stat`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Format the number, including parentheses, in the application.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: [
    'The number is read as part of the surrounding text. Add context when the number alone is ambiguous.',
  ],
  properties: { main: ['text', 'className'], groups: [] },
};

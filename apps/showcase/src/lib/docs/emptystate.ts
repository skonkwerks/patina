import type { ComponentDoc } from './types.js';

export const emptyStateDoc: ComponentDoc = {
  name: 'EmptyState',
  slug: 'emptystate',
  title: 'Empty state',
  group: '/components/status',
  source: 'emptystate',
  summary: 'A message for a collection without items.',
  uses: ['Data is loaded, and there is nothing to display.'],
  alternatives: [
    { need: 'Data that is loading or failed to load', use: '`LoadStatus`' },
    {
      need: 'A table or list without items',
      use: '`Table` or `GridList`, which display an empty state themselves',
    },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Explain how to add the first item, and provide the action.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: [
    'The title is a paragraph, not a heading.',
    'Do not use it for errors, which must be announced.',
  ],
  properties: { main: ['title', 'description', 'actions'], groups: [] },
};

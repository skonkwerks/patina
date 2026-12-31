import type { ComponentDoc } from './types.js';

export const inlineMetadataDoc: ComponentDoc = {
  name: 'InlineMetadata',
  slug: 'inlinemetadata',
  title: 'Inline metadata',
  group: '/components/collections',
  source: 'inlinemetadata',
  summary: 'A single line of values separated by vertical lines.',
  uses: ['Secondary information about an item is displayed under its title.'],
  alternatives: [
    { need: 'Values with labels', use: '`PropertyList`' },
    {
      need: 'The values of a list row',
      use: '`GridListRow`, which displays them itself',
    },
  ],
  examples: [
    { title: 'Basic', text: 'Each value requires an `id`.', file: 'basic' },
  ],
  interactions: [],
  accessibility: [
    'The values are a list. The separators are hidden from assistive technology.',
  ],
  properties: { main: ['items', 'size', 'isMuted', 'className'], groups: [] },
};

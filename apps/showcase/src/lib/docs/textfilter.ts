import type { ComponentDoc } from './types.js';

export const textFilterDoc: ComponentDoc = {
  name: 'TextFilter',
  slug: 'textfilter',
  title: 'Text filter',
  group: '/components/collections',
  source: 'composites/textfilter',
  summary:
    'A search field for the rows of a collection, with the number of matches.',
  uses: ['Users filter the rows of a table by text while they type.'],
  alternatives: [
    { need: 'A search outside a collection', use: '`SearchField`' },
    { need: 'A search across the application', use: '`CommandPalette`' },
    {
      need: 'Filters on the properties of the rows',
      use: '`PropertyFilter`',
    },
    {
      need: 'Filtering by predefined values',
      use: '`Select` or `MultiSelect`',
    },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`value` is controlled. `countText` is displayed while the field contains text.',
      file: 'basic',
    },
    {
      title: 'In a table',
      text: 'Pass the component to the `filter` slot of `Table`, with the properties from `useCollection`.',
      file: 'table',
    },
  ],
  interactions: [
    {
      title: 'Keyboard',
      rows: [{ input: '`Escape`', result: 'Clears the field.' }],
    },
  ],
  accessibility: [
    '`label` is required and always visible.',
    'The number of matches is the description of the field. It is announced two seconds after the last change.',
  ],
  properties: {
    main: ['label', 'value', 'onChange'],
    groups: [
      { title: 'Content', isOpen: true, names: ['countText', 'placeholder'] },
    ],
  },
};

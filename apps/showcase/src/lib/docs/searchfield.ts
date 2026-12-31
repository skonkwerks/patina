import type { ComponentDoc } from './types.js';

export const searchFieldDoc: ComponentDoc = {
  name: 'SearchField',
  slug: 'searchfield',
  title: 'Search field',
  group: '/components/text',
  source: 'aria/searchfield',
  summary: 'A text field for a search, with a button that clears it.',
  uses: ['Users search the content of a page or panel.'],
  alternatives: [
    { need: 'Filtering a table', use: '`TextFilter`' },
    { need: 'Searching commands', use: '`CommandPalette`' },
    { need: 'Selecting from a list', use: '`ComboBox`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Set `aria-label` when there is no visible label.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: [
    'Either `label` or `aria-label` is required.',
    '`Escape` clears the text.',
  ],
  properties: {
    main: ['label', 'onSubmit'],
    groups: [
      {
        title: 'Field',
        isOpen: true,
        names: ['description', 'optionalText', 'info', 'placeholder'],
      },
      { title: 'Layout', names: ['className'] },
    ],
  },
  inherited:
    "Other properties, such as `value`, `onChange` and `onClear`, are passed to React Aria's [SearchField](https://react-aria.adobe.com/SearchField), which also documents the keyboard interaction.",
};

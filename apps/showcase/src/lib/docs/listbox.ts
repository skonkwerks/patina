import type { ComponentDoc } from './types.js';

export const listBoxDoc: ComponentDoc = {
  name: 'ListBox',
  slug: 'listbox',
  title: 'List box',
  group: '/components/choices',
  source: 'aria/listbox',
  summary:
    'A list of options that is always visible, with single or multiple selection.',
  uses: ['Options are selected in a panel or beside the content they affect.'],
  alternatives: [
    { need: 'A field in a form', use: '`Select` or `MultiSelect`' },
    { need: 'Items with actions', use: '`GridList`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`selectionMode` determines how many options can be selected.',
      file: 'basic',
    },
    {
      title: 'Sections',
      text: '`ListBoxSection` groups options under a heading.',
      file: 'sections',
    },
  ],
  interactions: [],
  accessibility: [
    'Either `aria-label` or `aria-labelledby` is required.',
    'The list has a single tab stop.',
  ],
  properties: {
    main: ['aria-label', 'aria-labelledby'],
    groups: [
      {
        title: 'Content and layout',
        isOpen: true,
        names: ['emptyLabel', 'className'],
      },
    ],
  },
  inherited:
    "Other properties, such as `items`, `selectionMode` and `selectedKeys`, are passed to React Aria's [ListBox](https://react-aria.adobe.com/ListBox), which also documents the keyboard interaction.",
  parts: [
    {
      name: 'ListBoxItem',
      summary: 'An option.',
      properties: { main: ['children'], groups: [] },
    },
    {
      name: 'ListBoxSection',
      summary: 'A group of options.',
      properties: { main: ['title', 'children'], groups: [] },
    },
  ],
};

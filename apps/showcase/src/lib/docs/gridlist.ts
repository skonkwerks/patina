import type { ComponentDoc } from './types.js';

export const gridListDoc: ComponentDoc = {
  name: 'GridList',
  slug: 'gridlist',
  title: 'Grid list',
  group: '/components/collections',
  source: 'aria/gridlist',
  summary: 'A list of items with selection and keyboard navigation.',
  uses: ['Items have a title and actions, or are displayed as tiles.'],
  alternatives: [
    { need: 'Comparing properties', use: '`Table`' },
    { need: 'Pictures', use: '`MediaStrip`' },
    { need: 'Options without actions', use: '`ListBox`' },
  ],
  examples: [
    {
      title: 'Sections',
      text: '`GridListSection` groups items. `GridListRow` provides a standard layout for an item.',
      file: 'sections',
    },
    {
      title: 'Custom content',
      text: '`GridListItem` accepts any content.',
      file: 'custom',
    },
  ],
  interactions: [],
  accessibility: [
    '`aria-label` is required.',
    'Arrow keys move focus between the items and their buttons.',
  ],
  properties: {
    main: ['aria-label', 'emptyState'],
    groups: [
      {
        title: 'Loading and errors',
        isOpen: true,
        names: ['isPending', 'pendingText', 'error'],
      },
      { title: 'Drag and drop', names: ['fileDrop', 'dragAndDropHooks'] },
      {
        title: 'Advanced',
        names: ['allowDuplicateSelectionEvents', 'className', 'ref'],
      },
    ],
  },
  inherited:
    "Other properties, such as `items`, `selectionMode`, `onAction` and `layout`, are passed to React Aria's [GridList](https://react-aria.adobe.com/GridList), which also documents the keyboard interaction.",
  parts: [
    {
      name: 'GridListItem',
      summary: 'An item with custom content.',
      properties: { main: ['className', 'ref'], groups: [] },
    },
    {
      name: 'GridListSection',
      summary: 'A group of items.',
      properties: {
        main: ['title', 'children'],
        groups: [
          {
            title: 'Content and layout',
            isOpen: true,
            names: ['count', 'tags', 'layout'],
          },
        ],
      },
    },
    {
      name: 'GridListLoadMore',
      summary: 'Loads the next page when the user scrolls to the end.',
      properties: { main: ['pendingText'], groups: [] },
    },
  ],
};

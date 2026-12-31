import type { ComponentDoc } from './types.js';

export const tableDoc: ComponentDoc = {
  name: 'Table',
  slug: 'table',
  title: 'Table',
  group: '/components/collections',
  source: 'aria/table',
  summary: 'A table of items for comparing their properties.',
  uses: ['Users compare, sort or select items with several properties.'],
  alternatives: [
    {
      need: 'Items with a title and actions',
      use: '`GridList` with `GridListRow`',
    },
    { need: 'The properties of one item', use: '`PropertyList`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`isRowHeader` marks the column that names the rows. `align="end"` aligns numbers.',
      file: 'basic',
    },
    {
      title: 'Sorting and selection',
      text: 'The application sorts the rows according to `sortDescriptor`.',
      file: 'sorting',
    },
  ],
  interactions: [],
  accessibility: [
    '`aria-label` is required.',
    'Set `isRowHeader` on at least one column.',
  ],
  properties: {
    main: ['aria-label', 'emptyState'],
    groups: [
      {
        title: 'Tools',
        isOpen: true,
        names: [
          'filter',
          'pagination',
          'preferences',
          'loadMore',
          'isPending',
          'pendingText',
          'error',
        ],
      },
      {
        title: 'Appearance',
        isOpen: true,
        names: [
          'isStriped',
          'isCompact',
          'allowsWrapping',
          'allowsColumnResizing',
          'onResizeStart',
          'onResize',
          'onResizeEnd',
        ],
      },
    ],
  },
  inherited:
    "Other properties, such as `selectionMode`, `sortDescriptor` and `onRowAction`, are passed to React Aria's [Table](https://react-aria.adobe.com/Table), which also documents the keyboard interaction. To filter, sort and paginate in the browser, use `useCollection`.",
  parts: [
    {
      name: 'Column',
      summary: 'A column header.',
      properties: { main: ['children', 'align'], groups: [] },
    },
    {
      name: 'Cell',
      summary: 'A cell of a row.',
      properties: { main: ['align', 'allowsWrapping'], groups: [] },
    },
  ],
  types: ['TableLoadMore'],
};

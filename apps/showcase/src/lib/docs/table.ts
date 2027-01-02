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
      title: 'All features',
      text: 'Property filters, sorting, pages, multiple selection, resizable columns, row actions and preferences in one table. `useCollection` filters, sorts and paginates the rows. The preferences button changes the page size, line wrapping, striped rows, striped columns, compact rows and sticky columns. `stickyColumns` keeps the first and last columns visible while the others scroll horizontally.',
      file: 'full',
    },
    {
      title: 'Sorting and selection',
      text: 'The application sorts the rows according to `sortDescriptor`.',
      file: 'sorting',
    },
    {
      title: 'Resizable columns',
      text: '`onResizeEnd` is called with a `Map` of the widths of all columns by `id`. Store them, and pass them as the `defaultWidth` of each `Column` when the table is next displayed. A resized column has a number of pixels; a column that has not been resized can have a share of the remaining width, such as `1fr`, which this example does not restore.',
      file: 'resizable',
    },
  ],
  interactions: [
    {
      title: 'Resizing a column',
      rows: [
        {
          input: 'Drag the line at the end of a column header',
          result: 'Resizes the column between its `minWidth` and `maxWidth`.',
        },
        {
          input: '`Enter` on the line',
          result: 'Starts resizing. The arrow keys move focus to the line.',
        },
        {
          input: '`Left` or `Right` while resizing',
          result: 'Changes the width by 10 pixels.',
        },
        {
          input: '`Enter` or `Escape` while resizing',
          result: 'Ends resizing and keeps the width.',
        },
      ],
    },
  ],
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
          'hasStripedColumns',
          'stickyColumns',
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
      properties: {
        main: ['children', 'align'],
        groups: [
          {
            title: 'Width',
            isOpen: true,
            names: ['width', 'defaultWidth', 'minWidth', 'maxWidth'],
          },
        ],
      },
    },
    {
      name: 'Cell',
      summary: 'A cell of a row.',
      properties: { main: ['align', 'allowsWrapping'], groups: [] },
    },
  ],
  types: ['TableLoadMore', 'StickyColumns'],
};

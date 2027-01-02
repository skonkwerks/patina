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
      text: 'Property filters, sorting, pages, editable cells, multiple selection, resizable columns, row actions and preferences in one table. `useCollection` filters, sorts and paginates the rows. The preferences button changes the page size, line wrapping, striped rows, striped columns, compact rows and sticky columns. `stickyColumns` keeps the first and last columns visible while the others scroll horizontally.',
      file: 'full',
    },
    {
      title: 'Sticky header',
      text: 'With `hasStickyHeader`, the rows scroll inside the table and the header row remains visible. The table is at most as tall as `maxHeight`. Without `maxHeight`, it is at most as tall as its container, which must have a height. Selecting a page in `Pagination` scrolls the table to its first row.',
      file: 'stickyheader',
    },
    {
      title: 'Expandable rows',
      text: '`treeColumn` is the `id` of the column with the control that expands a row. Place the rows under a row after its cells, in a `Collection`. To load rows when their row is expanded, place a disabled `Row` with a `PendingStatus` under it and replace it in `onExpandedChange`, as for East in this example. Selecting a row does not select the rows under it. `useCollection` with `nesting` filters, sorts and paginates nested rows.',
      file: 'expandable',
    },
    {
      title: 'Virtualized rows',
      text: '`isVirtualized` renders only the rows in view, for a table of more than several hundred rows. This table has 10,000. Use it with `hasStickyHeader`. Columns are 120 pixels wide at least and share the remaining width equally, unless `width` gives a number of pixels or a share such as `2fr`. The search of the browser and printing reach only the rendered rows, and the server renders none: provide a search field, such as `TextFilter`. `loadMore` is not supported.',
      file: 'virtualized',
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
    {
      title: 'Editable cells',
      text: '`EditableCell` replaces `Cell` in the columns that users can edit. `renderField` returns any field that accepts `value` and `onChange`, and the validation of the field applies. `onSave` can return a promise, which displays progress, and a string, which is displayed as an error. `disabledReason` prevents editing. In this example, a customer name of more than 20 characters is rejected.',
      file: 'editable',
    },
  ],
  interactions: [
    {
      title: 'Expanding a row',
      rows: [
        {
          input: 'Press the chevron, or `Right` while the row has focus',
          result: 'Displays the rows under it.',
        },
        {
          input: '`Left` while the row has focus',
          result:
            'Hides the rows under it. On a row that is not expanded, moves focus to the row above it in the hierarchy.',
        },
      ],
    },
    {
      title: 'Editing a cell',
      rows: [
        {
          input: 'Press the cell, or `Enter` while it has focus',
          result: 'Opens the field over the cell and moves focus to it.',
        },
        {
          input: '`Enter` in a text field, or the save button',
          result:
            'Calls `onSave` if the value is valid and has changed. The field closes when the value is saved, and focus returns to the cell.',
        },
        {
          input: '`Escape`, the cancel button or a press outside',
          result:
            'Discards the edit. It has no effect while the value is saved.',
        },
      ],
    },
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
          'hasStickyHeader',
          'maxHeight',
          'isVirtualized',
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
    "Other properties, such as `selectionMode`, `sortDescriptor`, `treeColumn`, `expandedKeys` and `onRowAction`, are passed to React Aria's [Table](https://react-aria.adobe.com/Table), which also documents the keyboard interaction. To filter, sort and paginate in the browser, use `useCollection`.",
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
    {
      name: 'EditableCell',
      summary: 'A cell whose value users can edit in place.',
      properties: {
        main: ['aria-label', 'children', 'value', 'onSave', 'renderField'],
        groups: [
          { title: 'State', isOpen: true, names: ['disabledReason'] },
          {
            title: 'Appearance',
            isOpen: true,
            names: ['align', 'allowsWrapping'],
          },
        ],
      },
    },
  ],
  words: {
    group: 'editableCell',
    example:
      "<I18nProvider messages={{ editableCell: { saveLabel: 'Apply' } }}>\n  <App />\n</I18nProvider>",
  },
  types: ['TableLoadMore', 'StickyColumns', 'EditableCellField'],
};

import type { ComponentDoc } from './types.js';

export const boardDoc: ComponentDoc = {
  name: 'Board',
  slug: 'board',
  title: 'Board',
  group: '/components/dashboard',
  source: 'composites/board',
  summary:
    'Displays items, such as charts, tables and figures, in a grid that the user can rearrange, resize, add to and remove from.',
  uses: [
    'Users configure their own dashboard.',
    'Items of different sizes share a page, and their arrangement must persist between sessions.',
  ],
  alternatives: [
    { need: 'A fixed arrangement', use: 'CSS grid' },
    {
      need: 'A uniform collection of records',
      use: '`Table` or `GridList` with `useCollection`',
    },
    { need: 'Reordering a list', use: '`GridList` with drag and drop' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`items` lists what is available and `layout` positions it. The layout is controlled: store the value from `onLayoutChange` in state. Return a `BoardItem` for each item.',
      file: 'basic',
    },
    {
      title: 'Palette',
      text: '`BoardPalette` lists the items that are not on the board. Pass the same data to both components.',
      file: 'palette',
    },
    {
      title: 'Persistence',
      text: 'The layout is serializable as JSON. `parseBoardLayout` validates a stored value and returns a fallback when it is missing or invalid.',
      file: 'saved',
    },
    {
      title: 'Charts',
      text: 'Set `isFullHeight` on a chart to fill the item. `hasChartMenu` collapses the view and zoom controls of the chart into a menu in the title bar.',
      file: 'charts',
    },
    {
      title: 'Title bar content',
      text: '`info`, `badges` and `actions` add controls to the title bar. Set `allowsRemoving` to `false` for an item that must remain on the board.',
      file: 'titlebar',
    },
    {
      title: 'Read-only',
      text: '`isReadOnly` removes the controls for moving, resizing and removing items.',
      file: 'readonly',
    },
    {
      title: 'Empty state',
      text: '`emptyState` is displayed when the board has no items.',
      file: 'empty',
    },
  ],
  interactions: [
    {
      title: 'Pointer',
      rows: [
        {
          input: 'Drag the move control',
          result: 'Moves the item. The other items make room.',
        },
        {
          input: 'Drag the resize control',
          result:
            'Resizes the item in whole columns and rows, down to its minimum size.',
        },
        {
          input: 'Click the move or resize control',
          result: 'Displays direction buttons, for use without dragging.',
        },
        {
          input: 'Drag an item from the palette',
          result: 'Adds the item at the drop position.',
        },
      ],
    },
    {
      title: 'Keyboard',
      rows: [
        {
          input: '`Tab`',
          result:
            'Moves focus to the move, resize and remove controls of each item.',
        },
        {
          input: '`Space` or `Enter` on a move or resize control',
          result: 'Starts arranging the item and displays direction buttons.',
        },
        {
          input: 'Arrow keys',
          result: 'Move the item by one column or row, or change its size.',
        },
        {
          input: '`Enter`, or focus leaves the control',
          result: 'Applies the change.',
        },
        {
          input: '`Escape`',
          result: 'Cancels the change and restores the previous layout.',
        },
      ],
    },
  ],
  accessibility: [
    '`aria-label` is required on `Board` and `BoardPalette`.',
    'Each item is a group named by its title. Set `level` so that the titles match the heading structure of the page.',
    'Every drag operation has a keyboard and a single-pointer alternative.',
    'Position and size changes are announced through a live region. Override the text in the `board` messages.',
    'After an item is removed, focus moves to the next item.',
    'In right-to-left locales, columns start at the right.',
  ],
  properties: {
    main: ['aria-label', 'items', 'layout', 'onLayoutChange', 'children'],
    groups: [
      {
        title: 'Layout',
        isOpen: true,
        names: ['columns', 'rowHeight', 'className'],
      },
      { title: 'State', isOpen: true, names: ['isReadOnly', 'emptyState'] },
    ],
  },
  parts: [
    {
      name: 'BoardItem',
      summary:
        'The frame of an item: a title bar, the content, and the resize control. The title is that of the entry in `items`.',
      properties: {
        main: ['children'],
        groups: [
          {
            title: 'Title bar',
            isOpen: true,
            names: ['info', 'badges', 'actions', 'hasChartMenu', 'level'],
          },
          { title: 'Behavior', isOpen: true, names: ['allowsRemoving'] },
        ],
      },
    },
    {
      name: 'BoardPalette',
      summary:
        'Lists the items that are not on the board. Render it next to the board, in a side panel or in a non-modal popover.',
      properties: {
        main: ['aria-label', 'items', 'layout', 'onLayoutChange'],
        groups: [
          {
            title: 'Layout',
            isOpen: true,
            names: ['columns', 'emptyState', 'className'],
          },
        ],
      },
    },
  ],
  types: ['BoardEntry', 'BoardLayout', 'BoardPlacement', 'BoardPosition'],
  functions: ['parseBoardLayout', 'addToBoard', 'removeFromBoard'],
  words: {
    group: 'board',
    example:
      "<I18nProvider messages={{ board: { finishLabel: 'Apply' } }}>\n  <App />\n</I18nProvider>",
  },
};

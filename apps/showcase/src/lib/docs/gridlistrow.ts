import type { ComponentDoc } from './types.js';

export const gridListRowDoc: ComponentDoc = {
  name: 'GridListRow',
  slug: 'gridlistrow',
  title: 'Grid list row',
  group: '/components/collections',
  source: 'composites/gridlistrow',
  summary:
    'A row of a `GridList` with a standard layout for a title, status, metadata and actions.',
  uses: ['A list displays records with a title, a few properties and actions.'],
  alternatives: [
    { need: 'Properties that are compared between rows', use: '`Table`' },
    { need: 'Pictures', use: '`MediaStrip`' },
    { need: 'A row with a custom layout', use: '`GridListItem`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`metadata` is displayed under the title, and `endContent` before the actions.',
      file: 'basic',
    },
    {
      title: 'Media and opening a page',
      text: '`RowTile` displays a picture. `openAction` adds a chevron button.',
      file: 'open',
    },
  ],
  interactions: [
    {
      title: 'Keyboard',
      rows: [
        {
          input: '`Arrow Up` or `Arrow Down`',
          result: 'Moves focus between rows.',
        },
        {
          input: '`Arrow Left` or `Arrow Right`',
          result: 'Moves focus between the buttons of a row.',
        },
        { input: '`Enter`', result: 'Calls `onAction` of the `GridList`.' },
      ],
    },
  ],
  accessibility: [
    '`title` is the accessible name of the row.',
    'Include the title in the accessible names of the actions, such as "Actions for Invoice 12".',
  ],
  properties: {
    main: ['id', 'title'],
    groups: [
      {
        title: 'Content',
        isOpen: true,
        names: [
          'badges',
          'metadata',
          'secondaryMetadata',
          'description',
          'media',
          'endContent',
          'children',
        ],
      },
      {
        title: 'Actions',
        isOpen: true,
        names: ['actions', 'openAction', 'hasActionSpace', 'dragHandle'],
      },
    ],
  },
  parts: [
    {
      name: 'RowTile',
      summary: 'Displays a picture or icon before the title.',
      properties: { main: ['kind', 'children'], groups: [] },
    },
  ],
};

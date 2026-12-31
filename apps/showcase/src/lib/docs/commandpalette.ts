import type { ComponentDoc } from './types.js';

export const commandPaletteDoc: ComponentDoc = {
  name: 'CommandPalette',
  slug: 'commandpalette',
  title: 'Command palette',
  group: '/components/navigation',
  source: 'composites/commandpalette',
  summary:
    'A modal dialog that searches and runs the commands of an application.',
  uses: [
    'Users search for pages and actions across an application, typically with a keyboard shortcut.',
  ],
  alternatives: [
    { need: 'The actions of one item', use: '`ActionMenu`' },
    { need: 'A search in one table', use: '`TextFilter`' },
    { need: 'Selecting a value in a form', use: '`ComboBox`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`onAction` is called with the `id` of the command. Set `shortcutKey` to open the palette with a keyboard shortcut.',
      file: 'basic',
    },
    {
      title: 'Search by the application',
      text: 'Set `inputValue` and `onInputChange` to filter the commands in the application, such as with a search index.',
      file: 'controlled',
    },
  ],
  interactions: [
    {
      title: 'Keyboard',
      rows: [
        {
          input: 'Command or `Control` + `shortcutKey`',
          result: 'Opens the palette, unless another overlay is open.',
        },
        {
          input: '`Arrow Up` or `Arrow Down`',
          result: 'Moves between commands. Focus stays in the search field.',
        },
        {
          input: '`Enter`',
          result: 'Runs the command and closes the palette.',
        },
        {
          input: '`Escape`',
          result:
            'Clears the search field, or closes the palette when the field is empty.',
        },
      ],
    },
  ],
  accessibility: [
    '`title`, `closeLabel` and `searchLabel` are required.',
    'When the palette closes, focus returns to the element that was focused before.',
    'Set `textValue` on a `MenuItem` whose content is not plain text.',
  ],
  properties: {
    main: [
      'isOpen',
      'onOpenChange',
      'onAction',
      'title',
      'searchLabel',
      'closeLabel',
      'emptyText',
    ],
    groups: [
      {
        title: 'Search',
        isOpen: true,
        names: ['inputValue', 'onInputChange', 'placeholder'],
      },
      { title: 'Shortcut', isOpen: true, names: ['shortcutKey'] },
    ],
  },
};

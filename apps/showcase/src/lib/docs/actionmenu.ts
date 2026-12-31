import type { ComponentDoc } from './types.js';

export const actionMenuDoc: ComponentDoc = {
  name: 'ActionMenu',
  slug: 'actionmenu',
  title: 'Action menu',
  group: '/components/actions',
  source: 'composites/actionmenu',
  summary:
    'A menu of actions for an item, opened by a button with a vertical ellipsis.',
  uses: [
    'An item in a list or header has several actions, and there is no space for buttons.',
  ],
  alternatives: [
    { need: 'One or two frequent actions', use: '`Button` or `IconButton`' },
    { need: 'A primary action with variants', use: '`SplitButton`' },
    { need: 'A menu with a custom button', use: '`Menu` with `MenuTrigger`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`onAction` receives the `id` of the selected item.',
      file: 'basic',
    },
    {
      title: 'Pending action',
      text: 'While `isPending` is `true`, the menu cannot be opened.',
      file: 'pending',
    },
  ],
  interactions: [
    {
      title: 'Keyboard',
      rows: [
        {
          input: '`Enter`, `Space` or `Arrow Down`',
          result: 'Opens the menu.',
        },
        { input: 'Arrow keys', result: 'Move focus between the items.' },
        { input: '`Enter`', result: 'Selects the item and closes the menu.' },
        { input: '`Escape`', result: 'Closes the menu.' },
      ],
    },
  ],
  accessibility: [
    '`aria-label` must identify the item, because a page often contains several of these buttons.',
    'Focus returns to the button when the menu closes.',
  ],
  properties: {
    main: ['aria-label', 'children', 'onAction'],
    groups: [
      { title: 'State', isOpen: true, names: ['isPending', 'isDisabled'] },
      { title: 'Appearance', names: ['size'] },
    ],
  },
};

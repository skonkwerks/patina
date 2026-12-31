import type { ComponentDoc } from './types.js';

export const menuDoc: ComponentDoc = {
  name: 'Menu',
  slug: 'menu',
  title: 'Menu',
  group: '/components/actions',
  source: 'aria/menu',
  summary: 'A list of actions or options in a popover.',
  uses: ['A button opens several related actions or options.'],
  alternatives: [
    {
      need: 'The actions of an item, with a standard button',
      use: '`ActionMenu`',
    },
    { need: 'Searchable commands', use: '`CommandPalette`' },
    { need: 'A value in a form', use: '`Select`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`onAction` receives the `id` of the item. `isDestructive` displays an item in red.',
      file: 'basic',
    },
    {
      title: 'Selection and submenu',
      text: 'With `selectionMode`, items are options. `SubmenuTrigger` opens a further menu.',
      file: 'selection',
    },
  ],
  interactions: [],
  accessibility: ['The menu is named by the button that opens it.'],
  properties: { main: ['placement'], groups: [] },
  inherited:
    "Other properties, such as `onAction`, `selectionMode` and `selectedKeys`, are passed to React Aria's [Menu](https://react-aria.adobe.com/Menu), which also documents the keyboard interaction. `MenuTrigger` and `SubmenuTrigger` are exported from React Aria unchanged.",
  parts: [
    {
      name: 'MenuItem',
      summary: 'An item of a menu.',
      properties: { main: ['children', 'isDestructive'], groups: [] },
    },
  ],
  words: {
    group: 'menu',
    example: `<I18nProvider messages={{ menu: { runningLabel: 'In progress' } }}>
  <App />
</I18nProvider>`,
  },
};

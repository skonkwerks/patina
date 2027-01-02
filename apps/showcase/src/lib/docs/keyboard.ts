import type { ComponentDoc } from './types.js';

export const keyboardDoc: ComponentDoc = {
  name: 'Keyboard',
  slug: 'keyboard',
  title: 'Keyboard',
  group: '/components/text',
  source: 'aria/keyboard',
  summary: 'A key or a keyboard shortcut, displayed as a key.',
  uses: ['Instructions or a menu item mention a key or a keyboard shortcut.'],
  alternatives: [{ need: 'A status or a category', use: '`Chip`' }],
  examples: [
    { title: 'Basic', text: 'Use one `Keyboard` for each key.', file: 'basic' },
    {
      title: 'Menu',
      text: 'Place the shortcut after the label of a `MenuItem`. The application handles the shortcut itself.',
      file: 'menu',
    },
  ],
  interactions: [],
  accessibility: [
    'In a `MenuItem`, the shortcut is the accessible description of the item.',
    'Some screen readers do not read symbols such as `⌘`. Use the name of the key where the shortcut is not described elsewhere.',
  ],
  properties: { main: ['className'], groups: [] },
  inherited:
    "Other properties are passed to the `Keyboard` component of React Aria, which renders a `kbd` element. React Aria's [Menu](https://react-aria.adobe.com/Menu) documents shortcuts in menu items.",
};

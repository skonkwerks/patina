import type { ComponentDoc } from './types.js';

export const popoverDoc: ComponentDoc = {
  name: 'Popover',
  slug: 'popover',
  title: 'Popover',
  group: '/components/overlays',
  source: 'aria/popover',
  summary: 'A non-modal overlay next to the element that opens it.',
  uses: ['A button displays additional information or a few controls.'],
  alternatives: [
    { need: 'Help for a field or heading', use: '`InfoButton`' },
    { need: 'Actions', use: '`Menu`' },
    {
      need: 'A task that must be completed first',
      use: '`Dialog` in a `DialogModal`',
    },
  ],
  examples: [
    { title: 'Basic', text: 'Place a `Dialog` in the popover.', file: 'basic' },
  ],
  interactions: [],
  accessibility: [
    'The `Dialog` provides the accessible name.',
    '`Escape` closes the popover.',
  ],
  properties: { main: ['className'], groups: [] },
  inherited:
    "Other properties, such as `placement`, `offset` and `isOpen`, are passed to React Aria's [Popover](https://react-aria.adobe.com/Popover), which also documents the keyboard interaction.",
};

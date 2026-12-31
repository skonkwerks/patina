import type { ComponentDoc } from './types.js';

export const tooltipDoc: ComponentDoc = {
  name: 'Tooltip',
  slug: 'tooltip',
  title: 'Tooltip',
  group: '/components/overlays',
  source: 'aria/tooltip',
  summary: 'A description of an element, displayed on hover and focus.',
  uses: ['An element requires a short explanation.'],
  alternatives: [
    {
      need: 'A tooltip of a button',
      use: 'The tooltip property of `Button` or `IconButton`',
    },
    { need: 'Help with links or on touch devices', use: '`InfoButton`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Place the element and the `Tooltip` in a `TooltipTrigger`.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: [
    'The tooltip is the accessible description of the element.',
    'Tooltips are not displayed on touch devices. Do not place required information in them.',
  ],
  properties: { main: ['className'], groups: [] },
  inherited:
    "Other properties, such as `placement` and `offset`, are passed to React Aria's [Tooltip](https://react-aria.adobe.com/Tooltip), which also documents the keyboard interaction. `TooltipTrigger` is exported from React Aria unchanged.",
};

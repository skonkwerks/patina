import type { ComponentDoc } from './types.js';

export const scrollAreaDoc: ComponentDoc = {
  name: 'ScrollArea',
  slug: 'scrollarea',
  title: 'Scroll area',
  group: '/components/navigation',
  source: 'scrollbars',
  summary: 'A small vertically scrolling area with a thin scrollbar.',
  uses: [
    'A list or text in a limited space scrolls independently of the page.',
  ],
  alternatives: [
    {
      need: 'The main content of a page',
      use: '`Page`, with the native scrollbar',
    },
    { need: 'Pictures in a row', use: '`MediaStrip`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Limit the height with `className`. Set `aria-label` when the content has no focusable elements.',
      file: 'basic',
    },
  ],
  interactions: [
    {
      title: 'Keyboard, with an accessible name',
      rows: [
        { input: '`Tab`', result: 'Moves focus to the area.' },
        { input: '`Arrow Up` or `Arrow Down`', result: 'Scrolls the area.' },
      ],
    },
  ],
  accessibility: [
    'With `aria-label` or `aria-labelledby`, the area is a region in the tab order.',
    'Without a name, users scroll by moving focus to elements of the content.',
    'Forced colors mode uses the native scrollbar.',
  ],
  properties: {
    main: ['children', 'className', 'aria-label', 'aria-labelledby'],
    groups: [{ title: 'Appearance', names: ['layer', 'ref'] }],
  },
};

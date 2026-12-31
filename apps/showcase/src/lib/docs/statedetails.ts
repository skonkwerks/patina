import type { ComponentDoc } from './types.js';

export const stateDetailsDoc: ComponentDoc = {
  name: 'StateDetails',
  slug: 'statedetails',
  title: 'State details',
  group: '/components/status',
  source: 'composites/statedetails',
  summary: 'An icon button that opens a popover with the details of a status.',
  uses: ['The reason for a status is too long for a table row or list item.'],
  alternatives: [
    { need: 'A message that is always visible', use: '`Alert`' },
    { need: 'Help that is not related to a status', use: '`InfoButton`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Place the button next to the status.',
      file: 'basic',
    },
  ],
  interactions: [
    {
      title: 'Keyboard',
      rows: [
        { input: '`Enter` or `Space`', result: 'Opens the popover.' },
        {
          input: '`Escape`',
          result: 'Closes the popover and returns focus to the button.',
        },
      ],
    },
  ],
  accessibility: [
    '`aria-label` names the button and the popover.',
    'The status itself must be visible as text next to the button.',
  ],
  properties: {
    main: ['aria-label', 'tone', 'children', 'hasTooltip'],
    groups: [],
  },
};

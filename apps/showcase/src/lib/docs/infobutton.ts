import type { ComponentDoc } from './types.js';

export const infoButtonDoc: ComponentDoc = {
  name: 'InfoButton',
  slug: 'infobutton',
  title: 'Info button',
  group: '/components/forms',
  source: 'composites/infobutton',
  summary:
    'An icon button with an information icon, for help on a page, section or field.',
  uses: [
    'A page, section or field has help that is not displayed permanently.',
  ],
  alternatives: [
    {
      need: 'One sentence of help for a field',
      use: 'The `description` property of the field',
    },
    { need: 'The reason for a status', use: '`StateDetails`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Place the button in a `DialogTrigger` to open a popover. For longer help, use `useSidePanel`.',
      file: 'basic',
    },
  ],
  interactions: [
    {
      title: 'Keyboard',
      rows: [{ input: '`Enter` or `Space`', result: 'Presses the button.' }],
    },
  ],
  accessibility: [
    '`aria-label` is required. Include the subject, such as "Help with shipping".',
    'When the button opens the side panel, set `aria-expanded` and `aria-controls`.',
  ],
  properties: {
    main: ['aria-label', 'hasTooltip'],
    groups: [
      { title: 'State', isOpen: true, names: ['disabledReason'] },
      { title: 'Layout', names: ['className', 'ref'] },
    ],
  },
  inherited:
    'Other properties, such as `onPress`, `variant` and `tone`, are the same as for `IconButton`. `size` is not supported.',
};

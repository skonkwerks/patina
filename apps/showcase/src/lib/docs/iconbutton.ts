import type { ComponentDoc } from './types.js';

export const iconButtonDoc: ComponentDoc = {
  name: 'IconButton',
  slug: 'iconbutton',
  title: 'Icon button',
  group: '/components/actions',
  source: 'aria/iconbutton',
  summary: 'A button that displays only an icon.',
  uses: ['An action is represented by a common icon, and space is limited.'],
  alternatives: [
    { need: 'Help', use: '`InfoButton`' },
    { need: 'Several actions', use: '`ActionMenu`' },
    { need: 'A state that is on or off', use: '`IconToggle`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`aria-label` is required. `hasTooltip` displays it in a tooltip.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: ['Set `aria-hidden` on the icon.'],
  properties: {
    main: ['aria-label', 'hasTooltip'],
    groups: [
      {
        title: 'State and layout',
        isOpen: true,
        names: ['disabledReason', 'className', 'ref'],
      },
    ],
  },
  inherited:
    "Other properties, such as `onPress`, `variant` and `tone`, are the same as for `Button`, which is based on React Aria's [Button](https://react-aria.adobe.com/Button).",
};

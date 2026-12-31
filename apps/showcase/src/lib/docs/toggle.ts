import type { ComponentDoc } from './types.js';

export const toggleDoc: ComponentDoc = {
  name: 'Toggle',
  slug: 'toggle',
  title: 'Toggle',
  group: '/components/actions',
  source: 'aria/togglegroup',
  summary: 'A button that is either on or off.',
  uses: [
    'A state is switched on or off with immediate effect, such as in a toolbar.',
  ],
  alternatives: [
    { need: 'A setting with a label', use: '`Switch`' },
    { need: 'One of several options', use: '`ToggleGroup`' },
    { need: 'A value in a form', use: '`Checkbox`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`isSelected` and `onChange` control the state.',
      file: 'basic',
    },
    {
      title: 'Icon toggle',
      text: '`IconToggle` displays only an icon. `children` receives the state.',
      file: 'icon',
    },
  ],
  interactions: [],
  accessibility: [
    'The label must not change with the state, because the state is announced.',
  ],
  properties: { main: ['children', 'disabledReason', 'ref'], groups: [] },
  inherited:
    "Other properties, such as `isSelected`, `defaultSelected` and `onChange`, are passed to React Aria's [ToggleButton](https://react-aria.adobe.com/ToggleButton), which also documents the keyboard interaction.",
  parts: [
    {
      name: 'IconToggle',
      summary: 'Displays only an icon.',
      properties: {
        main: ['aria-label', 'children'],
        groups: [
          {
            title: 'State',
            isOpen: true,
            names: ['disabledReason', 'isPending', 'pendingText'],
          },
          { title: 'Appearance', names: ['hasTooltip', 'ref'] },
        ],
      },
    },
  ],
};

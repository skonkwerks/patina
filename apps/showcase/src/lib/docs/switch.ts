import type { ComponentDoc } from './types.js';

export const switchDoc: ComponentDoc = {
  name: 'Switch',
  slug: 'switch',
  title: 'Switch',
  group: '/components/choices',
  source: 'aria/switch',
  summary: 'A setting that is either on or off and takes effect immediately.',
  uses: ['A setting is applied without submitting a form.'],
  alternatives: [
    { need: 'A value that is submitted with a form', use: '`Checkbox`' },
    { need: 'A state in a toolbar', use: '`Toggle`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`isSelected` and `onChange` control the state.',
      file: 'basic',
    },
    {
      title: 'Saving a change',
      text: 'While `isPending` is `true`, the switch displays a progress indicator and `pendingText`.',
      file: 'pending',
    },
  ],
  interactions: [],
  accessibility: [
    'The label must not change with the state.',
    'While a change is saved, the switch retains focus.',
  ],
  properties: {
    main: ['children', 'description'],
    groups: [
      { title: 'State', isOpen: true, names: ['isPending', 'pendingText'] },
      { title: 'Layout', names: ['className'] },
    ],
  },
  inherited:
    "Other properties, such as `isSelected`, `defaultSelected` and `onChange`, are passed to React Aria's [Switch](https://react-aria.adobe.com/Switch), which also documents the keyboard interaction.",
};

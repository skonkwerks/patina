import type { ComponentDoc } from './types.js';

export const toggleGroupDoc: ComponentDoc = {
  name: 'ToggleGroup',
  slug: 'togglegroup',
  title: 'Toggle group',
  group: '/components/actions',
  source: 'aria/togglegroup',
  summary: 'A set of connected toggles for selecting one or several options.',
  uses: ['Users switch between a few views or modes with immediate effect.'],
  alternatives: [
    { need: 'A value in a form', use: '`RadioGroup`' },
    { need: 'Many options', use: '`Select`' },
    { need: 'Views with different content', use: '`Tabs`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`selectedKeys` contains the `id`s of the selected toggles.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: ['Either `label` or `aria-label` is required.'],
  properties: {
    main: ['label', 'aria-label', 'selectionMode'],
    groups: [
      {
        title: 'Field',
        isOpen: true,
        names: ['description', 'optionalText', 'info'],
      },
      { title: 'Appearance', names: ['size', 'className'] },
    ],
  },
  inherited:
    "Other properties, such as `selectedKeys`, `onSelectionChange` and `orientation`, are passed to React Aria's [ToggleButtonGroup](https://react-aria.adobe.com/ToggleButtonGroup), which also documents the keyboard interaction.",
};

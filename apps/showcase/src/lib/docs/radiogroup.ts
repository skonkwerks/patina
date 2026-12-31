import type { ComponentDoc } from './types.js';

export const radioGroupDoc: ComponentDoc = {
  name: 'RadioGroup',
  slug: 'radiogroup',
  title: 'Radio group',
  group: '/components/choices',
  source: 'aria/radiogroup',
  summary: 'A field for selecting one of a few options that are all visible.',
  uses: ['Users compare two to five options before selecting one.'],
  alternatives: [
    { need: 'More options', use: '`Select`' },
    { need: 'A change with immediate effect', use: '`ToggleGroup`' },
    { need: 'A yes or no value', use: '`Checkbox`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Each `Radio` has a `value` and optionally a `description`.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: [
    'The group has a single tab stop. Arrow keys select the options.',
  ],
  properties: {
    main: ['label', 'children'],
    groups: [
      {
        title: 'Field',
        isOpen: true,
        names: ['description', 'optionalText', 'info', 'errorMessage'],
      },
      { title: 'Layout', names: ['className'] },
    ],
  },
  inherited:
    "Other properties, such as `value`, `onChange` and `orientation`, are passed to React Aria's [RadioGroup](https://react-aria.adobe.com/RadioGroup), which also documents the keyboard interaction.",
  parts: [
    {
      name: 'Radio',
      summary: 'An option of the group.',
      properties: {
        main: ['children', 'description', 'className'],
        groups: [],
      },
    },
  ],
};

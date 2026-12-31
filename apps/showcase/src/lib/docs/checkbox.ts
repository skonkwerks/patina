import type { ComponentDoc } from './types.js';

export const checkboxDoc: ComponentDoc = {
  name: 'Checkbox',
  slug: 'checkbox',
  title: 'Checkbox',
  group: '/components/choices',
  source: 'aria/checkbox',
  summary: 'A field that is either checked or unchecked.',
  uses: ['A form contains a yes or no value, or several of a few options.'],
  alternatives: [
    { need: 'A setting with immediate effect', use: '`Switch`' },
    { need: 'Many options', use: '`MultiSelect`' },
    { need: 'One of several options', use: '`RadioGroup`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'Patina adds `description` and `errorMessage`.',
      file: 'basic',
    },
    {
      title: 'Checkbox group',
      text: '`CheckboxGroup` returns the values of the checked options.',
      file: 'group',
    },
  ],
  interactions: [],
  accessibility: [
    'The label is the accessible name, and `description` the accessible description.',
  ],
  properties: {
    main: ['children', 'description', 'errorMessage', 'className'],
    groups: [],
  },
  inherited:
    "Other properties, such as `isSelected`, `onChange` and `isRequired`, are passed to React Aria's [Checkbox](https://react-aria.adobe.com/Checkbox), which also documents the keyboard interaction.",
  parts: [
    {
      name: 'CheckboxGroup',
      summary: 'Combines several checkboxes in one field.',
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
    },
  ],
};

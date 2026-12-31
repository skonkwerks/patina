import type { ComponentDoc } from './types.js';

export const numberFieldDoc: ComponentDoc = {
  name: 'NumberField',
  slug: 'numberfield',
  title: 'Number field',
  group: '/components/text',
  source: 'aria/numberfield',
  summary: 'A field for entering a number, with buttons to change it.',
  uses: ['Users enter an exact quantity, amount or percentage.'],
  alternatives: [
    { need: 'An approximate value in a range', use: '`Slider`' },
    { need: 'An identifier that contains digits', use: '`TextField`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: '`formatOptions` determines the format, such as a currency.',
      file: 'basic',
    },
  ],
  interactions: [],
  accessibility: [
    'The label is the accessible name. `description` and `errorMessage` are announced with the field.',
  ],
  properties: {
    main: ['label'],
    groups: [
      {
        title: 'Field',
        isOpen: true,
        names: ['description', 'optionalText', 'info', 'errorMessage'],
      },
      { title: 'Advanced', names: ['validationDependencies', 'className'] },
    ],
  },
  inherited:
    "Other properties, such as `value`, `onChange`, `minValue`, `maxValue` and `formatOptions`, are passed to React Aria's [NumberField](https://react-aria.adobe.com/NumberField), which also documents the keyboard interaction.",
};

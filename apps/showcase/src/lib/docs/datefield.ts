import type { ComponentDoc } from './types.js';

export const dateFieldDoc: ComponentDoc = {
  name: 'DateField',
  slug: 'datefield',
  title: 'Date field',
  group: '/components/dates',
  source: 'aria/datefield',
  summary: 'A field for entering a date with the keyboard.',
  uses: ['Users know the date, such as a date of birth.'],
  alternatives: [
    { need: 'A date that users look up in a calendar', use: '`DatePicker`' },
    { need: 'A time of day', use: '`TimeField`' },
  ],
  examples: [
    {
      title: 'Basic',
      text: 'The value is a date object of `@internationalized/date`.',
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
    "Other properties, such as `value`, `onChange`, `minValue` and `granularity`, are passed to React Aria's [DateField](https://react-aria.adobe.com/DateField), which also documents the keyboard interaction.",
};
